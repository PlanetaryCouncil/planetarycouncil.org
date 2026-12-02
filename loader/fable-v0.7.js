/* Fable v0.7 — the light channel, seen from outside.
   A neon tube of rings and glyph rain crosses the screen at an angle with a ray of light
   down its core. After 3s the frame cracks into ~100 tiles; each tile flips away on its
   own timing, still animating, and the real page shows through where it was.
   One canvas, no dependencies. Include as the first thing in <body>.
   Click / tap / any key skips to the fracture. Event 'pctunnel:done'. Reduced motion: nothing. */
(()=>{
if(window.__pcTunnel)return;window.__pcTunnel=1;
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;

const HOLD=3,TILES=100,TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,outCubic=x=>1-Math.pow(1-clamp(x),3),inCubic=x=>clamp(x)**3;

const cv=document.createElement('canvas');
cv.setAttribute('aria-hidden','true');
cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483647;display:block;cursor:pointer;background:transparent';
(document.body||document.documentElement).appendChild(cv);
const root=document.documentElement,prevOverflow=root.style.overflow;root.style.overflow='hidden';
const ctx=cv.getContext('2d'),off=document.createElement('canvas'),o=off.getContext('2d');
let W=0,H=0,DPR=1,F=0,tiles=[],cols=0,rows=0;
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
 cv.width=off.width=W*DPR|0;cv.height=off.height=H*DPR|0;F=Math.max(W,H)*.62;
 cols=Math.max(4,Math.round(Math.sqrt(TILES*W/H)));rows=Math.max(4,Math.round(TILES/cols));
 const tw=W/cols,th=H/rows,md=Math.hypot(W,H)/2;tiles=[];
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=c*tw,y=r*th,dx=x+tw/2-W/2,dy=y+th/2-H/2;
  tiles.push({x,y,w:tw,h:th,dx,dy,delay:Math.hypot(dx,dy)/md*.5+Math.random()*.28,axis:(r+c)%2,spin:(Math.random()-.5)*1.2,hue:[168,300,190,275,145,320][Math.random()*6|0]})}}
resize();addEventListener('resize',resize);

/* glyph atlas: row 0 neon green, row 1 white-hot */
const CH='アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン01234567',G=CH.length,C=64;
const atlas=document.createElement('canvas');atlas.width=G*C;atlas.height=C*2;
{const a=atlas.getContext('2d');a.font='bold 46px ui-monospace,Menlo,Consolas,monospace';a.textAlign='center';a.textBaseline='middle';
 for(let i=0;i<G;i++)for(const[row,fill,glow]of[[0,'#41ff9e','#00ff8c'],[1,'#f2fff8','#b8ffe0']]){a.save();a.translate(i*C+C/2,C*row+C/2);a.scale(-1,1);a.shadowBlur=12;a.shadowColor=glow;a.fillStyle=fill;a.fillText(CH[i],0,0);a.restore()}}

