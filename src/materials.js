// The photographs are sRGB, so these unlit shaders work directly in display
// space. Vessel coordinates follow the two source photographs, top to bottom.
export const vertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

export const produce = /* glsl */ `
  uniform sampler2D photo;
  uniform float focus;
  uniform float opacity;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(photo, vUv, focus);
    if (c.a < .012) discard;
    gl_FragColor = vec4(c.rgb, c.a*opacity);
  }
`

export const appliance = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D photo;
  uniform float turn;
  uniform bool pitcher;
  void main() {
    vec2 p = vec2(vUv.x, 1.-vUv.y)*vec2(520.,780.);
    float join = 425.5 + 6.0*(1.-pow(abs((p.x-260.)/88.),2.));
    if (pitcher ? p.y > join : p.y < join-.5) discard;
    vec2 center = vec2(260.,595.);
    vec2 dial = p - center;
    if (length(dial)<31.) {
      p = center + mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*dial;
    }
    vec4 c = texture2D(photo, vec2(p.x/520.,1.-p.y/780.));
    if (c.a<.01) discard;
    // Extract the reflections from the opaque photographed glass. This layer
    // sits in front of the liquid and fruit but behind the lid.
    if (pitcher && p.y<410.) {
      float r = 109.5-.069*(p.y-110.)-.00008*pow(abs(p.y-110.),2.);
      float x = abs(p.x-260.);
      float light = dot(c.rgb, vec3(.34,.48,.18));
      float trans = .048 + smoothstep(.958,1.,light)*.55 + (1.-smoothstep(.66,.895,light))*.85;
      float rim = 1.-smoothstep(0.,2.8,abs(p.y-110.-14.*sqrt(max(0.,1.-x*x/12800.))));
      float interior = smoothstep(97.,104.,p.y)*(1.-smoothstep(397.,410.,p.y))*(1.-smoothstep(r-1.,r+6.,x));
      c.a *= mix(1.,min(1.,trans+.24*rim),interior);
    }
    gl_FragColor = c;
  }
`

export const mixture = /* glsl */ `
  varying vec2 vUv;
  uniform float spin;
  uniform float power;
  uniform float fill;
  uniform float tilt;
  uniform float drain;
  uniform float front;
  float hash(vec2 p) {
    vec3 a = fract(p.xyx * vec3(.1031,.103,.0973));
    a += dot(a, a.yzx + 33.33);
    return fract((a.x+a.y)*a.z);
  }
  float noise(vec2 p) {
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
  }
  void main() {
    vec2 p = vec2((vUv.x-.5)*250., (1.-vUv.y)*310.);
    float radius = 108.5-.067*p.y-.000088*p.y*p.y;
    float ratio = p.x / radius;
    float edge = 1.-smoothstep(radius-1.6,radius,abs(p.x));
    float bulge = sqrt(max(0.,1.-ratio*ratio));
    if (edge < .01 || p.y>287.+bulge*10.) discard;
    // The free surface is evaluated in gravity space, including during the
    // pour. In the spinning glass it rises along the walls of the pitcher.
    float surface = mix(239.,85.,fill);
    float gravity = p.y*cos(tilt) - p.x*sin(tilt);
    float pitch = 103.*sin(tilt);
    surface = max(surface*cos(tilt),pitch) - smoothstep(.43,.88,tilt)*5. + drain*6.;
    float angle = asin(clamp(ratio,-1.,1.));
    float flow = angle - spin + p.y*.025 + sin(p.y*.039-spin*.3)*.65;
    float helix = sin(flow*2.)*5. + sin(flow*3.+1.7)*3.;
    float wave = power*(helix + bulge*50.-34.);
    float distanceToTop = gravity - surface - wave;
    float crest = 9.*bulge + 1.;
    float alpha = smoothstep(-crest-1.,-crest+1.,distanceToTop);
    if (alpha<=0.) discard;
    float foam = 1.-smoothstep(crest-2.,crest+1.,distanceToTop);
    float stir = noise(vec2(flow*1.25,p.y*.064+helix*.05))-.5;
    vec3 base = mix(vec3(1.,.921,.758), vec3(.96,.478,.553), smoothstep(.035,.76,fill));
    vec2 grain = vec2(136.*(angle-power*spin*.7),p.y+helix*power);
    float fleck = noise(grain*.79);
    float seed = smoothstep(.805,.98,fleck)*fill;
    base -= vec3(.23,.4,.32)*seed;
    base += (noise(grain*1.7)-.5)*.064;
    base += .12*power*stir + .024*power*helix;
    base *= .755 + .24*bulge - .108*ratio;
    base += .106*pow(max(0.,1.-abs(ratio+.6)),13.);
    base += .16*foam + .13*exp(-abs(distanceToTop-crest)*.45);
    base -= .07*smoothstep(271.,300.,p.y);
    if (front>.5) alpha *= .18+.82*smoothstep(.19,.89,fill);
    gl_FragColor = vec4(base,edge * alpha * (1.-smoothstep(.82,1.,drain)));
  }
