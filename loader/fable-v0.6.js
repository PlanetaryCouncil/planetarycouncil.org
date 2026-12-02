/* Fable v0.6 — neon matrix tunnel.
   3 seconds flying down a tunnel of neon rings and glyph rain, then the tunnel mouth
   tears open from the centre onto the page underneath. One canvas, no dependencies.
   Include as the first thing in <body>. Click / tap / any key skips to the exit.
   Fires window event 'pctunnel:done' when gone. Reduced motion: does nothing. */
(()=>{
if(window.__pcTunnel)return;window.__pcTunnel=1;
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;

const HOLD=3,EXIT=1.15,TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,outCubic=x=>1-Math.pow(1-clamp(x),3);

const cv=document.createElement('canvas');
cv.setAttribute('aria-hidden','true');
cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483647;display:block;cursor:pointer;background:transparent';
(document.body||document.documentElement).appendChild(cv);
const root=document.documentElement,prevOverflow=root.style.overflow;root.style.overflow='hidden';
const ctx=cv.getContext('2d');
let W=0,H=0,DIAG=0,F=0;
function resize(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d|0;cv.height=H*d|0;ctx.setTransform(d,0,0,d,0,0);DIAG=Math.hypot(W,H);F=Math.min(W,H)*.62}
resize();addEventListener('resize',resize);

/* glyph atlas: row 0 neon green, row 1 white-hot heads */
const CH='アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン01234567',G=CH.length,C=64;
const atlas=document.createElement('canvas');atlas.width=G*C;atlas.height=C*2;
{const a=atlas.getContext('2d');a.font='bold 46px ui-monospace,Menlo,Consolas,monospace';a.textAlign='center';a.textBaseline='middle';
 for(let i=0;i<G;i++){a.save();a.translate(i*C+C/2,C/2);a.scale(-1,1);a.shadowBlur=12;a.shadowColor='#00ff8c';a.fillStyle='#41ff9e';a.fillText(CH[i],0,0);a.restore();
  a.save();a.translate(i*C+C/2,C*1.5);a.scale(-1,1);a.shadowBlur=14;a.shadowColor='#b8ffe0';a.fillStyle='#f2fff8';a.fillText(CH[i],0,0);a.restore()}}

/* tunnel content: depth z runs far (ZF) → near (ZN); world wall radius = 1 */
const ZF=14,ZN=.32,LANES=30,PER=24,RINGS=16;
const lanes=Array.from({length:LANES},(_,i)=>({a:i/LANES*TAU,g:Array.from({length:PER},()=>Math.random()*G|0),h:Math.random(),v:.35+Math.random()*.5}));
const HUES=[168,145,300,275,190,320];
const depth=u=>ZF*Math.pow(ZN/ZF,u);                         // u∈[0,1): 0 far → 1 near, even spacing on screen-log scale
const bend=(z,t)=>[Math.sin(t*.85+z*.22)*z*.02*F,Math.cos(t*.63+z*.19)*z*.016*F];

let t0=performance.now(),exitAt=HOLD,raf=0,last=0,travel=0,swap=0;
function frame(){
 const t=(performance.now()-t0)/1000,dt=Math.min(.05,t-last);last=t;
 const p=clamp((t-exitAt)/EXIT),speed=1+p*p*16,open=outCubic(t/.9),cx=W/2,cy=H/2;
 travel+=dt*.32*speed;
 if((swap+=dt)>.07){swap=0;const l=lanes[Math.random()*LANES|0];l.g[Math.random()*PER|0]=Math.random()*G|0}

 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.fillStyle='#020205';ctx.fillRect(0,0,W,H);
 const f=F*open,rot=t*.22+p*p*1.4;
 // far light at the end of the tunnel
 {const [ox,oy]=bend(ZF,t),r=f/ZF*5,g=ctx.createRadialGradient(cx+ox,cy+oy,0,cx+ox,cy+oy,r);
  g.addColorStop(0,'rgba(230,255,245,.95)');g.addColorStop(.25,'rgba(70,255,170,.45)');g.addColorStop(1,'rgba(0,40,30,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx+ox,cy+oy,r,0,TAU);ctx.fill()}
 ctx.globalCompositeOperation='lighter';

 // neon rings
 for(let i=0;i<RINGS;i++){const u=(i/RINGS+travel*.9)%1,z=depth(u),[ox,oy]=bend(z,t),r=f/z;if(r>DIAG)continue;
  const fade=clamp(u*3)*clamp((1-u)*5),hue=HUES[i%HUES.length],w=Math.max(1,r*.018);
  ctx.globalAlpha=fade*.28;ctx.strokeStyle=`hsl(${hue},100%,55%)`;ctx.lineWidth=w*5;ctx.beginPath();ctx.arc(cx+ox,cy+oy,r,0,TAU);ctx.stroke();
  ctx.globalAlpha=fade;ctx.strokeStyle=`hsl(${hue},100%,72%)`;ctx.lineWidth=w;ctx.stroke()}

 // glyph rain along the walls
 for(const l of lanes){const a=l.a+rot,ca=Math.cos(a),sa=Math.sin(a);l.h=(l.h+dt*l.v*(1+p*3))%1;
  for(let k=0;k<PER;k++){const u=(k/PER+travel)%1,z=depth(u),[ox,oy]=bend(z,t),r=f/z;if(r>DIAG*.75)continue;
   const s=f/z*.085,trail=(l.h-u+1)%1,head=trail<.035,b=head?1:Math.max(.1,1-trail*2.6),fade=clamp(u*2.5)*clamp((1-u)*4);
   if(b*fade<.02)continue;ctx.globalAlpha=b*fade;
   const x=cx+ox+ca*r,y=cy+oy+sa*r;ctx.setTransform(1,0,0,1,0,0);
   const d=cv.width/W;ctx.setTransform(d*-sa,d*ca,-d*ca,-d*sa,x*d,y*d);       // glyphs stand on the wall, reading toward the centre
   ctx.drawImage(atlas,l.g[k]*C,head?C:0,C,C,-s/2,-s/2,s,s)}}
 {const d=cv.width/W;ctx.setTransform(d,0,0,d,0,0)}

 // exit: the mouth tears open onto the page
 if(p>0){
  const r=Math.pow(p,2.3)*DIAG*.62;
  ctx.globalAlpha=clamp(1-p*4)*.9;ctx.fillStyle='#eafff4';ctx.fillRect(0,0,W,H);   // flash as it breaks
  ctx.globalAlpha=1;ctx.globalCompositeOperation='destination-out';
  const g=ctx.createRadialGradient(cx,cy,r*.82,cx,cy,r);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,TAU);ctx.fill();
  ctx.globalCompositeOperation='lighter';
  for(let j=0;j<3;j++){ctx.globalAlpha=(1-p)*(j?.35:.9);ctx.strokeStyle=`hsl(${HUES[j*2]},100%,${j?55:75}%)`;ctx.lineWidth=(j?14:3)+j*8;
   ctx.beginPath();ctx.arc(cx,cy,r*(1+j*.04),0,TAU);ctx.stroke()}
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 if(p>=1)return done();
 raf=requestAnimationFrame(frame)}

function skip(){const t=(performance.now()-t0)/1000;if(t<exitAt)exitAt=Math.max(t,.4)}
function done(){cancelAnimationFrame(raf);removeEventListener('resize',resize);removeEventListener('keydown',skip);cv.remove();root.style.overflow=prevOverflow;dispatchEvent(new Event('pctunnel:done'))}
cv.addEventListener('pointerdown',skip);addEventListener('keydown',skip);
frame();
})();