/* the channel: a tube in 3D, camera at origin looking down +z, y up */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nrm=v=>{const l=Math.hypot(...v);return[v[0]/l,v[1]/l,v[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const A0=[-5.2,3.4,22],A1=[3.2,-1.6,4.2],AX=nrm(sub(A1,A0)),LEN=Math.hypot(...sub(A1,A0)),U=nrm(crs(AX,[0,1,0])),V=crs(U,AX),RAD=1.05;
const S0=-.25,S1=1.25,SPAN=S1-S0,RINGS=18,LANES=22,PER=26,HUES=[168,145,300,275,190,320];
function at(s,th,r=RAD){const c=Math.cos(th)*r,n=Math.sin(th)*r,k=s*LEN;return[A0[0]+AX[0]*k+U[0]*c+V[0]*n,A0[1]+AX[1]*k+U[1]*c+V[1]*n,A0[2]+AX[2]*k+U[2]*c+V[2]*n]}
const P=p=>p[2]<.3?null:[W/2+p[0]*F/p[2],H/2-p[1]*F/p[2],F/p[2]];
const facing=(p,th)=>{const nx=U[0]*Math.cos(th)+V[0]*Math.sin(th),ny=U[1]*Math.cos(th)+V[1]*Math.sin(th),nz=U[2]*Math.cos(th)+V[2]*Math.sin(th),l=Math.hypot(...p);return-(nx*p[0]+ny*p[1]+nz*p[2])/l};
const lanes=Array.from({length:LANES},(_,i)=>({a:i/LANES*TAU,g:Array.from({length:PER},()=>Math.random()*G|0),h:Math.random(),v:.3+Math.random()*.5}));
const stars=Array.from({length:160},()=>[Math.random(),Math.random(),Math.random()*.8+.2]);

let travel=0,swap=0;
function tunnel(t,dt,boost){
 o.setTransform(DPR,0,0,DPR,0,0);o.globalCompositeOperation='source-over';o.globalAlpha=1;o.fillStyle='#020206';o.fillRect(0,0,W,H);
 const open=outCubic(t/1),tw=t*.35;travel+=dt*.09*boost;
 if((swap+=dt)>.06){swap=0;const l=lanes[Math.random()*LANES|0];l.g[Math.random()*PER|0]=Math.random()*G|0}
 o.globalCompositeOperation='lighter';
 o.fillStyle='#9fb8ff';for(const[x,y,b]of stars){o.globalAlpha=b*.5*(.6+.4*Math.sin(t*2+x*40));o.fillRect(x*W,y*H,1.3,1.3)}
 const lit=s=>clamp((s-S0)/.25)*clamp((S1-s)/.2)*clamp((open*SPAN+S0+.3-s)/.3);   // grows out from the far end as it opens
 // the ray of light down the core
 {const a=P(at(S0,0,0)),b=P(at(S1-.2,0,0));
  for(const[w,al,c]of[[.55,.12,'#29ffb0'],[.22,.3,'#8affd8'],[.06,.95,'#ffffff']]){
   const g=o.createLinearGradient(a[0],a[1],b[0],b[1]);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.35,c);g.addColorStop(1,c);
   o.globalAlpha=al*open;o.strokeStyle=g;o.lineCap='round';
   for(let i=0;i<12;i++){const s0=S0+SPAN*i/12,s1=S0+SPAN*(i+1)/12,p0=P(at(s0,0,0)),p1=P(at(s1,0,0));if(!p0||!p1)continue;
    o.lineWidth=w*(p0[2]+p1[2])/2*(1+.15*Math.sin(t*9+i));o.beginPath();o.moveTo(p0[0],p0[1]);o.lineTo(p1[0],p1[1]);o.stroke()}}}
 // rings, each a perspective ellipse; back half dimmer
 for(let i=0;i<RINGS;i++){const s=S0+((i/RINGS+travel)%1)*SPAN,L=lit(s);if(L<=0)continue;const hue=HUES[i%HUES.length];
  for(const back of[1,0]){o.beginPath();let first=true;
   for(let k=0;k<=40;k++){const th=k/40*TAU+tw,w=at(s,th),f=facing(w,th);if((f<0)!==!!back){first=true;continue}const q=P(w);if(!q){first=true;continue}first?o.moveTo(q[0],q[1]):o.lineTo(q[0],q[1]);first=false}
   const sc=F/at(s,0,0)[2];o.globalAlpha=L*(back?.3:1)*.3;o.strokeStyle=`hsl(${hue},100%,55%)`;o.lineWidth=sc*.07;o.stroke();
   o.globalAlpha=L*(back?.35:1);o.strokeStyle=`hsl(${hue},100%,74%)`;o.lineWidth=Math.max(1,sc*.018);o.stroke()}}
 // glyph rain flowing along the surface toward the viewer
 for(const l of lanes){l.h=(l.h+.004*l.v*boost)%1;const th=l.a+tw;
  for(let k=0;k<PER;k++){const u=(k/PER+travel*1.4)%1,s=S0+u*SPAN,L=lit(s);if(L<=0)continue;
   const w=at(s,th),q=P(w);if(!q)continue;const f=facing(w,th),trail=(l.h-u+1)%1,head=trail<.03,b=(head?1:Math.max(.08,1-trail*2.4))*L*(f>0?1:.22);if(b<.02)continue;
   const sz=q[2]*.2;o.globalAlpha=b;o.drawImage(atlas,l.g[k]*C,head?C:0,C,C,q[0]-sz/2,q[1]-sz/2,sz,sz)}}
 o.globalAlpha=1;o.globalCompositeOperation='source-over'}

let t0=performance.now(),last=0,breakAt=HOLD,raf=0;
function frame(){
 const t=(performance.now()-t0)/1000,dt=Math.min(.05,t-last);last=t;
 const e=t-breakAt;tunnel(t,dt,1+(e>0?Math.min(e,1)*6:0));
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
 if(e<=0){ctx.drawImage(off,0,0);raf=requestAnimationFrame(frame);return}
 ctx.setTransform(DPR,0,0,DPR,0,0);let alive=0;
 for(const T of tiles){const q=clamp((e-.12-T.delay)/.62);if(q>=1)continue;alive++;
  const k=inCubic(q),th=k*Math.PI/2,c=Math.cos(th),pop=1+Math.sin(Math.min(q*3,1)*Math.PI)*.07,sc=(1-k*.35)*pop;
  ctx.save();ctx.translate(T.x+T.w/2+T.dx*k*.25,T.y+T.h/2+T.dy*k*.25);ctx.rotate(T.spin*k);ctx.scale(T.axis?c*sc:sc,T.axis?sc:c*sc);
  ctx.drawImage(off,T.x*DPR,T.y*DPR,T.w*DPR,T.h*DPR,-T.w/2-.5,-T.h/2-.5,T.w+1,T.h+1);
  const edge=Math.min(1,e/.12)*(1-q);                                            // neon seams crack open, then light the turning tile
  if(edge>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=edge*(.35+Math.sin(th)*.65);ctx.strokeStyle=`hsl(${T.hue},100%,70%)`;ctx.lineWidth=1.5;ctx.strokeRect(-T.w/2,-T.h/2,T.w,T.h);
   ctx.globalAlpha=Math.sin(th)*.45;ctx.fillStyle=`hsl(${T.hue},100%,60%)`;ctx.fillRect(-T.w/2,-T.h/2,T.w,T.h);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
  ctx.restore()}
 if(!alive)return done();
 raf=requestAnimationFrame(frame)}

function skip(){const t=(performance.now()-t0)/1000;if(t<breakAt)breakAt=Math.max(t,.3)}
function done(){cancelAnimationFrame(raf);removeEventListener('resize',resize);removeEventListener('keydown',skip);cv.remove();root.style.overflow=prevOverflow;dispatchEvent(new Event('pctunnel:done'))}
cv.addEventListener('pointerdown',skip);addEventListener('keydown',skip);
frame();
})();
