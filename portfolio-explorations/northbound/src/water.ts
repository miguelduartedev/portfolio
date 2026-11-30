/* The RGB control plate stores scene depth, open water, and the mist valley.
   All offsets are in plate space, so the mobile crop keeps its shorelines. */
const vertex = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = vec2(position.x * .5 + .5, .5 - position.y * .5);
  gl_Position = vec4(position, 0., 1.);
}`
const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D ink;
uniform sampler2D geography;
uniform vec2 eye;
uniform float time;
uniform float travel;
void main() {
  vec3 layer = texture2D(geography, uv).rgb;
  float depth = layer.r;
  vec2 sampleAt = uv + (eye * vec2(.005, .0035) - vec2(0., travel * .042)) * depth;
  float canopy = smoothstep(.56,.93,depth) * (1. - smoothstep(.35,.68,uv.y));
  float gust = sin(time*.47 + uv.y*6.) + .45*sin(time*.73-uv.x*7.);
  sampleAt.x += gust * .0017 * canopy;
  float distanceFromShore = smoothstep(.63, .93, uv.y);
  float ripple = sin(uv.y*490. + time*1.65 + 1.8*sin(uv.x*11.)) +
                 .47*sin(uv.y*287. - time*1.07 + uv.x*17.);
  sampleAt.y += ripple * (.00045 + .0010*distanceFromShore) * layer.g;
  sampleAt.x += sin(uv.y*105. + time*.64) * .00075 * layer.g;
  vec3 colour = texture2D(ink, clamp(sampleAt,.001,.999)).rgb;
  float air = sin(uv.x*15. + uv.y*12. + time*.22) *
              cos(uv.x*5. - uv.y*24. + time*.14);
  colour = mix(colour, vec3(.86,.88,.80), layer.b * (.07 + .055*air));
  colour += vec3(.021,.022,.017) * layer.g * max(0., ripple-.62);
  gl_FragColor = vec4(colour,1.);
}`

type ImageSource = HTMLImageElement
export interface View {
  x: number
  y: number
  progress: number
}
export async function animatePrint(
  canvas: HTMLCanvasElement,
  plate: ImageSource,
  view: View,
  signal: AbortSignal,
) {
  const mask = new Image()
  mask.src = `${import.meta.env.BASE_URL}art/depth.webp`
  await Promise.all([mask.decode(), plate.decode()])
  if (signal.aborted) return
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  })
  if (!gl || gl.isContextLost()) return
  const program = gl.createProgram()
  if (!program) return
  const textures: WebGLTexture[] = []
  const buffer = gl.createBuffer()
  let timer = 0,
    frame = 0,
    visible = false,
    running = false,
    previous = 0,
    elapsed = 0,
    dx = 0,
    dy = 0
  function stop() {
    running = false
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    previous = 0
  }
  let observer: IntersectionObserver | undefined,
    sizeObserver: ResizeObserver | undefined
  function dispose() {
    stop()
    observer?.disconnect()
    sizeObserver?.disconnect()
    document.removeEventListener("visibilitychange", sync)
    canvas.removeEventListener("webglcontextlost", lost)
    canvas.removeEventListener("webglcontextrestored", restored)
    for (const texture of textures) gl!.deleteTexture(texture)
    gl!.deleteBuffer(buffer)
    gl!.deleteProgram(program)
    delete canvas.dataset.ready
  }
  const lost = (e: Event) => {
    e.preventDefault()
    stop()
    delete canvas.dataset.ready
  }
  const restored = () => {
    dispose()
    if (!signal.aborted)
      void animatePrint(canvas, plate, view, signal).catch(() => {})
  }
  signal.addEventListener("abort", dispose, { once: true })
  try {
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)
      if (!shader) throw new Error("Shader unavailable")
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      const compiled = gl.getShaderParameter(shader, gl.COMPILE_STATUS)
      if (compiled) gl.attachShader(program, shader)
      gl.deleteShader(shader)
      if (!compiled) throw new Error("Shader compilation failed")
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error("Print program unavailable")
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    )
    const pos = gl.getAttribLocation(program, "position")
    gl.enableVertexAttribArray(pos)
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)
    for (const [unit, image, name] of [
      [0, plate, "ink"],
      [1, mask, "geography"],
    ] as const) {
      const texture = gl.createTexture()
      if (!texture) throw new Error("Texture unavailable")
      textures.push(texture)
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
      gl.uniform1i(gl.getUniformLocation(program, name), unit)
    }
  } catch {
    dispose()
    return
  }
  const eye = gl.getUniformLocation(program, "eye"),
    time = gl.getUniformLocation(program, "time"),
    travel = gl.getUniformLocation(program, "travel")
  const compact = matchMedia("(max-width:680px)").matches
  function resize() {
    const { width, height } = canvas.getBoundingClientRect()
    const scale = Math.min(
      devicePixelRatio,
      1.25,
      Math.sqrt((compact ? 860000 : 1800000) / Math.max(1, width * height)),
    )
    canvas.width = Math.max(1, Math.round(width * scale))
    canvas.height = Math.max(1, Math.round(height * scale))
    gl!.viewport(0, 0, canvas.width, canvas.height)
  }
  function draw(now: number) {
    if (!running) return
    const delta = previous ? Math.min(0.1, (now - previous) / 1000) : 0.032
    previous = now
    elapsed += delta
    const catchUp = 1 - Math.exp(-delta * 6)
    dx += (view.x - dx) * catchUp
    dy += (view.y - dy) * catchUp
    gl!.uniform2f(eye, dx, dy)
    gl!.uniform1f(time, elapsed)
    gl!.uniform1f(travel, view.progress)
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)
    canvas.dataset.ready = ""
    timer = window.setTimeout(
      () => {
        frame = requestAnimationFrame(draw)
      },
      compact ? 29 : 19,
    )
  }
  function sync() {
    if (signal.aborted || document.hidden || !visible || gl!.isContextLost()) {
      stop()
      return
    }
    if (!running) {
      running = true
      frame = requestAnimationFrame(draw)
    }
  }
  resize()
  observer = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting
    sync()
  })
  observer.observe(canvas)
  sizeObserver = new ResizeObserver(resize)
  sizeObserver.observe(canvas)
  document.addEventListener("visibilitychange", sync)
  canvas.addEventListener("webglcontextlost", lost)
  canvas.addEventListener("webglcontextrestored", restored)
}
