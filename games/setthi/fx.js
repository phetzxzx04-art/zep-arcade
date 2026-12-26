// เอฟเฟคเต็มจอตอนมีเหตุการณ์ (canvas ชั้นเดียว วาดเฉพาะตอนมีเอฟเฟค)
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
// ชนิด: [สีหลัก, สีรอง, ข้อความ, ชั้นเอฟเฟค, ความยาว ms]
const K={
 buy:['#ffd34d','#3dffb0','ได้ที่ดิน!',['rays','ring','fireworks','confetti'],3200],
 upgrade:['#6ff2ff','#ffd34d','อัปเกรดเมือง!',['rays','pillars','sparks','ring'],3200],
 rent:['#ff3b3b','#ffb020','จ่ายค่าเช่า!',['vignette','ring','coins','bolts'],2800],
 bust:['#ff2a1a','#ff8a00','ล้มละลาย!!',['dark','meteors','cracks','fire','ring','shake'],4200],
 forfeit:['#ff2a1a','#ffb020','ธนาคารยึดที่ดิน!',['dark','chains','coins','shake'],3600],
 out:['#ff2a1a','#888888','ออกจากเกม',['dark','cracks','fire','shake'],3600],
 mort:['#9aa6b8','#54607a','ติดจำนอง',['dark','chains','ring'],2800],
 redeem:['#7dffb0','#ffffff','ไถ่ถอนสำเร็จ!',['rays','sparks','ring'],2600],
 jail:['#3d7bff','#ff3040','เข้าคุก!',['police','bars','shake'],3200],
 card:['#c95cff','#6ff2ff','การ์ดดวง',['magic','sparks'],2600],
 bad:['#ff4d6d','#7b2cff','ดวงตก!',['vignette','magic','bolts'],2800],
 shield:['#6ff2ff','#ffffff','ปัดเคราะห์ได้!',['shield','sparks','ring'],2800],
 salary:['#ffd34d','#fff3b0','รับเงินรอบใหม่!',['rays','fountain','confetti'],3000],
 steal:['#b05cff','#ff2a6d','โจรลงมือ!',['dark','slashes','coins'],2600],
 auction:['#ff9a1f','#ffe14d','เปิดประมูล!',['spots','confetti'],3000],
 right:['#2dff8f','#d8ffe8','ถูกต้อง!',['ring','sparks'],1600],
 wrong:['#ff3b3b','#7a0000','ผิด!',['vignette','cross','shake'],1600],
 win:['#ffd34d','#ff4da6','ชัยชนะ!',['rays','fireworks','confetti','fountain','ring','burst','bars2'],7000],
 pick:['#b05cff','#ffd34d','ล้วงกระเป๋า!',['slashes','coins','burst'],2600],
 boost:['#ff3b2f','#ffe14d','เร่งเครื่อง!!',['speed','burst','flag','shake'],2800]};
// เพิ่มชั้นพิเศษให้แต่ละเหตุการณ์ และเลือกลายพื้นหลัง WebGL (0 แสงดาว 1 คลื่นพลัง 2 เพลิง 3 สายฟ้า 4 วังวน 5 วาร์ป 6 หมอกเย็น)
const MODE={buy:0,salary:0,win:0,redeem:0,upgrade:1,shield:1,right:1,bust:2,out:2,forfeit:2,rent:3,bad:3,wrong:3,steal:3,pick:3,card:4,auction:4,boost:5,mort:6,jail:6};
for(const [k,v] of Object.entries({buy:['burst','bars2'],upgrade:['burst','bars2'],rent:['burst'],bust:['burst','bars2'],jail:['bars2'],mort:['burst'],card:['burst'],salary:['burst'],redeem:['burst'],steal:['burst'],bad:['burst'],auction:['burst','bars2'],shield:['burst']}))K[k][3].push(...v);
let cv,x,raf,live=[],timers=[],W,H,M;
const R=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2,sprites={};
function glow(c){if(sprites[c])return sprites[c];const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
 r.addColorStop(0,'#fff');r.addColorStop(.25,c);r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(0,0,64,64);return sprites[c]=s}
