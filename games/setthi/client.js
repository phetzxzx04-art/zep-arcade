import {DiscordSDK} from '@discord/embedded-app-sdk';
import {createVoice} from './voice.js';
import {boom,clearBoom,trail} from './fx.js';
import {av,PARTS,count} from './avatar.js';
const voice=createVoice(()=>ws);
import '@fontsource/mitr/400.css';import '@fontsource/mitr/600.css';
const $=document.getElementById('app'),esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
let key,S,ws,ac,look=[0,0,0,0,0,0,0,0,0],prev={pos:[]};
try{key=localStorage.key_;look=JSON.parse(localStorage.look)||look}catch{}
key||=Math.random().toString(36).slice(2)+Date.now();try{localStorage.key_=key}catch{}
// เสียงสังเคราะห์
function tone(f,d=.1,at=0,type='triangle',v=.12){if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
// เสียงระเบิด/ลมสังเคราะห์จากนอยส์
function noise(d=.6,from=2000,to=60,v=.25,at=0){if(!ac)return;const t=ac.currentTime+at,n=ac.sampleRate*d|0,buf=ac.createBuffer(1,n,ac.sampleRate),a=buf.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=buf;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(ac.destination);s.start(t)}
const sfx={tap:()=>{tone(420,.06);tone(190,.08,.01,'square',.05)},dice:()=>{for(let i=0;i<9;i++)tone(150+Math.random()*500,.04,i*.07,'square',.08)},coin:()=>{tone(988,.08);tone(1319,.25,.08)},intro:()=>[392,494,587,784,659,784,988].forEach((f,i)=>tone(f,.28,i*.2))};
const P2={race:'M5 22V3M5 4h15l-3 5 3 5H5M10 4v10M15 4v10M5 9h12',thief:'M7 8q0-5 5-5t5 5zM3 11q5-2 9 1 4-3 9-1 0 8-5 7l-4-3-4 3q-5 1-5-7zM6 14h3M15 14h3',bag:'M5 9h14l-1 11H6zM9 9V7a3 3 0 016 0v2',coin:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v10M9 9h5M9 15h5',compass:'M12 3a9 9 0 100 18 9 9 0 000-18zM16 8l-2 6-6 2 2-6z',scale:'M12 4v16M6 20h12M4 7h16M6 7l-3 7h6zM18 7l-3 7h6z',book:'M4 5h7l1 2 1-2h7v14h-7l-1 1-1-1H4zM12 7v13',orb:'M12 3a7 7 0 100 14 7 7 0 000-14zM7 21h10l-2-4H9z',deal:'M3 8l5-2 4 3 4-3 5 2v7l-4 3-5-4-5 2-4-2z',gem:'M7 4h10l4 5-9 11L3 9zM3 9h18M7 4l2 5 3 11 3-11 2-5M9 9l3-5 3 5',l11:'M1 20v-7h3v-2h2v2h4v-3h2v3h4v-2h2v2h5v7z',l12:'M2 20l8-13 2 2 2-2 8 13zM8 10l2 2 2-2 2 2 2-2',l13:'M12 2l1 3h2l-2 3 3 9h-2v3h-4v-3H8l3-9-2-3h2zM15 5l3-3',dice:'M4 4h16v16H4zM8 8h.1M16 16h.1M12 12h.1',house:'M3 11l9-7 9 7M6 10v10h12V10'};
Object.assign(P2,{l0:'M4 21v-7h3q0-7 5-9 5 2 5 9h3v7zM11 2h2v3h-2z',l1:'M3 21v-6l2-4 2 4v-3l2-5 1-4h4l1 4 2 5v3l2-4 2 4v6z',l2:'M2 21l7-12 4 6 3-4 6 10z',l3:'M3 21v-4h2v-3h3q0-6 4-8 4 2 4 8h3v3h2v4z',l4:'M5 21v-4h3l1-6h2l1-9 1 9h2l1 6h3v4z',l5:'M5 21V8l2-5 2 5v4h6V8l2-5 2 5v13h-5v-6H10v6z',l6:'M4 21q5-3 6-9l2-10 2 10q1 6 6 9z',l7:'M11 22l1-11q-4-2-8 1 2-6 8-4-2-4-6-5 6-1 7 4 3-5 8-2-5 0-6 4 6 0 7 5-4-3-8-2l1 10z',l8:'M3 21V11h4v10h1V4h5v17h1V8h7v13z',l9:'M12 3l10 10H2zM4 16h16l-3 5H7z',l10:'M2 21v-3h3l1-4-2 1 8-13 8 13-2-1 1 4h3v3z'});
const BAND=['#e8b923','#2f6fbf','#c2303a','#a32626','#2f8f5a','#2f4bab','#d98b2b','#7b47b5','#d5566b','#c4421a','#168a99','#b3121f','#d9668a','#27418c'];
const KC={race:'#d93a2b',thief:'#3f4f6b',bag:'#c2303a',coin:'#d99a16',compass:'#2f6fbf',scale:'#7b47b5',book:'#2f8f5a',orb:'#a0369a',deal:'#c4621a',gem:'#1595c4',dice:'#8e1414',house:'#2f8f5a'};
const ic=(k,c=KC[k]||BAND[k.slice(1)])=>`<span class="ib ${k}" style="--c:${c}"><svg class="ic" viewBox="0 0 24 24"><path d="${P2[k]}"/></svg></span>`;
const CN=['บรูไน|มัสยิดโดมทอง','กัมพูชา|นครวัด','ติมอร์-เลสเต|ภูเขาและทะเลสีคราม','อินโดนีเซีย|มหาเจดีย์บุโรพุทโธ','ลาว|พระธาตุหลวง','มาเลเซีย|ตึกแฝดเปโตรนาส','เมียนมา|เจดีย์ชเวดากอง','ฟิลิปปินส์|หาดทรายและต้นมะพร้าว','สิงคโปร์|เมืองตึกระฟ้าริมอ่าว','เวียดนาม|อ่าวฮาลอง','ไทย|พระปรางค์วัดอรุณ','จีน|กำแพงเมืองจีน','ญี่ปุ่น|ภูเขาฟูจิ','สหรัฐอเมริกา|เทพีเสรีภาพ'];
const SP={go:['house','#2f8f5a','รับเงินรอบใหม่','coin'],jail:['scale','#555','แวะเยี่ยมคุก','scale'],gojail:['scale','#555','ถูกส่งเข้าคุก','scale'],rest:['compass','#2f6fbf','พักผ่อนสบายใจ','compass'],card:['orb','#a0369a','','gem']};
// ฉากเมือง: ตึกและท้องฟ้าต่างกันทุกช่อง
function city(i,c){const r=n=>(i*37+n*53+i*n*11)%29;return `<svg class="city" viewBox="0 0 64 44" preserveAspectRatio="xMidYMax slice"><rect width="64" height="44" fill="${BAND[c]}"/><rect y="14" width="64" height="30" fill="#ffd9a0" opacity=".55"/><circle cx="${8+r(1)*1.7}" cy="9" r="5" fill="#fff6c9"/>${[0,1,2,3,4,5,6].map(k=>{const h=8+r(k)%19,x=k*9.5,y=40-h;return `<path d="M${x} 40V${y}${r(k+2)%3?'h8':'l4-5 4 5'}V40z" fill="#2a1a2e" opacity="${k%2?.75:.55}"/><path d="M${x+2} ${y+3}h1M${x+5} ${y+3}h1M${x+2} ${y+7}h1M${x+5} ${y+7}h1" stroke="#ffe27a"/>`}).join('')}<path d="${P2['l'+c]}" transform="translate(${i%2?30:6} 6) scale(1.5)" fill="#fff4d6" stroke="#360000" stroke-width=".7"/><path d="M0 39h64v5H0z" fill="${i%3?'#2f7d4f':'#2779a8'}"/></svg>`}
// เสี่ยงดวง: วงล้อการ์ดหมุนแล้วค่อยเฉลย พร้อมเสียงตามผลที่ออก
const SPIN=3900;let drawn;
const tune=(notes,gap=.1,type='triangle',d=.25,v=.12)=>notes.forEach((f,i)=>f&&tone(f,d,i*gap,type,v));
const LUCK={
 jackpot:['#e8b923','coin',[()=>{tune([523,659,784,1047,784,1047,1319,1568],.09);noise(.8,6000,1500,.12,.3)},()=>{tune([784,784,784,1047,0,880,1047,1568],.11,'square',.2,.07);tune([1976,2349,2637,2349,2637,3136],.07,'sine',.12,.08)}]],
 good:['#2f9f5a','gem',[()=>tune([988,1319],.09),()=>tune([659,880,1109],.1),()=>tune([523,784,1047],.08,'sine',.35),()=>tune([1175,880,1175,1760],.07,'square',.12,.06)]],
 bad:['#c2303a','dice',[()=>tune([392,370,349,262],.25,'sawtooth',.3,.08),()=>tune([220,165],.3,'square',.45,.08),()=>{tune([330,247,196],.16,'sawtooth',.3,.08);noise(.5,600,60,.3,.4)}]],
 bust:['#5a0000','scale',[()=>{noise(1.4,2500,30,.5);tune([196,185,175,110,55],.2,'sawtooth',.5,.12)}]],
 jail:['#3b4a78','scale',[()=>tune([700,500,700,500,700,500],.18,'square',.17,.07),()=>{tune([147,139,131],.3,'sawtooth',.4,.12);noise(.25,3000,200,.4,.9)}]],
 move:['#2f6fbf','compass',[()=>{noise(.7,200,5000,.2);tune([440,554,659,880,1109],.06,'sine',.15)},()=>tune([300,400,500,650,850,1100],.07,'square',.09,.07)]],
 shield:['#168a99','orb',[()=>{tune([1568,1976,2349,3136],.08,'sine',.6,.09);noise(.6,8000,3000,.08)}]]};
const luckOf=c=>c.shield?'shield':c.k==='bust'?'bust':c.k==='jail'?'jail':['fwd','back','go'].includes(c.k)?'move':c.v>=2000?'jackpot':c.v>0?'good':'bad';
function spinStop(){spin.t?.forEach(clearTimeout);spin.t=[];document.getElementById('spin')?.remove();document.body.classList.remove('drawing')}
function spin(c,list,delay){spinStop();document.body.classList.add('drawing');const later=(f,ms)=>spin.t.push(setTimeout(f,ms));
 later(()=>{const e=document.createElement('div');e.id='spin';e.innerHTML=`<h2>${esc(c.n)} กำลังเสี่ยงดวง…</h2><div class="reel"><i></i><b></b></div><p></p>`;document.body.append(e);
  const reel=e.querySelector('.reel'),name=reel.querySelector('b'),pic=reel.querySelector('i');let at=0,gap=70,k=0;const keys=Object.keys(P2).filter(x=>['coin','gem','orb','dice','compass','scale','house','deal'].includes(x));
  while(at<2300){const n=k++;later(()=>{name.textContent=list[Math.random()*list.length|0];pic.innerHTML=ic(keys[n%keys.length]);reel.style.setProperty('--h',n*47%360);reel.animate([{transform:'rotateX(-80deg) scale(.9)'},{transform:'none'}],{duration:Math.min(160,70+n*7)});tone(500+n*55,.05,0,'square',.06)},at);at+=gap;gap*=1.11}
  later(()=>{const [col,icon,songs]=LUCK[luckOf(c)];document.body.classList.remove('drawing');e.className='done '+luckOf(c);e.style.setProperty('--c',col);name.textContent=c.t;pic.innerHTML=ic(icon,col);
   e.querySelector('h2').textContent=c.n+' ได้การ์ด';e.querySelector('p').textContent=c.shield?'หมอดูปัดเคราะห์ได้!':'';songs[Math.random()*songs.length|0]();
   reel.animate([{transform:'scale(.6) rotate(-8deg)'},{transform:'scale(1.18) rotate(3deg)',offset:.6},{transform:'none'}],{duration:450})},at);
  later(()=>e.remove(),at+1400)},delay)}
function popup(x,i,title,lines,bad){document.querySelector('.fx')?.remove();const s=SP[x.type],o=title==='ได้โฉนดใหม่'&&S.own[i],b=o&&S.players[o.p],col=o?`hsl(${o.p*51},80%,55%)`:s?s[1]:BAND[x.c],e=document.createElement('div');
 e.className='fx '+(x.type==='gojail'||bad?'gojail':'');e.style.setProperty('--c',bad?'#e0262e':col);
 e.innerHTML=[...Array(20)].map((_,k)=>`<i style="left:${k*5}%;animation-delay:${Math.random()*.7}s">${ic(bad||k%2?'coin':'gem')}</i>`).join('')+`<div>${b?`<div class="buyer">${av(b.look)}<strong>${esc(b.name)}</strong><span>ซื้อ ${x.n} แล้ว!</span></div>`:''}${s?ic(s[0],col):city(i,x.c)}<h2>${x.n}</h2>${x.c>=0?`<small>${CN[x.c].split('|')[0]}</small>`:''}<p>${title}</p>${lines.map(l=>`<p class="amt ${l[1]<0?'neg':''}">${esc(l[0])} ${l[1]>0?'+':''}${l[1].toLocaleString()}</p>`).join('')}</div>`;
 document.body.append(e);setTimeout(()=>e.remove(),3500);(bad?[300,220,150]:[523,659,784,1047]).forEach((h,k)=>tone(h,.22,.4+k*.11,bad?'sawtooth':'triangle',.08))}
function effects(ms=0){const {B,players:P,own,log}=S;if(!prev.own)return;
 const lines=P.map((p,k)=>[p.name,p.money-prev.cash[k]]).filter(l=>l[1]);
 const lost=(S.ev||[]).some(e=>e.k==='bust'&&e.id>seen);
 let at,title,bad=lines.length&&lines.every(l=>l[1]<0);
 for(const s of new Set([...Object.keys(own),...Object.keys(prev.own)])){const a=prev.own[s],b=own[s],t=!a||b&&a.p!==b.p?'ได้โฉนดใหม่':b&&(b.lv||0)>(a.lv||0)?'อัปเกรดที่ดิน':!b?'เสียที่ดิน':b.m&&!a.m?'จำนองที่ดิน':a.m&&!b.m?'ไถ่ถอนที่ดิน':0;if(t){at=+s;title=t;break}}
 const k=S.seq!==prev.seq?P.findIndex((p,i)=>p.pos!==prev.pos[i]):-1;
 if(at===undefined){if(k>=0)at=P[k].pos;else if(lines.length)at=P[prev.turn].pos;else return}
 if(lost){title=log.find(l=>l.includes(' ล้มละลาย'))||title;bad=true}
 title||=log[0]||'';const x=B[at],h=esc(title);popup.t=setTimeout(()=>popup(x,at,h,lines,bad),ms)}
const die=(n,roll)=>`<i class="die ${roll?'roll':''}">${[...Array(9)].map((_,i)=>`<b class="${[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][n-1].includes(i)?'on':''}"></b>`).join('')}</i>`;
const btn=(t,l,v='',off)=>`<button data-t="${t}" data-v="${v}" ${off?'disabled':''}>${l}</button>`;
// พื้นหลังอ่าวอาเซียนยามเย็น
document.body.insertAdjacentHTML('beforeend',`<div id="bg"><s></s><svg viewBox="0 0 330 40" preserveAspectRatio="xMidYMax slice">${[...Array(11)].map((_,i)=>`<path transform="translate(${i*30} ${i%2?14:8}) scale(1.3)" d="${P2['l'+i]}"/>`).join('')}<path d="M0 37h330v3H0z"/></svg><u></u></div>`);
const gemOf=(x,o)=>o?.m?0:x.gem+(o?.lv||0);
const rebuy=(p,s)=>Math.round(S.B[s].price*(p.ch===0?.8:1)*.9);
// เล่นเอฟเฟคเฉพาะเหตุการณ์ใหม่ (ไม่เล่นซ้ำตอนเพิ่งเข้าห้อง)
let seen;
function events(ms){const ev=S.ev||[],top=ev.length?ev[ev.length-1].id:0;
 if(seen!==undefined)ev.filter(e=>e.id>seen).slice(-4).forEach((e,i)=>boom(e,S.B[e.s],ms+i*900,{tone,noise}));seen=top}
const logo=`<div class="logo"><img src="logo.png" alt="ZEP"><h1>เศรษฐี</h1></div>`;
function splash(){return new Promise(done=>{$.innerHTML=`<div class="splash">${logo}<div id="ld">${btn('boot',ic('dice')+' แตะเพื่อเปิดกระดาน')}</div></div>`;
 $.querySelector('button').onclick=()=>{ac=new AudioContext();sfx.intro();ld.innerHTML=`<div class="trip"><div class="walker walking">${av([4,0,0,1,1,4])}</div><div class="road">${BAND.map((col,i)=>`<i style="--b:${col};animation-delay:${i*.27}s"><svg viewBox="0 0 24 24"><path d="${P2['l'+i]}"/></svg></i>`).join('')}</div></div><p>กำลังออกเดินทางทั่วอาเซียน แจกโฉนดและธนบัตร</p>`;setTimeout(done,3200)}})}
async function main(){const inD=new URLSearchParams(location.search).has('frame_id');
 const ready=inD?fetch('config').then(r=>r.json()).then(c=>new DiscordSDK(c.id).ready()):0;
 await splash();await ready;
 $.innerHTML=`<form class="splash">${logo}<input id="n" placeholder="ชื่อของคุณ" required maxlength="20"><button>นั่งลงที่โต๊ะ</button></form>`;
 $.querySelector('form').onsubmit=e=>{e.preventDefault();sfx.tap();const b=e.target.querySelector('button');if(b.disabled)return;b.disabled=true;b.textContent='กำลังเข้าโต๊ะ…';connect(document.getElementById('n').value)}}
function connect(name){const sock=ws=new WebSocket(location.origin.replace('http','ws')+location.pathname);let why='';
 const note=m=>$.innerHTML=`<div class="splash">${logo}<p>${m}</p></div>`;
 // ต่อไม่ติดใน 10 วินาที ให้ตัดแล้วลองใหม่
 const slow=setTimeout(()=>{if(sock.readyState===0)sock.close()},10000);
 sock.onopen=()=>{sock.binaryType='arraybuffer';clearTimeout(slow);sock.send(JSON.stringify({t:'join',name,key,look}))};
 sock.onmessage=e=>{if(typeof e.data!=='string')return voice.hear(e.data);const d=JSON.parse(e.data);if(d.error){why=d.error;clearTok();scene('');return note(why+'<br>ระบบจะลองเข้าใหม่ให้อัตโนมัติ')}S=d;draw()};
 sock.onclose=e=>{clearTimeout(slow);if(ws!==sock)return;if(e.code===4000){clearTok();scene('');return note('เปิดเกมนี้ในแท็บอื่นแล้ว รีเฟรชหน้านี้ถ้าจะกลับมาเล่นที่แท็บนี้')}if(!why){clearTok();scene('');note('กำลังเชื่อมต่อเซิร์ฟเวอร์…')}setTimeout(()=>connect(name),why?5000:1500)}}
const xy=i=>i<10?[10,10-i]:i<19?[19-i,1]:i<28?[1,i-17]:[i-26,10];
// ตัวละครเดินบนเลเยอร์แยก ไม่ถูกล้างเมื่อวาดจอใหม่
const T=[],wait=ms=>new Promise(r=>setTimeout(r,ms)),cellsEl=()=>document.querySelectorAll('.board .c');
function spot(k,i){const c=cellsEl()[i];if(!c)return;const r=c.getBoundingClientRect(),same=T.map((t,j)=>t&&t.at===i?j:-1).filter(j=>j>=0),n=same.length,j=Math.max(0,same.indexOf(k)),w=r.width*.74;
 return {w,x:r.left+r.width/2-w/2+(n>1?(j/(n-1)-.5)*r.width*.7:0),y:r.bottom-w*1.16-2}}
const css=p=>`translate(${p.x}px,${p.y}px)`;
function arrange(){T.forEach((t,k)=>{if(!t||t.busy)return;const p=spot(k,t.at);if(p){t.el.style.width=p.w+'px';t.el.style.transform=css(p)}})}
async function hop(k,i,fly,t){if(T[k]!==t)return;const a=t.el.style.transform;t.at=i;const p=spot(k,i);if(!p)return;const b=css(p),m=new DOMMatrix(a),d=fly?800:260;
 t.el.style.transform=b;t.el.animate([{transform:a},{transform:css({x:(m.e+p.x)/2,y:Math.min(m.f,p.y)-p.w*(fly?2.5:.6)})},{transform:b}],{duration:d,easing:'ease-in-out'});
 t.el.firstChild.animate([{scale:'1.1 .85'},{scale:'.92 1.12'},{scale:'1 1'}],{duration:d});trail(T,t,d,k);await wait(d);tone(fly?700:240,.05,0,'triangle',.07)}
function walk(card){const {players:P,turn,dice,seq}=S;let total=0;walk.at=null;
 P.forEach((p,k)=>{let t=T[k];if(p.out){t?.el.remove();delete T[k];return}
  if(!t){const el=document.createElement('div');el.className='tok';el.innerHTML=`<div>${av(p.look)}</div><span>${esc(p.name)}</span>`;el.style.setProperty('--p',`hsl(${k*51},80%,55%)`);document.body.append(el);t=T[k]={el,at:p.pos,to:p.pos,q:Promise.resolve(),busy:0}}
  t.el.classList.toggle('turn',k===turn);const lucky=card&&card.by===k;if(t.to===p.pos&&!lucky)return;
  const path=[];let at=t.to;const go=n=>{while(n--){at=(at+1)%36;path.push([at])}};
  if(seq!==prev.seq&&prev.seq!==undefined){go(dice.length?dice.reduce((a,b)=>a+b):S.steps);}
  if(lucky){walk.at=path.length*265;path.push(['w',SPIN]);at=card.s;if(card.k==='fwd'&&!card.shield)go(card.v)}
  if(at!==p.pos)path.push([p.pos,1]);
  t.to=p.pos;total=Math.max(total,path.reduce((n,s)=>n+(s[0]==='w'?s[1]:s[1]?800:265),0));
  t.busy++;document.body.classList.add('moving');
  t.q=t.q.then(async()=>{t.el.classList.add('walking');for(const [i,f] of path)await(i==='w'?wait(f):hop(k,i,f,t));t.el.classList.remove('walking');t.busy--;if(!T.some(t=>t?.busy))document.body.classList.remove('moving');arrange()})});
 arrange();return total}
function clearTok(){T.forEach(t=>t?.el.remove());T.length=0;document.body.classList.remove('moving')}
// ฉากหลังตามเหตุการณ์ [สี1, สี2, ไอคอน, ป้าย]
const SC={go:['#8a6a08','#2b1d00','coin','รับเงินรอบใหม่'],jail:['#3b4048','#08090b','scale','ในคุก'],card:['#5b1a78','#14021f','orb','เปิดการ์ดดวง'],rest:['#e0784a','#123a5c','compass','พักผ่อน'],quiz:['#14508f','#04132b','book','ตอบคำถาม'],auction:['#b85a10','#2a0f00','deal','ประมูลที่ดิน'],rent:['#a50f16','#1c0002','coin','จ่ายค่าเช่า'],buy:['#177a4b','#02200f','house','ได้ที่ดินใหม่'],win:['#c99a12','#4a0505','gem','จบเกม']};
function scene(k,i){let e=document.getElementById('scene');if(!e){e=document.createElement('div');e.id='scene';document.body.append(e)}
 const id=k+(k==='land'?i:'');if(e.dataset.id===id)return;e.dataset.id=id;if(!k){e.innerHTML='';return}
 const x=S.B[i],s=k==='land'?[BAND[x.c],'#14060a','l'+x.c,CN[x.c].replace('|',' · ')]:SC[k],n=document.createElement('div');
 n.className='sc '+k;n.style.cssText=`--a:${s[0]};--z:${s[1]}`;
 n.innerHTML=(k==='land'?city(i,x.c):'')+[...Array(14)].map((_,j)=>`<i style="left:${j*7+2}%;animation-delay:-${j*1.7%9}s;font-size:${16+j*7%26}px">${ic(s[2])}</i>`).join('')+`<b>${s[3]}</b>`;
 e.append(n);setTimeout(()=>{while(e.children.length>1&&e.lastChild===n)e.firstChild.remove()},900)}
function mood(){const {phase,turn,players,B,log}=S;if(phase==='over')return scene('win');if(S.auc)return scene('auction');if(phase==='quiz')return scene('quiz');
 const i=players[turn].pos,t=B[i].type;if(phase==='roll'&&document.getElementById('scene')?.dataset.id)return;
 if(/จ่ายค่าเช่า/.test(log[0]))scene('rent');else if(/ ซื้อ |ประมูล .* ได้/.test(log[0]))scene('buy');else scene(t==='land'?'land':t==='gojail'?'jail':t,i)}
// ย่อขยายทั้งหน้าให้พอดีจอ ไม่ต้องเลื่อน
function fit(){const el=$.querySelector('.game,.lobby');if(!el)return;const W=innerWidth-12,H=innerHeight-12,z=()=>Math.min(W/el.offsetWidth,H/el.offsetHeight);
 document.body.classList.remove('tall');const a=z();document.body.classList.add('tall');if(z()<=a)document.body.classList.remove('tall');el.style.transform=`translate(-50%,-50%) scale(${z()})`;arrange()}
addEventListener('resize',fit);
const left=()=>`เหลือ ${Math.max(0,Math.ceil((S.deadline-Date.now())/60000))} นาที`;
setInterval(()=>{const q=document.getElementById('qs');if(q)q.textContent=Math.max(0,Math.ceil((draw.qEnd-Date.now())/1000))},250);
setInterval(()=>{const e=document.getElementById('left');if(e)e.textContent=left()},5000);
function draw(){const {B,CH,players:P,you,phase,own,turn}=S,me=P[you],mine=turn===you;if(!me)return;
 if(S.seq&&S.seq!==prev.seq&&prev.seq!==undefined&&S.dice.length)sfx.dice();else if(!(S.card&&S.card.id>drawn)&&prev.money!==undefined&&me.money!==prev.money)sfx.coin();
 const skills=`<div class="skills">${CH.map((c,k)=>`<div class="${me.ch===k?'mine':''}"><b>${c[0]}</b>${ic(c[1])}<small>${c[2]}</small></div>`).join('')}</div>`;
 if(phase==='lobby'){seen=0;drawn=0;spinStop();clearBoom();clearTok();clearTimeout(draw.m);clearTimeout(popup.t);document.querySelector('.fx')?.remove();scene('');
  if(!$.querySelector('.lobby:not(.over)'))$.innerHTML=`<div class="lobby">${skills}${logo}<section class="dress"><h2>แต่งตัวละคร</h2><div class="big"></div><button data-t="rand">สุ่มชุด</button><div class="tabs"></div><div class="opts"></div></section><section><h2 id="cnt"></h2><div class="seats"></div><div id="go"></div></section></div>`;
  const set=(q,h)=>{const e=$.querySelector(q);if(e._h!==h)e.innerHTML=e._h=h};
  const part=PARTS[draw.tab||0],mine_=me.look[part.k]||0;
  set('.big',av(me.look));
  set('.tabs',PARTS.map((q,j)=>`<button class="sw ${q===part?'on':''}" data-t="tab" data-v="${j}">${q.t}</button>`).join(''));
  set('.opts',[...Array(count(part))].map((_,i)=>{const l=[...me.look];l[part.k]=i;if(part.k===5||part.k===6)l[0]=0;return `<button class="opt ${i===mine_?'on':''}" data-t="look" data-k="${part.k}" data-v="${i}" aria-label="${part.t} ${i+1}" ${part.colors?`style="background:${part.colors[i]}"`:''}>${part.colors?'':part.names?part.names[i]:av(l)}</button>`}).join(''));
  set('#cnt',`ที่โต๊ะ ${P.length}/7`);set('.seats',P.map(p=>`<figure>${av(p.look)}<figcaption>${esc(p.name)}</figcaption></figure>`).join(''));
  const opt=(t,list,cur)=>you===0?list.map(([v,l])=>`<button class="sw ${v===cur?'on':''}" data-t="${t}" data-v="${v}">${l}</button>`).join(''):list.find(x=>x[0]===cur)[1];
  set('#go',`<p>ลูกเต๋า ${opt('ndice',[[1,'1 ลูก'],[2,'2 ลูก']],S.ndice)}</p><p>ความยาก ${opt('diff',[[1,'ง่าย'],[2,'ปานกลาง'],[3,'ยาก']],S.diff)}</p><p>เวลาเล่น ${you===0?[30,45,60,90,120].map(v=>`<button class="sw ${v===S.minutes?'on':''}" data-t="mins" data-v="${v}">${v}</button>`).join(''):S.minutes} นาที</p>`+(you===0?btn('start','สุ่มตัวละครและเริ่มเกม','',P.length<2):'<p>รอหัวโต๊ะเริ่มเกม</p>'));fit();prev={pos:[]};return}
 if(phase==='over'&&S.rank){spinStop();clearTok();clearTimeout(popup.t);document.querySelector('.fx')?.remove();scene('win');events(0);const n=v=>v.toLocaleString();
  $.innerHTML=`<div class="lobby over"><section class="score"><h2>สรุปอันดับ</h2><p>จบเกมเพราะ${S.why}</p><div class="podium">${[1,0,2].filter(i=>S.rank[i]).map(i=>{const p=S.rank[i];return `<div class="p${i}">${av(p.look)}<b>${esc(p.name)}</b><span>${i+1}</span></div>`}).join('')}</div><table><tr>${['อันดับ','ผู้เล่น','อาชีพ','เพชร','เงิน','โฉนด','อัปเกรด','มูลค่าที่ดิน','ค่าเช่าที่เก็บได้','ตอบถูก/ผิด'].map(t=>`<th>${t}</th>`).join('')}</tr>${S.rank.map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p.name)}${p.out?' (ล้มละลาย)':''}</td><td>${CH[p.ch][0]}</td><td>${p.gems}</td><td>${n(p.money)}</td><td>${p.deeds}</td><td>${p.ups}</td><td>${n(p.value)}</td><td>${n(p.rent)}</td><td>${p.ok}/${p.no}</td></tr>`).join('')}</table>${btn('again','เล่นใหม่')}</section></div>`;fit();prev={pos:[]};return}
 const cells=B.map((x,i)=>{const o=own[i],[r,c]=xy(i);return `<div ${o&&o.p!==you?`data-t="pick" data-v="${i}"`:''} class="c ${x.type} ${o?'sold':''} ${o?.m?'mort':''}" style="grid-area:${r}/${c};--b:${BAND[x.c]||'#360000'};${o?`--o:hsl(${o.p*51},75%,45%)`:''}">${o?`<u></u><mark>${'★'.repeat(o.lv||0)}${esc(P[o.p].name)}</mark>`:''}<b>${x.n}</b>${x.price?city(i,x.c):''}${x.price?`<small>${o?.m?'จำนอง':x.price} ${ic('gem')}${gemOf(x,o)}</small>`:ic(SP[x.type][0])}</div>`}).join('');
 let a;const p=P[turn];
 if(S.quiz)draw.qEnd=Date.now()+S.quiz.ms;
 const clock=S.quiz?`<div class="qt"><b id="qs">${Math.ceil(S.quiz.ms/1000)}</b> วินาที<s style="animation-delay:${S.quiz.ms-30000}ms"></s></div>`:'';
 if(phase==='over')a=`<h2>จบเกม</h2>${btn('again','เล่นใหม่')}`;
 else if(S.trade){const t=S.trade,s=own[t.s].p,x=B[t.s];if(draw.d?.s!==t.s||draw.d.base!==t.price)draw.d={s:t.s,price:t.price,base:t.price};
  a=`<b>${esc(P[t.buyer].name)} ขอซื้อ ${x.n} จาก ${esc(P[s].name)}</b><p>ราคาเสนอ ${t.price.toLocaleString()} บาท</p>`+(t.wait===you?btn('accept','ตกลง','',P[t.buyer].money<t.price)+btn('reject','ปฏิเสธ')+`<div>${btn('step','−500',-500)} <b>${draw.d.price.toLocaleString()}</b> ${btn('step','+500',500)} ${btn('counter','ต่อรองราคานี้','',draw.d.price===t.price)}</div>`:you===s||you===t.buyer?'<p>รออีกฝ่ายตอบ</p>'+btn('reject','ยกเลิก'):'<p>กำลังต่อรอง</p>')}
 else if(mine&&draw.d?.open&&['roll','end'].includes(phase)&&own[draw.d.s]){const d=draw.d;a=`<b>ขอซื้อ ${B[d.s].n} จาก ${esc(P[own[d.s].p].name)}</b><div>${btn('step','−500',-500)} <b>${d.price.toLocaleString()}</b> ${btn('step','+500',500)}</div>${btn('offerDeal','ส่งข้อเสนอ',d.s,me.money<d.price)}${btn('close','ยกเลิก')}`}
 else if(S.auc){const u=S.auc;a=`<b>ประมูล ${B[u.s].n}</b><p>${u.bid} บาท ${u.by!=null?esc(P[u.by].name):''}</p>`+(u.folded.includes(you)||u.by===you||me.out?'รอคนอื่น':btn('bid','เสนอ +500','',me.money<u.bid+500)+btn('fold','ถอนตัว'))}
 else if(!mine)a=`<p>ตาของ ${esc(p.name)}</p>`+clock+(p.on?'':btn('skip','ข้ามคนที่หลุด'));
 else if(phase==='roll')a=(me.jail===2?btn('roll',ic('dice')+' จ่ายค่าปรับออกจากคุก'):me.jail===1?btn('roll',ic('dice')+' พัก 1 ตา'):btn('roll',ic('dice')+' ทอยลูกเต๋า'))+'<p><small>แตะที่ดินของคนอื่นเพื่อต่อรองซื้อ</small></p>';
 else if(phase==='quiz')a=`${clock}<small>ระดับ${['','ง่าย','ปานกลาง','ยาก'][S.quiz.lv]}</small><br><b>${S.quiz.q}</b><div>${S.quiz.o.map((o,i)=>btn('answer',o,i)).join('')}</div>`;
 else if(phase==='offer'){const o=own[me.pos];a=(o?`<b>${B[me.pos].n} ของ ${esc(P[o.p].name)} ติดจำนอง</b><p>ซื้อต่อลด 10% เหลือ ${rebuy(me,me.pos).toLocaleString()} บาท</p>`:'')+btn('buy',o?'ตอบคำถามเพื่อซื้อต่อ':'ตอบคำถามเพื่อซื้อ')+btn('end','ไม่ซื้อ จบตา')}
 else if(phase==='upgrade')a=`<b>${B[me.pos].n} เป็นของคุณ</b><div>${btn('upgrade','ตอบคำถามเพื่ออัปเกรด (จ่าย '+B[me.pos].price*.3+' / ผิดเสีย 2,000)','',me.money<B[me.pos].price*.3)}${btn('end','ไม่อัปเกรด จบตา')}</div>`;
 else if(phase==='choose')a=own[me.pos]?btn('take',`ซื้อต่อ ${rebuy(me,me.pos).toLocaleString()} บาท`,'',me.money<rebuy(me,me.pos))+btn('end','จบตา'):btn('take','ซื้อที่ดิน','',me.money<(me.ch===0?.8:1)*B[me.pos].price)+btn('auction','เปิดประมูล')+btn('end','จบตา');
 else a=btn('end','จบตา');
 if(mine&&me.ch===3&&!me.out&&!S.trade&&['roll','offer','upgrade','choose','end'].includes(phase)){const done=me.stolen||[],t=P.map((q,k)=>k).filter(k=>k!==you&&!P[k].out&&!done.includes(k));
  if(done.length<2&&t.length)a+=`<div><small>ขโมย 20% (เหลือ ${2-done.length} ครั้ง)</small><br>${t.map(k=>btn('steal',ic('thief')+' '+esc(P[k].name),k)).join('')}</div>`}
 const turnOpen=mine&&!me.out&&!S.trade&&['roll','offer','upgrade','choose','end'].includes(phase);
 if(turnOpen&&me.ch===0){const used=me.loanLap===(me.laps||0);
  a+=`<div>${me.debt?btn('repay','คืนเงินกู้ '+me.debt.toLocaleString(),'',me.money<me.debt):btn('borrow','กู้ธนาคาร 2,000','',used)}<br><small>${me.debt?'ต้องคืนก่อนผ่านจุดเริ่มต้น ไม่งั้นเสียที่ดิน 1 แปลง':used?'กู้รอบนี้แล้ว':'กู้ได้รอบละ 1 ครั้ง'}</small></div>`}
 if(turnOpen&&me.ch===2&&phase==='roll'&&!me.jail){const used=me.hopLap===(me.laps||0);
  a+=`<div><small>${used?'ใช้สกิลเลือกช่องรอบนี้แล้ว':'หรือเลือกช่องที่จะลงแทนการทอย (รอบละ 1 ครั้ง)'}</small>${used?'':'<br>'+[1,2,3].map(n=>btn('hop',n+' ช่อง · '+B[(me.pos+n)%36].n,n)).join('')}</div>`}
 if(mine&&me.ch===6&&!me.out&&!S.trade&&['roll','offer','upgrade','choose','end'].includes(phase)){const can=me.laps>=1&&me.boost!==me.laps&&!me.jail&&phase!=='roll';
  a+=`<div>${btn('boost',ic('race')+' ทอยเพิ่ม','',!can)}<br><small>${!me.laps?'ใช้ได้หลังวนครบ 1 รอบ':me.boost===me.laps?'ใช้สกิลรอบนี้แล้ว':me.jail?'ติดคุกอยู่':phase==='roll'?'กดได้หลังเดินแล้ว':'พร้อมใช้!'}</small></div>`}
 const deeds=Object.entries(own).filter(([,o])=>o.p===you).map(([s,o])=>{const x=B[s];return `<div class="deed ${o.m?'out':''}" style="--b:${BAND[x.c]}"><b>${x.n} ${'★'.repeat(o.lv||0)}</b>${city(+s,x.c)}<small>ราคา ${x.price} ${ic('gem')}${gemOf(x,o)}<br>${o.m?'ติดจำนอง · ':''}ค่าเช่า ${Math.round(x.price*.03*(1+(o.lv||0)))*10}</small>${mine&&['roll','end'].includes(phase)?btn(o.m?'redeem':'mort',o.m?'ไถ่ถอน '+x.price*.6:'จำนอง +'+x.price/2,s):''}</div>`}).join('');
 const sc=$.querySelector('.hist div')?.scrollTop||0,dsc=$.querySelector('.deeds')?.scrollTop||0;
 const hist=`<section class="hist"><h3>ประวัติเหตุการณ์</h3><div>${S.log.map((l,j)=>{const k=P.findIndex(p=>l.startsWith(p.name+' '));return `<p style="border-color:${k<0?'#d9a832':`hsl(${k*51},75%,45%)`}"><b>${S.n-j}</b><span>${esc(l)}</span></p>`}).join('')}</div></section>`;
 $.innerHTML=`<div class="game">${skills}${hist}<div class="stage"><div class="board">${cells}<div class="mid"><img src="logo.png" alt="ZEP"><div>${S.dice.map(n=>die(n,S.seq!==prev.seq)).join('')}</div><div class="act ${prev.phase!==phase+turn?'pop':''}">${a}</div><p>${esc(S.log[0]||'')}</p></div></div></div>
 <aside><section>${you===0?btn('tolobby',draw.ask?'แตะอีกครั้งเพื่อยืนยัน':'กลับห้องรอ'):''}${P.map((p,i)=>`<div class="pl ${i===turn?'now':''} ${p.out?'out':''}" style="border-color:hsl(${i*51},75%,45%)">${av(p.look)}<div><b>${esc(p.name)}</b> ${CH[p.ch][0]}<br>${p.out?'แพ้แล้ว':p.money.toLocaleString()+' บาท '+ic('gem')+p.gems+(p.debt?' · หนี้ '+p.debt.toLocaleString():'')}</div></div>`).join('')}<div class="clock">${you===0?btn('time','−10',-10):''}<span id="left">${left()}</span>${you===0?btn('time','+10',10):''}</div></section>
 <section class="box"><h3>โฉนดของฉัน</h3><div class="deeds ${Object.values(own).filter(o=>o.p===you).length>4?'many':''}">${deeds||'ยังไม่มีโฉนด'}</div></section></aside></div>`;
 fit();$.querySelector('.hist div').scrollTop=sc;$.querySelector('.deeds').scrollTop=dsc;const card=S.card&&S.card.id>drawn?S.card:null;if(S.card||drawn===undefined)drawn=S.card?.id||0;let ms=walk(card);if(card){const at=walk.at??ms;spin(card,S.cards,at);if(walk.at==null)ms+=SPIN;else ms=Math.max(ms,at+SPIN)}effects(ms);events(ms);clearTimeout(draw.m);draw.m=setTimeout(mood,ms);prev={seq:S.seq||0,money:me.money,phase:phase+turn,turn,pos:P.map(p=>p.pos),cash:P.map(p=>p.money),own:structuredClone(own)}}
$.onclick=e=>{const b=e.target.closest('[data-t]');if(!b||ws?.readyState!==1||b.dataset.t==='boot')return;sfx.tap();const t=b.dataset.t,v=+b.dataset.v;
 if(t==='tolobby'&&!draw.ask){draw.ask=1;b.textContent='แตะอีกครั้งเพื่อยืนยัน';setTimeout(()=>{draw.ask=0;if(S.phase!=='lobby')draw()},3000);return}
 draw.ask=0;
 if(t==='pick'){const p=S.players[S.you];if(S.turn===S.you&&!S.trade&&['roll','end'].includes(S.phase)){draw.d={s:v,price:S.B[v].price,open:1};draw()}return}
 if(t==='step'){draw.d.price=Math.max(500,draw.d.price+v);return draw()}
 if(t==='close'){draw.d=null;return draw()}
 if(t==='tab'){draw.tab=v;return draw()}
 if(t==='rand'){look=[0,0,0,0,0,0,0,0,0];for(const p of PARTS)look[p.k]=Math.random()*count(p)|0;try{localStorage.look=JSON.stringify(look)}catch{};S.players[S.you].look=look;draw();return ws.send(JSON.stringify({t:'look',look}))}
 if(t==='roll'||t==='end'||t==='hop')draw.d=null;
 const price=draw.d?.price;if(t==='offerDeal')draw.d=null;
 if(t==='look'){look=[...S.players[S.you].look];look[+b.dataset.k]=v;try{localStorage.look=JSON.stringify(look)}catch{};S.players[S.you].look=look;draw()}
 ws.send(JSON.stringify({t,c:v,i:v,s:v,look,price}))};
main().catch(e=>$.textContent='เปิดไม่สำเร็จ: '+e.message);
