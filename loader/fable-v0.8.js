/* Fable v0.8 — the matrix portal, then a psychedelic cell morph into the page.
   Portal (v0.5 view, no rabbit / submarine / planets): teal rim, glyph tunnel trailing off at an
   angle, rainbow swirl arcs, light-speed streaks. After 3s a fragment shader cracks the frame into
   ~100 liquid Voronoi cells (domain-warped by fbm noise, seeds orbiting); each cell swirls, zooms,
   splits its colour channels, turns thin-film iridescent and burns away on its own timing,
   revealing the real page underneath.
   three.js 0.160 is imported from jsdelivr at runtime; if that fails the cover just fades.
   Include as the first thing in <body>. Click / tap / any key skips to the morph.
   Event 'pctunnel:done'. Reduced motion: does nothing. */
(()=>{
if(window.__pcTunnel)return;window.__pcTunnel=1;
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;

const HOLD=3,MORPH=2;
const box=document.createElement('div');box.setAttribute('aria-hidden','true');
box.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#05010f;cursor:pointer';
const cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';box.appendChild(cv);
(document.body||document.documentElement).appendChild(box);
const root=document.documentElement,prevOverflow=root.style.overflow;root.style.overflow='hidden';
const t0=performance.now(),sec=()=>(performance.now()-t0)/1000;
let breakAt=HOLD,finished=false;
const skip=()=>{const t=sec();if(t<breakAt)breakAt=Math.max(t,.4)};
box.addEventListener('pointerdown',skip);addEventListener('keydown',skip);
function done(){if(finished)return;finished=true;removeEventListener('keydown',skip);box.remove();root.style.overflow=prevOverflow;dispatchEvent(new Event('pctunnel:done'))}
function fallback(){box.style.transition='opacity .6s';setTimeout(()=>{box.style.opacity=0;setTimeout(done,650)},Math.max(0,HOLD*1000-(performance.now()-t0)))}
import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js').then(T=>{try{run(T)}catch(e){console.error(e);fallback()}},fallback);

function run(THREE){
 const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,outCubic=x=>1-Math.pow(1-clamp(x),3),V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0x000000,0);
 const rt=new THREE.WebGLRenderTarget(1,1,{samples:4});
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x05010f);scene.fog=new THREE.Fog(0x05010f,14,75);
 const camera=new THREE.PerspectiveCamera(50,1,.1,300);
 const glow=(color,opacity=1)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
 scene.add(new THREE.HemisphereLight(0xcfd8ff,0x3a1850,1.3));{const s=new THREE.DirectionalLight(0xffffff,2.6);s.position.set(-3,6,7);scene.add(s)}

 /* stars */
 {const p=[];for(let i=0;i<1400;i++){const v=V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(50+Math.random()*60);p.push(v.x,v.y,v.z)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xdfe6ff,size:.35,fog:false})))}

 /* the portal: mouth faces the viewer, tunnel trails off up-left */
 const TR=2.3,TL=70,MOUTH=V(.45,-.15,0);
 const tunnel=new THREE.Group();tunnel.position.copy(MOUTH);tunnel.lookAt(MOUTH.clone().add(V(2.3,-1.5,6)));scene.add(tunnel);
 const glyphTex=(()=>{const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d');x.font='bold 30px ui-monospace,monospace';x.textAlign='center';
  for(let col=0;col<16;col++){const off=Math.random()*1024,len=8+Math.random()*18|0;for(let r=0;r<32;r++){const k=((r*32+off)%1024)/32,a=clamp(1-k/len);if(a<=0)continue;
   x.fillStyle=k<1?`rgba(220,255,235,${a})`:`rgba(60,255,150,${a*.85})`;x.fillText(String.fromCharCode(Math.random()<.25?48+Math.random()*10:0x30a0+Math.random()*96),col*32+16,r*32+26)}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,5);return t})();
 {const g=new THREE.CylinderGeometry(TR,TR,TL,12,1,true);g.rotateX(Math.PI/2);g.translate(0,0,-TL/2);
  tunnel.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x031a14,side:THREE.BackSide})));
  const m=glow(0xffffff);m.map=glyphTex;m.side=THREE.BackSide;tunnel.add(new THREE.Mesh(g.clone().scale(.985,.985,1),m));
  const w=new THREE.Mesh(g.clone().scale(1.01,1.01,1),new THREE.MeshBasicMaterial({color:0x7dfff0,wireframe:true,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));tunnel.add(w)}
 const rings=[];for(let i=0;i<16;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(TR*.97,.035,4,12),glow(new THREE.Color().setHSL(.42+.06*Math.sin(i),1,.6),.9));tunnel.add(r);rings.push(r)}
 const rim=new THREE.Mesh(new THREE.TorusGeometry(TR+.28,.34,5,12),new THREE.MeshStandardMaterial({color:0x25e6c0,emissive:0x0a8f78,emissiveIntensity:.9,roughness:.35,flatShading:true}));tunnel.add(rim);
 const swirl=[];for(let i=0;i<18;i++){const r=TR+.9+i*.16+Math.random()*.2,a=new THREE.Mesh(new THREE.TorusGeometry(r,.02+Math.random()*.035,4,40,1+Math.random()*3.2),glow(new THREE.Color().setHSL((.76+i*.035)%1,1,.5),.55));
  a.rotation.z=Math.random()*TAU;a.position.z=-.1-i*.02;a.userData.v=(.25+Math.random()*.7)*(i%2?1:-1);tunnel.add(a);swirl.push(a)}
 const core=new THREE.PointLight(0x35ffc0,90,30);core.position.set(0,0,-1);tunnel.add(core);
 const streaks=(()=>{const p=[],c=[],col=new THREE.Color();for(let i=0;i<220;i++){const a=Math.random()*TAU,r=3.4+Math.random()*11,z=Math.random()*60,l=1+Math.random()*5;col.setHSL(Math.random(),1,.65);
   for(const o of[0,-60]){p.push(Math.cos(a)*r,Math.sin(a)*r,z+o,Math.cos(a)*r,Math.sin(a)*r,z+l+o);c.push(col.r,col.g,col.b,0,0,0)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  const m=new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));tunnel.add(m);return m})();

 /* the morph: full-screen shader over the rendered portal */
 const post=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,blending:THREE.NoBlending,
  uniforms:{tex:{value:rt.texture},time:{value:0},p:{value:0},aspect:{value:1}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`precision highp float;uniform sampler2D tex;uniform float time,p,aspect;varying vec2 vUv;
float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
vec2 h2(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);}
float vn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 x){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(x);x=x*2.03+17.;a*=.5;}return s;}
vec3 pal(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67)));}
vec3 lin2srgb(vec3 c){return pow(max(c,0.),vec3(1./2.2));}
void main(){
 vec2 uv=vUv;
 if(p<=0.){gl_FragColor=vec4(lin2srgb(texture2D(tex,uv).rgb),1.);return;}
 float cy=sqrt(100./aspect),wk=smoothstep(0.,.35,p);
 vec2 g=vec2(uv.x*aspect,uv.y)*cy;
 g+=(vec2(fbm(g*.35+time*.25),fbm(g*.35-time*.2+9.))-.5)*1.4*wk;            // liquid lattice
 vec2 ip=floor(g),fp=fract(g),cc=vec2(0.),id=vec2(0.);float d1=8.,d2=8.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 b=vec2(float(i),float(j)),r=h2(ip+b);
  vec2 o=b+.5+.42*sin(time*(.6+p*4.)+6.2832*r)-fp;float d=dot(o,o);
  if(d<d1){d2=d1;d1=d;id=ip+b;cc=o;}else if(d<d2)d2=d;}
 d1=sqrt(d1);d2=sqrt(d2);float edge=d2-d1,rnd=h1(id);
 vec2 cU=uv+cc/cy*vec2(1./aspect,1.);                                          // this cell's seed, in uv
 float dc=length((cU-.5)*vec2(aspect,1.)),st=rnd*.3+dc*.38;
 float lp=clamp((p*1.12-st)/.42,0.,1.),e=lp*lp*(3.-2.*lp);
 vec2 d=uv-cU;float ang=e*(2.5+rnd*7.)*(rnd>.5?1.:-1.),zm=1.+e*(1.2+3.*rnd);
 d=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*d*zm;
 if(rnd>.66){float a=atan(d.y,d.x),r=length(d),k=6.2832/6.;a=mix(a,abs(mod(a,k)-k*.5),e);d=mix(d,vec2(cos(a),sin(a))*r,e);} // kaleidoscope cells
 vec2 su=cU+d+(vec2(fbm(uv*6.+time),fbm(uv*6.-time+4.))-.5)*.14*e;
 vec2 ab=vec2(.004+.035*e,0.)*mat2(cos(time+rnd*6.),-sin(time+rnd*6.),sin(time+rnd*6.),cos(time+rnd*6.));
 vec3 col=lin2srgb(vec3(texture2D(tex,su+ab).r,texture2D(tex,su).g,texture2D(tex,su-ab).b));
 float film=fbm(su*7.+time*.6)*1.5+d1*1.8+time*.35+rnd;
 col=mix(col,col*.35+pal(film)*.95,e*.85);                                       // thin-film iridescence
 float n=fbm(uv*9.+rnd*10.+time*.3);
 float a=1.-smoothstep(.25,.85,e*1.3+(n-.5)*.45);                               // burn away
 float burn=step(.001,e)*smoothstep(0.,.15,a)*(1.-smoothstep(.15,.55,a));
 float crack=(1.-smoothstep(0.,.035+.07*e,edge))*smoothstep(0.,.06,p)*(1.-smoothstep(.75,1.,p))*(1.-e*.6);
 vec3 c=col*a+pal(film+.5)*burn*1.8+pal(time*.5+rnd+edge*5.)*crack*1.4;
 float A=clamp(a+burn*.9+crack*.9,0.,1.);
 gl_FragColor=vec4(min(c,vec3(A)),A);
}`});
 const fsq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),post);fsq.frustumCulled=false;const postScene=new THREE.Scene();postScene.add(fsq);const postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);

 let px=0,py=0,cx=0,cy=0,last=0;
 box.addEventListener('pointermove',e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5});
 function resize(){const w=innerWidth,h=innerHeight,d=renderer.getPixelRatio();renderer.setSize(w,h,false);rt.setSize(w*d|0,h*d|0);camera.aspect=w/h;camera.updateProjectionMatrix();post.uniforms.aspect.value=w/h}
 addEventListener('resize',resize);resize();
 box.style.background='transparent';
 function frame(){
  const t=sec(),dt=Math.min(.05,t-last);last=t;
  const p=clamp((t-breakAt)/MORPH),speed=1+p*5,open=outCubic(t/1.2);
  tunnel.scale.set(open,open,1);glyphTex.offset.y=-t*.5*speed;glyphTex.offset.x=t*.02;
  rings.forEach((r,i)=>{r.position.z=-TL+((i*TL/16+t*9*speed)%TL);r.rotation.z=t*.3+i});
  rim.rotation.z=t*.15;swirl.forEach(a=>a.rotation.z+=a.userData.v*dt*speed);
  streaks.position.z=(t*26*speed)%60;streaks.material.opacity=.2+.5*open;core.intensity=90+30*Math.sin(t*3);
  cx+=(px-cx)*.05;cy+=(py-cy)*.05;const tall=camera.aspect<1;
  camera.position.set(cx*1.6,-cy+Math.sin(t*.4)*.08,(tall?14:9)-p*1.5);camera.lookAt(.1,0,0);
  renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);
  post.uniforms.time.value=t;post.uniforms.p.value=p;renderer.render(postScene,postCam);
  if(p>=1){removeEventListener('resize',resize);renderer.dispose();rt.dispose();return done()}
  requestAnimationFrame(frame)}
 frame();
}
})();