const dot=(c,a,b,s)=>x.drawImage(glow(c),a-s,b-s,s*2,s*2);
const line=(pts,c,w)=>{x.strokeStyle=c;x.lineWidth=w;x.lineJoin='round';x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));x.stroke()};
const zig=(a,b,c,d,n,j)=>[...Array(n+1)].map((_,i)=>[a+(c-a)*i/n+(i&&i<n?R(-j,j):0),b+(d-b)*i/n+(i&&i<n?R(-j,j)/2:0)]);
const list=(n,f)=>[...Array(n)].map((_,i)=>f(i));
// แต่ละชั้น: สร้างข้อมูลครั้งเดียว แล้วคืนฟังก์ชันวาดตามเวลา t (วินาที)
const L={
 dark:()=>t=>{x.fillStyle=`rgba(0,0,0,${Math.min(.6,t*3)})`;x.fillRect(0,0,W,H)},
 vignette:(a)=>t=>{const g=x.createRadialGradient(W/2,H/2,M*.2,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,a+'00');g.addColorStop(1,a+'cc');x.globalAlpha=.7+.3*Math.sin(t*9);x.fillStyle=g;x.fillRect(0,0,W,H)},
 rays:(a,b)=>t=>{x.globalCompositeOperation='lighter';x.translate(W/2,H/2);x.rotate(t*.5);const d=Math.hypot(W,H),g=x.createRadialGradient(0,0,0,0,0,d/2);g.addColorStop(0,a+'99');g.addColorStop(1,a+'00');x.fillStyle=g;
  for(let i=0;i<18;i++){x.rotate(TAU/18);x.beginPath();x.moveTo(0,0);x.lineTo(d,-d*.05);x.lineTo(d,d*.05);x.fill()}},
 ring:(a,b)=>t=>{x.globalCompositeOperation='lighter';[0,.18,.36].forEach((o,i)=>{const k=(t-o)/1.1;if(k<0||k>1)return;x.globalAlpha=1-k;x.strokeStyle=i%2?b:a;x.lineWidth=30*(1-k)+2;x.beginPath();x.arc(W/2,H/2,k*Math.max(W,H)*.7,0,TAU);x.stroke()});const f=1-t*2.5;if(f>0){x.globalAlpha=f*.6;dot(a,W/2,H/2,M*.8)}},
 fireworks:(a,b)=>{const cols=[a,b,'#ff4da6','#6ff2ff'],bs=list(14,i=>({x:R(.08,.92),y:R(.08,.6),at:i*.2+R(0,.15),c:cols[i%4],p:list(46,j=>[j/46*TAU+R(-.05,.05),R(.45,1)])}));
  return t=>{x.globalCompositeOperation='lighter';for(const f of bs){const k=t%3.2-f.at;if(k<0||k>1.2)continue;const d=(1-Math.pow(1-k/1.2,3))*M*.26;x.globalAlpha=1-k/1.2;
   for(const [an,s] of f.p){const px=f.x*W+Math.cos(an)*d*s,py=f.y*H+Math.sin(an)*d*s+k*k*60;dot(f.c,px,py,7);dot(f.c,px-Math.cos(an)*14,py-Math.sin(an)*14,4)}}}},
 confetti:(a,b)=>{const cols=[a,b,'#ff4da6','#6ff2ff','#fff'],p=list(150,i=>[R(0,1),R(-1.2,0),R(.25,.6),R(0,TAU),cols[i%5]]);
  return t=>{for(const [u,v,s,ph,c] of p){const py=(v+t*s)*H;if(py<-10||py>H)continue;x.save();x.translate(u*W+Math.sin(t*3+ph)*30,py);x.rotate(ph+t*5);x.fillStyle=c;x.fillRect(-6,-3*Math.cos(t*8+ph),12,6*Math.cos(t*8+ph));x.restore()}}},
 coins:()=>{const p=list(70,()=>[R(0,1),R(-1,0),R(.5,1.1),R(0,TAU),R(10,22)]);
  return t=>{for(const [u,v,s,ph,r] of p){const py=(v+t*s)*H;if(py<-30||py>H+30)continue;const w=Math.abs(Math.cos(t*7+ph))*r+2;x.fillStyle='#8a5a08';x.beginPath();x.ellipse(u*W,py+3,w,r,0,0,TAU);x.fill();x.fillStyle='#ffd34d';x.beginPath();x.ellipse(u*W,py,w,r,0,0,TAU);x.fill();x.strokeStyle='#a86f08';x.lineWidth=2;x.stroke()}}},
 fountain:()=>{const p=list(130,i=>[i%2,R(.15,.75),R(.9,1.45),R(0,1.6),R(6,13)]);
  return t=>{x.globalCompositeOperation='lighter';for(const [side,vx,vy,at,r] of p){const k=(t-at)%2.2;if(t<at||k<0)continue;const px=side?W-k*vx*W*.45:k*vx*W*.45,py=H-k*vy*H*1.1+k*k*H*.65;dot('#ffc21f',px,py,r)}}},
 pillars:(a,b)=>{const p=list(9,i=>[(i+.5)/9,R(.45,.95),R(0,.5)]);
  return t=>{x.globalCompositeOperation='lighter';for(const [u,h,at] of p){const k=Math.min(1,Math.max(0,(t-at)*2)),hh=h*H*(1-Math.pow(1-k,3)),g=x.createLinearGradient(0,H,0,H-hh);g.addColorStop(0,a+'dd');g.addColorStop(1,a+'00');x.fillStyle=g;x.fillRect(u*W-W/36,H-hh,W/18,hh);x.fillStyle=b;x.globalAlpha=.8;x.fillRect(u*W-3,H-hh,6,hh);x.globalAlpha=1}}},
 sparks:(a,b)=>{const p=list(120,i=>[R(0,1),R(0,1),R(.15,.5),R(0,TAU),R(3,10),i%2?a:b]);
  return t=>{x.globalCompositeOperation='lighter';for(const [u,v,s,ph,r,c] of p){const k=((v-t*s)%1+1)%1;x.globalAlpha=.5+.5*Math.sin(t*6+ph);dot(c,u*W+Math.sin(t*2+ph)*25,k*H,r)}}},
 bolts:(a)=>{let last=-1,sh=[];return t=>{const n=t*8|0;if(n!==last){last=n;sh=list(3,i=>{const u=i===2?R(0,W):i?W-R(0,W*.18):R(0,W*.18);return zig(u,0,u+R(-90,90),H*R(.6,1),14,34)})}
  x.globalCompositeOperation='lighter';x.globalAlpha=t<1.6?(n%3?.9:.35):0;for(const s of sh){line(s,a+'66',16);line(s,a,6);line(s,'#fff',2)}}},
 meteors:(a,b)=>{const p=list(16,i=>[R(.1,1.3),i*.16+R(0,.2),R(14,30)]);
  return t=>{x.globalCompositeOperation='lighter';for(const [u,at,r] of p){const k=(t-at)/.8;if(k<0||k>1.35)continue;const ex=(u-.3)*W,ey=H*.92,px=u*W+(ex-u*W)*k,py=-60+(ey+60)*k;
   if(k<=1){for(let j=0;j<14;j++){x.globalAlpha=1-j/14;dot(j<4?b:a,px+j*(u*W-ex)*.012,py-j*(ey+60)*.012,r*(1-j/18))}}else{x.globalAlpha=(1.35-k)/.35;dot(b,ex,ey,r*3+(k-1)*500)}}}},
 cracks:()=>{const p=list(13,i=>{const an=i/13*TAU+R(-.2,.2),d=Math.max(W,H)*R(.4,.75);return zig(W/2,H/2,W/2+Math.cos(an)*d,H/2+Math.sin(an)*d,9,38)});
  return t=>{const n=Math.min(10,2+t*28|0);for(const s of p){line(s.slice(0,n),'#000',9);line(s.slice(0,n),'#ffd9d0',2.5)}for(const rr of [.12,.26])line([...p,p[0]].map(s=>s[Math.min(n-1,rr*30|0)]),'#ffd9d0aa',2)}},
 fire:(a,b)=>{const p=list(170,()=>[R(0,1),R(0,1),R(.5,1.3),R(18,55)]);
  return t=>{x.globalCompositeOperation='lighter';for(const [u,o,s,r] of p){const k=(o+t*s)%1;x.globalAlpha=(1-k)*.8*Math.min(1,t*2);dot(k<.3?b:a,u*W+Math.sin(t*5+o*9)*20,H+20-k*H*.45,r*(1-k*.7))}}},
 chains:()=>{const chain=(a,b,c,d)=>{const n=Math.hypot(c-a,d-b)/30|0,an=Math.atan2(d-b,c-a);for(let i=0;i<=n;i++){x.save();x.translate(a+(c-a)*i/n,b+(d-b)*i/n);x.rotate(an);x.beginPath();x.ellipse(0,0,23,i%2?5:13,0,0,TAU);x.strokeStyle='#1b2030';x.lineWidth=11;x.stroke();x.strokeStyle='#c3ccda';x.lineWidth=5;x.stroke();x.restore()}};
  return t=>{const k=1-Math.pow(1-Math.min(1,t*2.2),3);chain(-40,-20,-40+(W+80)*k,-20+(H+40)*k);chain(W+40,-20,W+40-(W+80)*k,-20+(H+40)*k);
   if(k===1){const u=W/2,v=H/2,s=Math.min(1,(t-.45)*5)*M*.1;if(s>0){x.strokeStyle='#e8edf5';x.lineWidth=s*.22;x.beginPath();x.arc(u,v-s*.3,s*.55,Math.PI,TAU);x.stroke();x.fillStyle='#d9a832';x.fillRect(u-s,v-s*.3,s*2,s*1.5);x.fillStyle='#360000';x.beginPath();x.arc(u,v+s*.3,s*.22,0,TAU);x.fill();x.fillRect(u-s*.08,v+s*.3,s*.16,s*.5)}}}},
 police:(a,b)=>t=>{x.globalCompositeOperation='lighter';[[0,a],[W,b]].forEach(([u,c],i)=>{const g=x.createRadialGradient(u,0,0,u,0,Math.max(W,H)*.8);g.addColorStop(0,c+'ee');g.addColorStop(1,c+'00');x.globalAlpha=.25+.75*Math.pow(Math.sin(t*5+i*Math.PI/2),2);x.fillStyle=g;x.fillRect(0,0,W,H)})},
 bars:()=>t=>{const k=Math.min(1,t*3.5),d=-H*(1-k*k),step=Math.max(70,W/12);for(let u=step/2;u<W;u+=step){const g=x.createLinearGradient(u-9,0,u+9,0);g.addColorStop(0,'#111');g.addColorStop(.4,'#aab');g.addColorStop(1,'#222');x.fillStyle=g;x.globalAlpha=.85;x.fillRect(u-9,d,18,H)}x.fillStyle='#333';x.fillRect(0,d+H*.12,W,16);x.fillRect(0,d+H*.85,W,16)},
 magic:(a,b)=>t=>{x.globalCompositeOperation='lighter';x.translate(W/2,H/2);const s=M*.42*Math.min(1,.3+t*2);
  [[1,6,.8],[.78,3,-1.3],[.55,4,2]].forEach(([k,n,v],i)=>{x.save();x.rotate(t*v);x.strokeStyle=i%2?b:a;x.lineWidth=4;x.beginPath();x.arc(0,0,s*k,0,TAU);x.stroke();x.beginPath();for(let j=0;j<=n*2;j++){const an=j*TAU/n;x[j?'lineTo':'moveTo'](Math.cos(an)*s*k,Math.sin(an)*s*k)}x.stroke();for(let j=0;j<n*4;j++){const an=j*TAU/n/4;dot(i%2?a:b,Math.cos(an)*s*k,Math.sin(an)*s*k,8)}x.restore()})},
 shield:(a,b)=>t=>{x.globalCompositeOperation='lighter';x.translate(W/2,H/2);const s=M*.4*Math.min(1,t*3)*(1+.03*Math.sin(t*10)),g=x.createRadialGradient(0,0,s*.4,0,0,s);g.addColorStop(0,a+'00');g.addColorStop(1,a+'aa');x.fillStyle=g;x.strokeStyle=b;x.lineWidth=6;x.beginPath();for(let i=0;i<6;i++){const an=i*TAU/6-TAU/4;x[i?'lineTo':'moveTo'](Math.cos(an)*s,Math.sin(an)*s)}x.closePath();x.fill();x.stroke()},
 slashes:(a,b)=>{const p=list(6,i=>[R(.1,.9),R(.15,.85),(i%2?1:-1)*R(.35,.8),i*.17]);
  return t=>{x.globalCompositeOperation='lighter';for(const [u,v,an,at] of p){const k=(t-at)*5;if(k<0)continue;const l=M*.6,cx=u*W,cy=v*H,dx=Math.cos(an)*l,dy=Math.sin(an)*l,e=Math.min(1,k)*2-1;x.globalAlpha=Math.max(0,1-(t-at)/1.1);
   for(const [c,w] of [[a+'77',22],[b,8],['#fff',3]])line([[cx-dx,cy-dy],[cx+dx*e,cy+dy*e]],c,w)}}},
 spots:(a,b)=>t=>{x.globalCompositeOperation='lighter';[.08,.36,.64,.92].forEach((u,i)=>{const e=W*(.5+.45*Math.sin(t*2+i*1.7)),g=x.createLinearGradient(u*W,0,e,H);g.addColorStop(0,(i%2?a:b)+'cc');g.addColorStop(1,(i%2?a:b)+'11');x.fillStyle=g;x.beginPath();x.moveTo(u*W-8,0);x.lineTo(u*W+8,0);x.lineTo(e+W*.09,H);x.lineTo(e-W*.09,H);x.fill()})},
 cross:(a)=>t=>{const s=M*.16*(1+Math.max(0,.3-t)*5);x.lineCap='round';for(const [c,w] of [['#200',44],[a,30]])for(const d of [1,-1])line([[W/2-s,H/2-s*d],[W/2+s,H/2+s*d]],c,w)},
 shake:()=>null,
 burst:(a,b)=>{const p=list(150,i=>[R(0,TAU),R(.25,1.15),R(2,6),i%3?a:b]);
  return t=>{if(t>1.6)return;x.globalCompositeOperation='lighter';x.lineCap='round';const at=k=>(1-Math.exp(-k*3))*M*.75;
   for(const [an,v,w,c] of p){const d=at(t)*v,d0=at(Math.max(0,t-.09))*v,g=t*t*150*v;x.globalAlpha=Math.max(0,1-t/1.6);line([[W/2+Math.cos(an)*d0,H/2+Math.sin(an)*d0+g*.85],[W/2+Math.cos(an)*d,H/2+Math.sin(an)*d+g]],c,w);dot(c,W/2+Math.cos(an)*d,H/2+Math.sin(an)*d+g,w*2.4)}}},
 speed:(a,b)=>{const p=list(110,i=>[R(0,TAU),R(0,1),R(1.2,2.6),i%3?'#ffffff':i%2?a:b]);
  return t=>{x.globalCompositeOperation='lighter';const D=Math.hypot(W,H)/2;for(const [an,o,v,c] of p){const k=(o+t*v)%1,r0=D*(.18+k*k),r1=r0+D*.25*k,cx=Math.cos(an),cy=Math.sin(an);x.globalAlpha=k;line([[W/2+cx*r0,H/2+cy*r0],[W/2+cx*r1,H/2+cy*r1]],c,1+k*5)}}},
 flag:()=>t=>{const s=Math.max(26,H*.045),n=Math.ceil(W/s)+2;for(const [y,dir] of [[H-s*2.4,1],[H*.2,-1]]){const off=((t*420*dir)%(s*2)+s*2)%(s*2);for(let i=-2;i<n;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)&1?'#111':'#fff';x.globalAlpha=.85;x.fillRect(i*s+off,y+j*s+Math.sin(t*8+i*.4)*6,s+1,s)}}},
 bars2:()=>(t,d)=>{const k=Math.min(1,t*5,(d-t)*3),h=H*.045*Math.max(0,k);x.fillStyle='#000';x.fillRect(0,0,W,h);x.fillRect(0,H-h,W,h)}};