`

export const tumbler = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D photo;
  uniform float amount;
  uniform float garnish;
  uniform float time;
  void main() {
    vec2 p = vec2(vUv.x,1.-vUv.y)*vec2(420.,630.);
    vec4 c = texture2D(photo,vUv);
    if (c.a < .004) discard;
    float dx = p.x-210.;
    float rim = length(vec2(dx/116.,(p.y-193.)/40.));
    float body = smoothstep(190.,195.,p.y);
    float width = 115.-.094*max(0.,p.y-193.);
    float volume = sqrt(max(0.,1.-dx*dx/(width*width)));
    float axis = 551.-342.*amount;
    float surface = p.y-axis + (1.-amount)*3.*sin(time*7.+.06*dx);
    float liquid = smoothstep(-volume*20.-.6,-volume*20.+.6,surface)*smoothstep(0.,.04,amount);
    float frost = max(0.,c.r-.83)+max(0.,c.g-.6);
    float edge = 1.-smoothstep(.0,.052,abs(1.-abs(dx/width)));
    float glass = .13+.46*(1.-volume)+frost*.57;
    float rimLight = 1.-smoothstep(.009,.058,abs(rim-1.));
    float outline = max(body,1.-smoothstep(.99,1.,rim));
    float bottom = smoothstep(550.,578.,p.y);
    float rib = smoothstep(288.,310.,p.y)*.105*cos(31.*asin(clamp(dx/width,-1.,1.)));
    float specular = .45*pow(max(0.,1.-abs(dx/width+.67)),21.);
    vec3 emptyColor = vec3(.99,.88,.875)+rib+specular - edge*.64 - rimLight*.20;
    float reflectivity = glass+specular+rimLight*.61+bottom*.47+.64*abs(rib);
    vec4 empty = vec4(mix(emptyColor,c.rgb,bottom*.74),outline*c.a*min(1.,reflectivity));
    vec3 drink = mix(c.rgb,vec3(1.,.65,.69)+c.rgb*.1,1.-smoothstep(volume*16.,volume*16.+2.,surface));
    vec4 served = mix(empty,vec4(drink,c.a),liquid*body);
    gl_FragColor = mix(served,c,garnish);
  }
`

export const stream = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  uniform float phase;
  void main() {
    float facing = dot(normalize(vNormal),normalize(vec3(-.6,.15,1.)));
    float gloss = pow(max(0.,facing),32.);
    float speck = fract(sin(dot(floor(vec2(vUv.y*66.,vUv.x*236.-phase*720.)),vec2(29.381,41.131)))*6351.);
    vec3 color = vec3(.96,.54,.603)*(.93+.115*facing)+gloss*.08-step(.966,speck)*.11;
    gl_FragColor = vec4(color,1.);
  }
`

export const enamel = /* glsl */ `
  varying vec3 vNormal;
  uniform float trim;
  void main() {
    vec3 n=normalize(vNormal);
    float gloss=pow(max(0.,dot(n,normalize(vec3(-.59,.48,.94)))),17.);
    vec3 color=vec3(.69,.062,.105)*(.77 + .24*n.y - .23*n.x + .21*n.z) + gloss*.57;
    color+=.19*pow(1.-abs(n.z),2.);
    float mirror = .53+.3*sin(7.*n.x)+.17*cos(23.*n.x);
    gl_FragColor=vec4(mix(color, vec3(mirror,mirror,mirror+.02),trim),1.);
  }
`

export const shadow = /* glsl */ `
  varying vec2 vUv;
  uniform float intensity;
  void main() {
    vec2 q = vUv-.5;
    gl_FragColor = vec4(.49,.04,.12,intensity*exp(-dot(q,q)*19.));
  }
`
