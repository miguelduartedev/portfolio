import type { Camera } from './projection'

const vertex = `
attribute vec2 aPosition;
void main(){ gl_Position=vec4(aPosition,0.,1.); }
`
const fragment = `
precision highp float;
uniform vec2 uViewport, uCenter, uOrigin;
uniform float uScale,uFlat,uDpr,uPlate;
uniform sampler2D uWorld,uEurope;
const float PI=3.141592653589793;
void main() {
  vec2 pixel=gl_FragCoord.xy / uDpr;
  vec2 q=(vec2(pixel.x,uViewport.y-pixel.y)-uCenter)/uScale;
  q.y=-q.y;
  float r=length(q);
  float limit=mix(1.,sqrt(2.),uFlat);
  if(r>=limit) discard;
  float angle;
  if(uFlat<.001) angle=asin(min(1.,r));
  else if(uFlat>.999) angle=2.*asin(r*.5);
  else {
    angle=1.5707963*r/limit;
    for(int i=0;i<5;i++){
      float radial=mix(sin(angle),2.*sin(angle*.5),uFlat);
      float slope=mix(cos(angle),cos(angle*.5),uFlat);
      angle=clamp(angle-(radial-r)/max(.0001,slope),0.,1.5707963);
    }
  }
  float z=cos(angle);
  vec2 v=q*sin(angle)/max(r,.0000001);
  vec2 cs=vec2(cos(uOrigin.y),sin(uOrigin.y));
  float lat=asin(clamp(z*cs.y+v.y*cs.x,-1.,1.));
  float lon=uOrigin.x+atan(v.x,z*cs.x-v.y*cs.y);
  lon=mod(lon+PI,2.*PI)-PI;
  vec2 deg=vec2(lon,lat)*180./PI;
  vec3 base=texture2D(uWorld,vec2(lon/(2.*PI)+.5,.5-lat/PI)).rgb;
  vec2 tile=vec2((deg.x+28.)/89.,(78.-deg.y)/48.);
  vec2 border=min(tile,1.-tile);
  float detail=smoothstep(0.,.05,min(border.x,border.y))*uPlate;
  base=mix(base,texture2D(uEurope,clamp(tile,0.,1.)).rgb,detail);
  // The meridians use the same recovered longitude and latitude as each texture.

  float lineWorld=min(abs(fract(deg.x/15.+.5)-.5)*15.*max(.15,cos(lat)),abs(fract(deg.y/15.+.5)-.5)*15.);
  float lineAtlas=min(abs(fract(deg.x/5.+.5)-.5)*5.*max(.15,cos(lat)),abs(fract(deg.y/5.+.5)-.5)*5.);
  float pen=clamp(65./uScale,.018,.23);
  float grid=mix(1.-smoothstep(.0,pen,lineWorld),1.-smoothstep(.0,pen,lineAtlas),uPlate);
  base=mix(base,vec3(.24,.29,.22),grid*.43);
  base=mix(base,vec3(.94,.92,.84),uPlate*.27);
  float light=dot(vec3(v.x,v.y,z),normalize(vec3(-.58,.83,1.21)));
  base*=mix(.67+.34*light+.12*z,1.,uFlat);
  base+=vec3(.021,.016,.003)*max(light,0.)*(1.-uFlat);
  float rim=(1.-smoothstep(0.,.018,limit-r))*(1.-uFlat);
  base=mix(base,vec3(.24,.26,.18),.44*rim);
  float alpha=smoothstep(0.,1./uScale,limit-r);
  gl_FragColor=vec4(base*alpha,alpha);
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
      'uScale',
      'uFlat',
      'uDpr',
      'uPlate',
      'uWorld',
      'uEurope',
    ].map((key) => [key, gl.getUniformLocation(program, key)]),
  )
  const textures = [0, 1].map((i) => {
    const t = gl.createTexture()!
    gl.activeTexture(gl.TEXTURE0 + i)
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
    gl.uniform1i(i ? uniforms.uEurope : uniforms.uWorld, i)
    return t
  })
  return {
    load(i: number, img: HTMLImageElement) {
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, textures[i])
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    },
    draw(c: Camera, dpr: number, detail: number) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(uniforms.uViewport, c.w, c.h)
      gl.uniform2f(uniforms.uCenter, c.x, c.y)
      gl.uniform2f(uniforms.uOrigin, c.lon, c.lat)
      gl.uniform1f(uniforms.uScale, c.scale)
      gl.uniform1f(uniforms.uFlat, c.flatten)
      gl.uniform1f(uniforms.uDpr, dpr)
      gl.uniform1f(uniforms.uPlate, detail)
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
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    },
  }
}