function banner(text,sub,a,t,dur,y){const k=Math.min(1,t*4),s=1+Math.pow(1-k,3)*2.5,size=Math.min(W*.11,H*.09,100);x.translate(W/2,H*y);x.scale(s,s);x.globalAlpha=k*Math.min(1,(dur-t)*3);
 x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.font=`600 ${size}px Mitr,sans-serif`;
 const off=Math.max(0,.6-t)*40+Math.max(0,Math.sin(t*23))*2;x.save();x.globalCompositeOperation='lighter';x.fillStyle='#ff0044';x.fillText(text,-off,0);x.fillStyle='#00d5ff';x.fillText(text,off,0);x.restore();x.strokeStyle='#180000';x.lineWidth=size*.2;x.strokeText(text,0,0);x.strokeStyle=a;x.lineWidth=size*.07;x.strokeText(text,0,0);x.fillStyle='#fff8e0';x.fillText(text,0,0);
 if(sub){x.font=`600 ${size*.34}px Mitr,sans-serif`;x.lineWidth=size*.09;x.strokeStyle='#180000';x.strokeText(sub,0,size*.82);x.fillStyle='#ffe9a8';x.fillText(sub,0,size*.82)}}
function frame(now){x.clearRect(0,0,W,H);live=live.filter(f=>now-f.t0<f.dur);
 for(const f of live){const t=(now-f.t0)/1000,d=f.dur/1000,fade=Math.min(1,t*8,(d-t)*2.5);
  for(const draw of f.layers){x.save();draw(t,d);x.restore()}
  // จางออกช่วงท้าย
  if(fade<1&&live.length===1){x.save();x.globalCompositeOperation='destination-in';x.fillStyle=`rgba(0,0,0,${Math.max(0,fade)})`;x.fillRect(0,0,W,H);x.restore()}}
 bloom();
 const f=live[live.length-1];glDraw(f,now);if(f){x.save();banner(f.text,f.sub,f.a,(now-f.t0)/1000,f.dur/1000,.1);x.restore()}
 raf=live.length?requestAnimationFrame(frame):0}
