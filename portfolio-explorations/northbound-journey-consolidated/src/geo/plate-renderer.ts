import type { Camera } from './projection'
import { coverageTiles, regionalStyle } from './regional-style'

const radialSamples = 1024

function sampleRadialProjection(samples: Uint8Array, flatten: number) {
  const rim = 1 + (Math.SQRT2 - 1) * flatten
  // Space samples more closely near the limb, where the inverse is steepest.
  let previousAngle = Math.PI / 2
  for (let i = 0; i < radialSamples; i++) {
    const t = i / (radialSamples - 1)
    const radius = rim * (1 - t * t)
    let low = 0
    let high = previousAngle
    for (let step = 0; step < 21; step++) {
      const angle = (low + high) / 2
      const projected =
        Math.sin(angle) * (1 - flatten) + 2 * Math.sin(angle / 2) * flatten
      if (projected < radius) low = angle
      else high = angle
    }
    const angle = (low + high) / 2
    previousAngle = high
    // Store sine and cosine as two 16-bit values. Linear texture filtering
    // also interpolates the decoded values because both channels are linear.
    const sine = Math.round(Math.sin(angle) * 65535)
    const cosine = Math.round(Math.cos(angle) * 65535)
    samples[i * 4] = sine >> 8
    samples[i * 4 + 1] = sine & 255
    samples[i * 4 + 2] = cosine >> 8
    samples[i * 4 + 3] = cosine & 255
  }
}

const vertex = `
attribute vec2 aPosition;
void main(){ gl_Position=vec4(aPosition,0.,1.); }
`
const fragment = `
precision highp float;
uniform vec2 uViewport, uCenter, uOrigin, uMaskRadius;
uniform float uScale,uFlat,uDpr,uPlate,uRegional,uContextScale;
uniform vec4 uCoverageExtent;
uniform sampler2D uWorld,uEurope,uRadial,uCoverage;
const float PI=3.141592653589793;
void main() {
  vec2 pixel=gl_FragCoord.xy / uDpr;
  vec2 offset=vec2(pixel.x,uViewport.y-pixel.y)-uCenter;
  // The CSS mask is transparent outside this ellipse, including its feather.
  vec2 mask=offset/uMaskRadius;
  if(dot(mask,mask)>1.) discard;
  vec2 q=offset/uScale;
  q.y=-q.y;
  float r=length(q);
  float limit=mix(1.,sqrt(2.),uFlat);
  if(r>=limit) discard;
  float sine;
  float z;
  if(uFlat<.001) {
    sine=r;
    z=sqrt(max(0.,1.-r*r));
  } else if(uFlat>.999) {
    z=1.-r*r*.5;
    sine=r*sqrt(max(0.,1.-r*r*.25));
  } else {
    float t=sqrt(max(0.,1.-r/limit));
    vec4 curve=texture2D(uRadial,vec2((t*${radialSamples - 1}.+.5)/${radialSamples}.,.5));
    const vec2 unpack=vec2(65280.,255.)/65535.;
    sine=dot(curve.rg,unpack);
    z=dot(curve.ba,unpack);
  }
  vec2 v=q*sine/max(r,.0000001);
  vec2 cs=vec2(cos(uOrigin.y),sin(uOrigin.y));
  float lat=asin(clamp(z*cs.y+v.y*cs.x,-1.,1.));
  float lon=uOrigin.x+atan(v.x,z*cs.x-v.y*cs.y);
  lon=mod(lon+PI,2.*PI)-PI;
  vec2 deg=vec2(lon,lat)*180./PI;
  vec3 base=texture2D(uWorld,vec2(lon/(2.*PI)+.5,.5-lat/PI)).rgb;
  vec2 tile=vec2((deg.x+28.)/89.,(78.-deg.y)/48.);
  vec2 border=min(tile,1.-tile);
  float detail=smoothstep(0.,.05,min(border.x,border.y))*uPlate;
  if(detail>0.) base=mix(base,texture2D(uEurope,tile).rgb,detail);
  // The meridians use the same recovered longitude and latitude as each texture.

  float lineWorld=min(abs(fract(deg.x/15.+.5)-.5)*15.*max(.15,cos(lat)),abs(fract(deg.y/15.+.5)-.5)*15.);
  float lineAtlas=min(abs(fract(deg.x/5.+.5)-.5)*5.*max(.15,cos(lat)),abs(fract(deg.y/5.+.5)-.5)*5.);
  float pen=clamp(65./uScale,.018,.23);
  float grid=mix(1.-smoothstep(.0,pen,lineWorld),1.-smoothstep(.0,pen,lineAtlas),uPlate);
  vec3 relief=base;
  base=mix(base,vec3(.24,.29,.22),grid*.43);
  base=mix(base,vec3(.94,.92,.84),uPlate*.27);
  float light=dot(vec3(v.x,v.y,z),normalize(vec3(-.58,.83,1.21)));
  base*=mix(.67+.34*light+.12*z,1.,uFlat);
  base+=vec3(.021,.016,.003)*max(light,0.)*(1.-uFlat);
  float rim=(1.-smoothstep(0.,.018,limit-r))*(1.-uFlat);
  base=mix(base,vec3(.24,.26,.18),.44*rim);
  float alpha=smoothstep(0.,1./uScale,limit-r);
  vec4 plate=vec4(base,1.);
  if(uRegional>0.) {
    vec2 uv=(deg-uCoverageExtent.xy)/uCoverageExtent.zw;
    vec2 inset=min(uv,1.-uv);
    float treatment=uRegional*smoothstep(0.,.08,min(inset.x,inset.y));
    vec2 coverage=texture2D(uCoverage,uv).rg;
    float land=coverage.r;
    float grain=(dot(relief,vec3(.25,.55,.20))-.72)*${regionalStyle.relief};
    vec3 fill=mix(vec3(${regionalStyle.water}),vec3(${regionalStyle.land})+grain,land);
    float radius=length(mask)/uContextScale;
    float wash=mix(${regionalStyle.waterOpacity},${regionalStyle.landOpacity},land)*(1.-smoothstep(${regionalStyle.washPerimeter},1.,radius));
    float ink=max(grid*${regionalStyle.gridOpacity},coverage.g*${regionalStyle.shoreOpacity})*(1.-smoothstep(${regionalStyle.inkPerimeter},1.,radius));
    vec4 print=vec4(fill*wash*(1.-ink)+vec3(${regionalStyle.ink})*ink,wash*(1.-ink)+ink);
    plate=mix(plate,print,treatment);
  }
  gl_FragColor=plate*alpha;
}
`

