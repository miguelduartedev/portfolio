#version 300 es
precision highp float;
layout(location=0) in vec3 samplePoint;
uniform vec3 eye, forward, right, up;
uniform float aspect, focal, rise, reflection;
out vec2 uv;
out float altitude;
out float distanceKm;
void main(){
  uv=samplePoint.xy;
  altitude=samplePoint.z;
  vec3 world=vec3((uv.x-.5)*48.,altitude*rise*(1.-2.*reflection),(uv.y-.5)*48.);
  vec3 offset=world-eye;
  float depth=dot(offset,forward);
  distanceKm=depth;
  // Perspective depth for near=0.035 km and far=130 km.
  gl_Position=vec4(dot(offset,right)*focal/aspect,dot(offset,up)*focal,1.000539*depth-.070019,depth);
}