function size(){W=cv.width=innerWidth;H=cv.height=innerHeight;M=Math.min(W,H);if(gcv){gcv.width=W>>1;gcv.height=H>>1}}
// บลูม: ย่อภาพแล้วซ้อนกลับแบบบวกแสง
let small;
function bloom(){if(!live.length||quality()!=='max')return;small||=document.createElement('canvas');const w=W/8|0,h=H/8|0;if(small.width!==w||small.height!==h){small.width=w;small.height=h}
 const s=small.getContext('2d');s.clearRect(0,0,w,h);s.drawImage(cv,0,0,w,h);x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.38;x.drawImage(small,0,0,W,H);x.restore()}
// พื้นหลังเชเดอร์ WebGL (ถ้าเครื่องไม่รองรับจะข้ามไป)
let gcv,gl,U={};
const FS=`precision mediump float;uniform vec2 res;uniform float t,fade,mode;uniform vec3 A,B;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+7.1;a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/res,p=(gl_FragCoord.xy-.5*res)/res.y;float r=length(p),a=atan(p.y,p.x),i=0.,m=0.;vec3 c=A;
 if(mode<.5){float ray=pow(n(vec2(a*9.+t*.8,t*.3)),3.)+pow(n(vec2(a*21.-t*1.3,2.)),4.);i=ray*smoothstep(.05,.5,r)*1.5+.25/(1.+r*r*9.);m=n(vec2(a*4.,r*3.-t*2.));i+=step(.985,h(floor(p*60.+t)))*.8;}
 else if(mode<1.5){float w=sin(r*38.-t*14.);i=pow(max(w,0.),6.)*exp(-r*1.6)+exp(-abs(r-fract(t*.8)*1.2)*22.);vec2 g=abs(fract(p*9.)-.5);i+=smoothstep(.47,.5,max(g.x,g.y))*exp(-abs(r-fract(t*.8)*1.2)*5.);m=.5+.5*sin(r*8.-t*3.);}
 else if(mode<2.5){float f=fbm(vec2(p.x*4.,uv.y*3.-t*2.2)+fbm(p*3.+t));i=smoothstep(.25,1.,f*1.7-uv.y*1.05)*1.5+smoothstep(.45,.9,r)*f*.7;m=smoothstep(.4,.75,f);}
 else if(mode<3.5){float f=fbm(p*3.5+vec2(t*.7,-t));float e=abs(fbm(p*4.+f*2.5+floor(t*9.)*3.7)-.5);i=(.018/(e+.015))*smoothstep(.15,.75,r)+smoothstep(.4,1.,r)*.35;m=f;}
 else if(mode<4.5){float s=a*3.+log(r+.02)*7.-t*5.;float f=fbm(vec2(s,r*6.-t));i=pow(.5+.5*sin(s+f*4.),3.)*smoothstep(1.1,.15,r)+.06/(r+.08);m=f;}
 else if(mode<5.5){float s=n(vec2(a*42.,floor(a*42.)*.13));float k=fract(.25/(r+.02)+t*2.5+s*4.);i=pow(k,7.)*smoothstep(.08,.6,r)*step(.45,s)*2.2+.05/(r+.06);m=s;}
 else{float f=fbm(p*2.5+vec2(t*.25,t*.1)+fbm(p*4.-t*.2));i=f*f*1.3*smoothstep(.1,.9,r)+(1.-uv.y)*f*.4;m=f;}
 c=mix(A,B,clamp(m,0.,1.))+pow(clamp(i,0.,1.),3.)*.6;float al=clamp(i,0.,.62)*fade;gl_FragColor=vec4(c*al,al);}`;
