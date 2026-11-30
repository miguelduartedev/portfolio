#version 300 es
precision highp float;
in vec2 uv;
in float altitude;
in float distanceKm;
uniform sampler2D plate, mirrorMap;
uniform vec2 viewport;
uniform float nature, evening, ink, reflection;
out vec4 color;
float gridLine(vec2 p){
  vec2 d=abs(fract(p-.5)-.5)/max(fwidth(p),vec2(.001));
  return 1.-smoothstep(.1,1.,min(d.x,d.y));
}
void main(){
  vec4 sampleInk=texture(plate,(uv*2048.+.5)/2049.);
  float sun=sampleInk.r*2.-1., lines=sampleInk.g;
  float wet=smoothstep(.29,.47,sampleInk.b);
  float sea=smoothstep(.72,.92,sampleInk.b);
  vec3 paper=vec3(.944,.923,.852), pale=vec3(.785,.823,.695);
  vec3 land=mix(pale,paper,smoothstep(.05,1.25,altitude)*.74+.15);
  land+=vec3(.18,.166,.13)*(sun-.62);
  vec3 water=vec3(.589,.733,.715);
  vec3 chart=mix(land,water,wet);
  chart=mix(chart,vec3(.205,.285,.232),ink*lines*mix(.59,.31,wet));
  chart=mix(chart,vec3(.29,.40,.35),gridLine((uv-.5)*12.)*.16);
  vec3 green=mix(vec3(.28,.365,.28),vec3(.465,.49,.392),smoothstep(.06,.42,sampleInk.a));
  vec3 stone=vec3(.562,.562,.503);
  vec3 ground=mix(green,stone,smoothstep(.36,.7,sampleInk.a));
  ground=mix(ground,vec3(.875,.875,.816),smoothstep(.76,.96,sampleInk.a));
  ground*=.52+.70*sun;
  // The same engraved contours persist as fine marks in the shaded rock.
  ground*=1.-lines*(.14+.14*(1.-smoothstep(.3,.9,sun)));
  ground=mix(ground,ground*vec3(.62,.71,.82)+vec3(.04,.04,.05),evening);
  float fog=1.-exp(-max(0.,distanceKm)*mix(.031,.041,evening));
  vec3 haze=mix(vec3(.75,.80,.77),vec3(.695,.668,.622),evening);
  ground=mix(ground,haze,clamp(fog,0.,.88));
  if(reflection>.5){
    if(wet>.5)discard;
    color=vec4(mix(ground,vec3(.27,.42,.46),.36),1.);
    return;
  }
  vec2 screen=gl_FragCoord.xy/viewport;
  float ripple=sin(screen.y*590.+sin(screen.y*117.)*3.+sin(screen.x*18.))*0.0035;
  vec2 reflectedUv=screen+vec2(sin(screen.y*227.)*.0018,ripple);
  vec3 reflected=texture(mirrorMap,reflectedUv).rgb*.40;
  reflected+=texture(mirrorMap,reflectedUv+vec2(.002,.007)).rgb*.24;
  reflected+=texture(mirrorMap,reflectedUv-vec2(.002,.007)).rgb*.24;
  reflected+=texture(mirrorMap,reflectedUv+vec2(.001,.015)).rgb*.12;
  vec3 lake=mix(vec3(.41,.58,.59),vec3(.25,.405,.459),evening);
  lake=mix(lake,reflected,sea*smoothstep(.25,.65,nature)*.42);
  lake+=.008*sin(screen.y*370.+sin(screen.x*16.+screen.y*31.)*2.);
  color=vec4(mix(chart,mix(ground,lake,wet),nature),1.);
}
