import { project, viewAt, type View } from './camera'
import vertex from './surface.vert?raw'
import fragment from './surface.frag?raw'

export interface Landmark {
  name: string
  kind: string
  u: number
  v: number
  nearestHeightM: number
}
interface Grid {
  width: number
  height: number
  landmarks: Landmark[]
}
const base = import.meta.env.BASE_URL + 'data/'

export async function loadTerrain(signal: AbortSignal) {
  async function resource(name: string) {
    const r = await fetch(base + name, { signal })
    if (!r.ok) throw Error('Missing survey asset ' + name)
    return r
  }
  const [grid, heights, texture] = await Promise.all([
    resource('terrain.json').then((r) => r.json() as Promise<Grid>),
    resource('height.u16')
      .then((r) => r.arrayBuffer())
      .then((b) => new Uint16Array(b)),
    resource('engraving.webp')
      .then((r) => r.blob())
      .then((b) =>
        createImageBitmap(b, {
          premultiplyAlpha: 'none',
          colorSpaceConversion: 'none',
        }),
      ),
  ])
  return { grid, heights, texture }
}
type TerrainData = Awaited<ReturnType<typeof loadTerrain>>

export class Surface {
  private gl: WebGL2RenderingContext
  private program: WebGLProgram
  private buffers: WebGLBuffer[] = []
  private tex: WebGLTexture
  private mirror: WebGLFramebuffer
  private mirrorImage: WebGLTexture
  private mirrorDepth: WebGLRenderbuffer
  private count: number
  readonly low: boolean
  readonly samples: number
  private uniforms: Record<string, WebGLUniformLocation | null> = {}
  constructor(
    private el: HTMLCanvasElement,
    private data: TerrainData,
  ) {
    const gl = el.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: true,
      powerPreference: 'low-power',
      premultipliedAlpha: false,
    })
    if (!gl) throw Error('Static atlas')
    this.gl = gl
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const software =
      ext &&
      /swiftshader|llvmpipe|software/i.test(
        gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      )
    this.low = Boolean(
      software ||
      innerWidth < 740 ||
      new URLSearchParams(location.search).get('quality') === 'low',
    )
    this.samples = this.low ? 129 : 257
    this.program = gl.createProgram()!
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(shader)!)
      gl.attachShader(this.program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(this.program)
    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(this.program)!)
    gl.useProgram(this.program)
    for (const n of [
      'eye',
      'forward',
      'right',
      'up',
      'aspect',
      'focal',
      'rise',
      'nature',
      'evening',
      'ink',
      'reflection',
      'plate',
      'mirrorMap',
      'viewport',
    ])
      this.uniforms[n] = gl.getUniformLocation(this.program, n)
    const n = this.samples,
      stride = (data.grid.width - 1) / (n - 1)
    const positions = new Float32Array(n * n * 3)
    for (let row = 0; row < n; row++)
      for (let col = 0; col < n; col++) {
        const i = (row * n + col) * 3
        positions[i] = col / (n - 1)
        positions[i + 1] = row / (n - 1)
        positions[i + 2] =
          data.heights[row * stride * data.grid.width + col * stride] * 0.001
      }
    const verts = gl.createBuffer()!,
      indices = gl.createBuffer()!
    this.buffers = [verts, indices]
    gl.bindBuffer(gl.ARRAY_BUFFER, verts)
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0)
    const order = []
    for (let row = 0; row < n - 1; row++) {
      for (let col = 0; col < n; col++)
        order.push(row * n + col, (row + 1) * n + col)
      order.push(0xffffffff)
    }
    this.count = order.length
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices)
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint32Array(order),
      gl.STATIC_DRAW,
    )
    this.tex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, this.tex)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      data.texture,
    )
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    )
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.generateMipmap(gl.TEXTURE_2D)
    this.mirror = gl.createFramebuffer()!
    this.mirrorImage = gl.createTexture()!
    this.mirrorDepth = gl.createRenderbuffer()!
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.mirrorImage)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      640,
      448,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null,
    )
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.mirror)
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      this.mirrorImage,
      0,
    )
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.mirrorDepth)
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, 640, 448)
    gl.framebufferRenderbuffer(
      gl.FRAMEBUFFER,
      gl.DEPTH_ATTACHMENT,
      gl.RENDERBUFFER,
      this.mirrorDepth,
    )
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.uniform1i(this.uniforms.mirrorMap, 1)
    gl.enable(gl.DEPTH_TEST)
    gl.blendFuncSeparate(
      gl.SRC_ALPHA,
      gl.ONE_MINUS_SRC_ALPHA,
      gl.ONE,
      gl.ONE_MINUS_SRC_ALPHA,
    )
  }
  // The triangle split matches the strip indices, including at the survey boundary.
  height(u: number, v: number) {
    const n = this.samples,
      stride = (this.data.grid.width - 1) / (n - 1)
    const x = Math.max(0, Math.min(n - 1, u * (n - 1))),
      z = Math.max(0, Math.min(n - 1, v * (n - 1)))
    const i = Math.min(n - 2, Math.floor(x)),
      j = Math.min(n - 2, Math.floor(z))
    const dx = x - i,
      dz = z - j
    const h = (c: number, r: number) =>
      this.data.heights[
        (j + r) * stride * this.data.grid.width + (i + c) * stride
      ] * 0.001
    return dx + dz <= 1
      ? h(0, 0) * (1 - dx - dz) + h(1, 0) * dx + h(0, 1) * dz
      : h(1, 1) * (dx + dz - 1) + h(1, 0) * (1 - dz) + h(0, 1) * (1 - dx)
  }
  locate(mark: Landmark, view: View, width: number, height: number) {
    const x = (mark.u - 0.5) * 48,
      z = (mark.v - 0.5) * 48,
      y = this.height(mark.u, mark.v) * view.rise
    const pt = project(view, [x, y, z], width, height)
    let visible =
      pt.depth > 0 &&
      pt.x > 35 &&
      pt.x < width - 35 &&
      pt.y > height * 0.13 &&
      pt.y < height * 0.88
    if (visible && view.rise > 0.1) {
      for (let i = 1; i < 36; i++) {
        const t = i / 36
        const u = (x + (view.eye[0] - x) * t) / 48 + 0.5,
          v = (z + (view.eye[2] - z) * t) / 48 + 0.5
        if (this.height(u, v) * view.rise > y + (view.eye[1] - y) * t + 0.012) {
          visible = false
          break
        }
      }
    }
    return { ...pt, visible }
  }
  render(p: number, w: number, h: number, ink: boolean, moving = false) {
    const v = viewAt(p, w, h),
      gl = this.gl,
      loc = this.uniforms
    const dpr = this.low
      ? Math.min(1, (moving ? 792 : 1440) / Math.max(w, h))
      : Math.min(devicePixelRatio, 1.5, 1920 / Math.max(w, h))
    const bw = Math.round(w * dpr),
      bh = Math.round(h * dpr)
    if (this.el.width !== bw || this.el.height !== bh) {
      this.el.width = bw
      this.el.height = bh
      gl.viewport(0, 0, bw, bh)
    }
    gl.uniform2f(loc.viewport, bw, bh)
    for (const n of ['eye', 'forward', 'right', 'up'] as const)
      gl.uniform3fv(loc[n], v[n])
    for (const n of ['aspect', 'focal', 'rise', 'nature', 'evening'] as const)
      gl.uniform1f(loc[n], v[n])
    gl.uniform1f(loc.ink, ink ? 1 : 0)
    if (v.nature > 0.25) {
      gl.bindTexture(gl.TEXTURE_2D, null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.mirror)
      gl.viewport(0, 0, 640, 448)
      gl.clearColor(0.77, 0.78 - 0.07 * v.evening, 0.72 - 0.04 * v.evening, 1)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform1f(loc.reflection, 1)
      gl.drawElements(gl.TRIANGLE_STRIP, this.count, gl.UNSIGNED_INT, 0)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, bw, bh)
      gl.bindTexture(gl.TEXTURE_2D, this.mirrorImage)
    }
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform1f(loc.reflection, 0)
    gl.drawElements(gl.TRIANGLE_STRIP, this.count, gl.UNSIGNED_INT, 0)
    return v
  }
  dispose() {
    for (const b of this.buffers) this.gl.deleteBuffer(b)
    this.gl.deleteFramebuffer(this.mirror)
    this.gl.deleteTexture(this.mirrorImage)
    this.gl.deleteRenderbuffer(this.mirrorDepth)
    this.gl.deleteTexture(this.tex)
    this.gl.deleteProgram(this.program)
  }
}