function glInit(){gcv=document.createElement('canvas');gcv.id='fxgl';document.body.append(gcv);gl=gcv.getContext('webgl');if(!gl)return;
 const pr=gl.createProgram();for(const [type,src] of [[gl.VERTEX_SHADER,'attribute vec2 q;void main(){gl_Position=vec4(q,0,1);}'],[gl.FRAGMENT_SHADER,FS]]){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(sh));gl=null;return}gl.attachShader(pr,sh)}
 gl.linkProgram(pr);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const q=gl.getAttribLocation(pr,'q');gl.enableVertexAttribArray(q);gl.vertexAttribPointer(q,2,gl.FLOAT,false,0,0);
 for(const k of ['res','t','fade','mode','A','B'])U[k]=gl.getUniformLocation(pr,k)}
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
function glDraw(f,now){if(!gl)return;gl.viewport(0,0,gcv.width,gcv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);if(!f||quality()!=='max')return;
 const t=(now-f.t0)/1000,d=f.dur/1000;gl.uniform2f(U.res,gcv.width,gcv.height);gl.uniform1f(U.t,t);gl.uniform1f(U.fade,Math.max(0,Math.min(1,t*6,(d-t)*1.6)));gl.uniform1f(U.mode,f.mode);gl.uniform3fv(U.A,rgb(f.a));gl.uniform3fv(U.B,rgb(f.b));gl.drawArrays(gl.TRIANGLES,0,3)}
