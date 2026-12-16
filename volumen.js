/* Superficies de BUSKIT. Volumen de distancia firmado, óptica en tiempo real. */
'use strict'
function crearVolumen(canvas) {
  const gl = canvas.getContext('webgl2', {alpha:true, antialias:false, depth:false, stencil:false,
    preserveDrawingBuffer:false, premultipliedAlpha:true, powerPreference:'low-power'})
  if(!gl) return null
  const vert = `#version 300 es
  out vec2 uv;
  void main(){
    vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
    uv=p-.5;
    gl_Position=vec4(2.*p-1.,0.,1.);
  }`
  const frag = `#version 300 es
  precision highp float;
  in vec2 uv;
  uniform highp sampler2D logo;
  uniform float time, size, flourish;
  uniform int kind;
  out vec4 pixel;
  float sat(float x){return clamp(x,0.,1.);}
  float sq(float x){return x*x;}
  mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  float stripe(float d,float a){return 1.-smoothstep(.2*a,a,abs(d));}
  float gauss(float x){return exp(-x*x);}
  float profile(vec2 q){
    vec2 rg=textureLod(logo,.5+vec2(q.x,-q.y),0.).rg;
    return (dot(rg,vec2(256.,1.))*255.-32768.)/131072.+max(max(abs(q.x),abs(q.y))-.5,0.);
  }
  float rounded(vec2 d,float r){
    d+=r;return min(max(d.x,d.y),0.)+length(max(d,0.))-r;
  }
  float iconShape(vec3 p){
    float d=profile(p.xy);
    float z=abs(p.z);
    float shell=rounded(vec2(d,z-.084),.009);
    float gap=stripe(p.z+.025,.006)*.003+stripe(p.z-.056,.004)*.002;
    return shell+gap;
  }
  float gap, pitch, yaw, roll;
  vec3 local(vec3 p){p.xy=rot(-roll)*p.xy; p.xz=rot(yaw)*p.xz; p.yz=rot(-pitch)*p.yz;return p;}
  vec3 world(vec3 p){p.yz=rot(pitch)*p.yz;p.xz=rot(-yaw)*p.xz;p.xy=rot(roll)*p.xy;return p;}
  vec3 cell(vec3 p){return clamp(floor(p/gap+.5),vec3(-1.),vec3(1.));}
  vec3 part(vec3 p) {return p-cell(p)*gap;}
  float units(vec3 p){
    vec3 d=abs(part(p))-.062;
    return min(max(d.x,max(d.y,d.z)),0.)+length(max(d,0.))-.007;
  }
  float field(vec3 p){if(kind==0)return iconShape(p);return units(p);}
  vec3 normalAt(vec3 p){
    vec2 d=vec2(.0014,0.);
    return normalize(vec3(field(p+d.xyy)-field(p-d.xyy),field(p+d.yxy)-field(p-d.yxy),field(p+d.yyx)-field(p-d.yyx)));
  }
  vec3 studio(vec3 r){
    float y=r.y+.23*r.x;
    vec3 navy=vec3(.009,.046,.125);
    vec3 white=vec3(.85,.995,1.);
    vec3 env=mix(navy,vec3(.18,.43,.58),sat(.08+y*.92));
    env+=white*(.94*gauss((y-.25)*14.)+.75*gauss((y-.71)*42.)+.52*gauss((y+.55)*25.));
    env+=vec3(.44,.88,1.)*(.9*gauss((r.x-.40*r.y-.65)*8.)+gauss((r.x-.42*r.y+.87)*21.));
    env+=white*pow(max(0.,dot(normalize(vec3(1.,1.,-1.)),r)),20.)*.80;
    return env;
  }
  vec3 glass(vec3 p,vec3 n,vec3 v){
    float d=profile(p.xy),t=time;
    float a=1.-sat(dot(n,-v)),fresnel=.035+.965*a*a*a;
    vec3 ref=reflect(v,n);
    vec3 sky=studio(world(ref));
    float face=smoothstep(.70,.995,n.z);
    float side=1.-smoothstep(.1,.97,abs(n.z));
    float edge=1.-side-face;
    vec3 sea=vec3(.022,.91,.79);
    float h=sat(.5+1.2*p.y-.49*p.x);
    float stroke=p.y-.57*p.x+.02*sin(t*.85);
    float phi=sin(p.x*4.2+p.y*4.+t*.48);
    float aoi=dot(n,-v);
    float sweep=gauss((stroke-.37*cos(.64*t))/.095);
    float caustics=gauss((p.x+.13+.05*sin(8.*p.y+.7*t))*13.);
    float interior=profile(p.xy+(.117*v.xy))+.006;
    vec3 core=mix(vec3(.001,.105,.19),vec3(.02,.83,.734),h*.92);
    core*=.65+.28*sin(5.8*p.y-2.3*p.x+.6*sin(.9*t));
    core+=.17*sky+.09*vec3(.4,.9,1.)*caustics;
    core+=.255*vec3(.6,.98,1.)*(.7*sweep+.4*gauss((stroke-.32)*15.));
    core+=sea*(.20*stripe(interior,.0032)+.2*exp(-abs(interior)*38.)+.3*exp(-abs(d)*50.));
    core+=sea*(.22+.14*phi)*smoothstep(-.012,.009,interior);
    float curve=.034*sin(p.x*11.+.9*t)+.08*sin(p.y*8.+.45*t);
    vec2 lattice=p.xy*114.+vec2(0.,curve*10.);
    float dots=(1.-smoothstep(.07,.28,length(fract(lattice)-.5)))*smoothstep(280.,650.,size);
    core+=vec3(.35,1.,.97)*dots*(.052+.27*gauss((p.y-curve+.18)*10.));
    core+=vec3(.45,1.,.99)*(.72*stripe(d+.011,.0017)+.23*stripe(d+.016,.00096));
    core+=vec3(.72,1.,1.)*.75*pow(sat((d+.021)/.021),4.);
    core=mix(core,vec3(.02,.26,.26)+sea*.64+.34*sky,smoothstep(.49,.53,-p.x+p.y*.65)*.67);
    vec3 rim=sky*.79+vec3(.035,.22,.26)+.46*vec3(.55,.94,1.)*max(0.,n.y);
    float z=p.z;
    float thread=stripe(z+.026,.0028)+stripe(z-.054,.0021);
    vec3 metal=mix(vec3(.000,.04,.12),vec3(.02,.28,.34),sat(n.y+.47));
    metal+=sky*.39;
    metal*=.77+.18*cos(80.*z);
    metal+=vec3(.35,.96,.94)*(thread+.24*gauss((z+.02)*67.)+stripe(abs(z)-.073,.003));
    metal+=sky*.88*stripe(z+.047,.005);
    vec3 c=core*face+rim*edge+metal*side;
    c+=fresnel*(.14+.91*sky);
    c+=vec3(.19,.95,.96)*.34*pow(sat(1.-aoi),3.);
    return c;
  }
  vec3 silicon(vec3 p,vec3 n,vec3 v) {
    vec3 unit=cell(p),loc=part(p);
    vec3 a=abs(loc);
    vec3 r=studio(world(reflect(v,n)));
    r=r.bbb*vec3(.73,.62,.98)+.4*r;
    float inside=1.-smoothstep(.06,.3,length(p));
    float neighbor=1.-smoothstep(.8,1.5,dot(n,unit));
    float border=max(min(a.x,a.y),max(min(a.x,a.z),min(a.y,a.z)));
    float line=stripe(border-.056,.0016);
    float edge=smoothstep(.060,.067,border);
    float sparkle=gauss((dot(p,vec3(.5,1.,-.5))+.23*cos(1.5*time))*12.);
    float aoi=1.-sat(dot(n,-v));
    vec3 purple=vec3(.68,.25,1.);
    vec3 base=mix(vec3(.014,.008,.089),vec3(.256,.064,.60),.51+.38*n.y-.25*n.x);
    base+=.143*purple*(.5+p.y+sin(loc.x*30.+loc.y*32.)*.4);
    vec3 c=base+(.13+edge*.72+.19*aoi)*r;
    c+=purple*(.16*neighbor+.98*inside+line*.44+edge*.38+sparkle*.13);
    c+=vec3(.86,.72,1.)*(.86*edge+(1.-smoothstep(.0,.04,.069-border))*.25)*max(0.,n.y+.5);
    c+=vec3(.36,.48,1.)*.55*pow(aoi,3.);
    if (dot(unit,unit)<.5)c=vec3(1.29,.95,1.55);
    return c;
  }
  void main(){
    float t=time;
    float hue=sin(t*.61);
    yaw=kind==0?-.47+.155*hue+flourish*6.283185:.64+t*.245+flourish*1.5708;
    pitch=kind==0?-.106+.074*sin(t*.86):.38+.13*sin(t*.59);
    roll=kind==0?-.041+.029*cos(t*.57):.08*cos(.46*t);
    gap=.15+.042*pow(.5+.5*cos(t*1.43),3.)+.03*flourish*(1.-flourish)*4.;
    vec3 ro=local(vec3(0.,0.,2.48)),rd=local(normalize(vec3(uv.xy,-2.48)));
    float z=1.90;
    float d=1.;float dm=1.;
    vec3 p;
    for(int i=0;i<64;i++){
      p=ro+rd*z;
      d=field(p);
      dm=min(d,dm);
      if(d<.00048||z>3.05)break;
      z+=max(.00038,d*.92);
    }
    if(d>.0014||z>3.05){pixel=vec4(0.);return;}
    vec3 norm=normalAt(p);
    vec3 color=kind==0?glass(p,norm,rd):silicon(p,norm,rd);
    float cover=1.-smoothstep(.00034,.00135,d);
    pixel=vec4(clamp(color,vec3(0.),vec3(1.))*cover,cover);
  }`
  function shader(kind,code){
    const s=gl.createShader(kind)
    gl.shaderSource(s,code);gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    return s
  }
  const p=gl.createProgram()
  gl.attachShader(p,shader(gl.VERTEX_SHADER,vert))
  gl.attachShader(p,shader(gl.FRAGMENT_SHADER,frag))
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  gl.useProgram(p)
  const [hora,tipo,tamano,giro]=['time','kind','size','flourish'].map(n=>gl.getUniformLocation(p,n))
  const perfil=new Image()
  let listo=false
  const skin=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,skin)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
  perfil.onload=()=>{
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,perfil)
    listo=true
    canvas.dispatchEvent(new Event('superficie'))
  }
  // Solo la portada necesita el mapa de profundidad del monograma.
  if(document.body.dataset.area === "labs"){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    listo=true
  }else perfil.src="assets/perfil-b.png"
  let measure=0
  return (t,scene,sz,efecto=0)=>{
    if(!listo||gl.isContextLost())return false
    if(measure!==sz){
      measure=sz;canvas.width=canvas.height=sz
      gl.viewport(0,0,sz,sz)
    }
    gl.uniform1f(hora,t);gl.uniform1i(tipo,scene);gl.uniform1f(tamano,sz)
    gl.uniform1f(giro,efecto)
    gl.drawArrays(gl.TRIANGLES,0,3)
    return true
  }
}