/** Single full-screen draw: invert the azimuthal radius at each visible sample.
 * Hemisphere clipping precedes lookup, so the far hemisphere never overlays the map.
 */
export function createGlPlate(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    preserveDrawingBuffer: false,
  })
  if (!gl) return null
  function shader(kind: number, text: string) {
    const s = gl!.createShader(kind)!
    gl!.shaderSource(s, text)
    gl!.compileShader(s)
    if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS))
      throw Error(gl!.getShaderInfoLog(s) || 'Geographic shader failed')
    return s
  }
  const program = gl.createProgram()!,
    vs = shader(gl.VERTEX_SHADER, vertex),
    fs = shader(gl.FRAGMENT_SHADER, fragment)
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error('Geographic program unavailable')
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  )
  const attribute = gl.getAttribLocation(program, 'aPosition')
  gl.enableVertexAttribArray(attribute)
  gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0)
  const uniforms = Object.fromEntries(
    [
      'uViewport',
      'uCenter',
      'uOrigin',
      'uMaskRadius',
      'uScale',
      'uFlat',
      'uDpr',
      'uPlate',
      'uWorld',
      'uEurope',
      'uRadial',
      'uRegional',
      'uContextScale',
      'uCoverage',
      'uCoverageExtent',
    ].map((key) => [key, gl.getUniformLocation(program, key)]),
  )
  const textureSlots = [0, 1, 3, 4]
  const baseSamplers = [uniforms.uWorld, uniforms.uEurope]
  const textures = textureSlots.map((slot, i) => {
    const t = gl.createTexture()!
    gl.activeTexture(gl.TEXTURE0 + slot)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([193, 207, 185, 255]),
    )
    if (i < baseSamplers.length) gl.uniform1i(baseSamplers[i], slot)
    return t
  })
  const radialTexture = gl.createTexture()!
  const radialBytes = new Uint8Array(radialSamples * 4)
  gl.activeTexture(gl.TEXTURE2)
  gl.bindTexture(gl.TEXTURE_2D, radialTexture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    radialSamples,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    radialBytes,
  )
  gl.uniform1i(uniforms.uRadial, 2)
  let radialFlatten = -1
  return {
    load(i: number, img: HTMLImageElement) {
      gl.activeTexture(gl.TEXTURE0 + textureSlots[i])
      gl.bindTexture(gl.TEXTURE_2D, textures[i])
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    },
    draw(c: Camera, dpr: number, detail: number) {
      if (
        c.flatten >= 0.001 &&
        c.flatten <= 0.999 &&
        c.flatten !== radialFlatten
      ) {
        sampleRadialProjection(radialBytes, c.flatten)
        gl.activeTexture(gl.TEXTURE2)
        gl.texSubImage2D(
          gl.TEXTURE_2D,
          0,
          0,
          0,
          radialSamples,
          1,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          radialBytes,
        )
        radialFlatten = c.flatten
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(uniforms.uViewport, c.w, c.h)
      gl.uniform2f(uniforms.uCenter, c.x, c.y)
      gl.uniform2f(uniforms.uOrigin, c.lon, c.lat)
      gl.uniform2f(uniforms.uMaskRadius, c.maskX + 1, c.maskY + 1)
      gl.uniform1f(uniforms.uScale, c.scale)
      gl.uniform1f(uniforms.uFlat, c.flatten)
      gl.uniform1f(uniforms.uDpr, dpr)
      gl.uniform1f(uniforms.uPlate, detail)
      const tile = c.finland > 0 ? 1 : 0
      const { west, north, width, height } = coverageTiles[tile]
      gl.uniform1i(uniforms.uCoverage, textureSlots[tile + 2])
      gl.uniform4f(uniforms.uCoverageExtent, west, north, width, -height)
      gl.uniform1f(uniforms.uRegional, c.lisbon + c.finland)
      gl.uniform1f(uniforms.uContextScale, c.contextScale)
      // Avoid running the inverse-projection shader over invisible landscape.
      const hemisphere = c.scale * (1 + (Math.SQRT2 - 1) * c.flatten)
      const rx = Math.min(hemisphere, c.maskX) + 1
      const ry = Math.min(hemisphere, c.maskY) + 1
      const left = Math.max(0, Math.floor((c.x - rx) * dpr))
      const bottom = Math.max(0, Math.floor((c.h - c.y - ry) * dpr))
      const right = Math.min(canvas.width, Math.ceil((c.x + rx) * dpr))
      const top = Math.min(canvas.height, Math.ceil((c.h - c.y + ry) * dpr))
      gl.enable(gl.SCISSOR_TEST)
      gl.scissor(
        left,
        bottom,
        Math.max(0, right - left),
        Math.max(0, top - bottom),
      )
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.disable(gl.SCISSOR_TEST)
    },
    destroy() {
      textures.forEach((t) => gl.deleteTexture(t))
      gl.deleteTexture(radialTexture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    },
  }
}