// ระดับเอฟเฟค: max = จัดเต็ม, lite = เฉพาะป้ายข้อความ
function quality(){try{const q=localStorage.fxq;if(q)return q}catch{}return reduce.matches?'lite':'max'}
const qb=document.createElement('button');qb.id='fxq';const qText=()=>qb.textContent='เอฟเฟค: '+(quality()==='max'?'จัดเต็ม':'เบา');qText();
qb.onclick=()=>{const q=quality()==='max'?'lite':'max';try{localStorage.fxq=q}catch{}if(q==='lite')clearBoom();qText()};document.body.append(qb);
// ฝุ่นแสงตามตัวละครตอนเดิน และวงแหวนตอนลงพื้น
export function trail(T,t,dur,k){if(quality()!=='max')return;const color=`hsl(${k*51},85%,60%)`,put=(cls,px,py)=>{const e=document.createElement('i');e.className=cls;e.style.cssText=`left:${px}px;top:${py}px;--p:${color}`;document.body.append(e);return e};
 for(let j=1;j<5;j++)setTimeout(()=>{if(!t.el.isConnected)return;const r=t.el.getBoundingClientRect();const e=put('trail',r.left+r.width/2+R(-8,8),r.top+r.height*.7+R(-6,6));e.animate([{opacity:1,scale:1},{opacity:0,scale:.1,translate:`${R(-14,14)}px ${R(4,22)}px`}],{duration:520}).onfinish=()=>e.remove()},dur*j/5);
 setTimeout(()=>{if(!t.el.isConnected)return;const r=t.el.getBoundingClientRect(),e=put('step',r.left+r.width/2,r.bottom);e.animate([{width:'6px',height:'3px',translate:'-3px -1px',opacity:1},{width:'70px',height:'30px',translate:'-35px -15px',opacity:0}],{duration:380,fill:'forwards'}).onfinish=()=>e.remove()},dur)}
const SOUND={bust:[[90,.9],[60,1.1],[45,1.3]],out:[[110,.8],[55,1]],rent:[[300,.2],[180,.3]],jail:[[700,.25],[500,.25],[700,.25],[500,.25]],buy:[[523,.2],[784,.2],[1047,.4]],upgrade:[[392,.15],[523,.15],[659,.15],[1047,.5]],mort:[[200,.2],[140,.4]],right:[[880,.12],[1319,.25]],wrong:[[180,.2],[120,.35]],win:[[523,.2],[659,.2],[784,.2],[1047,.6],[1319,.8]]};
function play(k,sub,{tone,noise}){const [a,b,text,layers,dur]=K[k];
 if(!cv){cv=document.createElement('canvas');cv.id='boom';document.body.append(cv);x=cv.getContext('2d');glInit();addEventListener('resize',size)}size();
 (SOUND[k]||[]).forEach(([f,d],i)=>tone(f,d,i*.12,k==='bust'||k==='out'||k==='wrong'?'sawtooth':'triangle',.1));
 const still=quality()!=='max',names=still?[]:layers;
 if(!['right','wrong'].includes(k)){noise(.9,3500,50,.3);if(['bust','out','jail','boost'].includes(k))noise(1.6,500,30,.45,.12);if(k==='win')for(let i=1;i<9;i++)noise(.5,4000,200,.18,i*.55)}
 live.push({t0:performance.now(),dur,a,b,mode:MODE[k],text,sub,layers:names.map(n=>L[n](a,b)).filter(Boolean)});if(live.length>3)live.shift();
 if(names.includes('shake'))document.body.animate(list(14,i=>({translate:i<13?`${R(-16,16)*(1-i/14)}px ${R(-12,12)*(1-i/14)}px`:'0 0'})),{duration:700});
 if(!still&&!['right','wrong','shake'].includes(k))document.body.animate([{scale:1},{scale:1.045,offset:.18},{scale:1}],{duration:420,easing:'ease-out'});
 raf||=requestAnimationFrame(frame)}
export function boom(e,land,delay,sound){if(!K[e.k])return;timers.push(setTimeout(()=>play(e.k,[e.who,land?.n].filter(Boolean).join(' · '),sound),delay))}
export function clearBoom(){timers.forEach(clearTimeout);timers=[];live=[];if(x){x.clearRect(0,0,W,H);glDraw()}}
