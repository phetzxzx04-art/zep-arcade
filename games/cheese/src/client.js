import {DiscordSDK} from '@discord/embedded-app-sdk';
const ROLES={thief:['หนูตัวจี้ด','ขโมยชีสตอนตื่น เล่น 5 คนขึ้นไปเลือกพวกได้ 1 คน'],knight:['หนูอัศวิน','ไม่ถูกทำให้เป็นพวกของหัวขโมย'],
king:['หนูราชา','โหวตได้ 2 เสียง'],sheriff:['หนูนายอำเภอ','ตื่นได้อีกครั้งหลังเวลาเดิม 3 ชั่วโมง'],
mad:['หนูบ้า','ทำให้ตัวเองโดนโหวตออกแล้วจะชนะ'],seer:['หนูพยากรณ์','ดูเวลาตื่นของคนอื่นได้ 2 คน'],villager:['หนูชาวบ้าน','ไม่มีความสามารถ ช่วยกันจับหัวขโมย']};
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const rand=()=>Math.random().toString(36).slice(2);
let ws,S,sel=[],phase,me={},shown='',av=[0,0,0],name=store.get('name')||'';
try{av=JSON.parse(store.get('av'))||av}catch{}

let ac,mute=false;
function tone(f,at=0,d=.09,type='square'){
  if(mute||!ac)return;
  const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;
  o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d);
}
const tune=n=>n.forEach((f,i)=>tone(f,i*.18,.2,'triangle'));

const FUR=['#b9b4c7','#c98f5a','#f3eee8','#6d6a75','#f2a7b5'],OPT=[['สีขน',['เทา','น้ำตาล','ขาว','ดำ','ชมพู']],['หมวก',['ไม่ใส่','แก๊ป','มงกุฎ','หมวกสูง','โบว์']],['หน้า',['ปกติ','แว่น','แว่นดำ','หน้ากากโจร','หนวด']]];
function mouse(a=[0,0,0]){
  const f=FUR[a[0]];
  const hat=['','<path d="M28 30Q50 6 72 30H90V35H28Z" fill="#c22"/>','<path d="M30 30V8L40 19L50 5L60 19L70 8V30Z" fill="#fc3"/>','<path d="M36 28V2H64V28H76V34H24V28Z" fill="#111" stroke="#fc3"/>','<path d="M50 24L28 12V36ZM50 24L72 12V36Z" fill="#e3356b"/>'][a[1]];
  const face=['','<g fill="none" stroke="#222" stroke-width="3"><circle cx="38" cy="52" r="9"/><circle cx="62" cy="52" r="9"/><path d="M47 52H53"/></g>','<path d="M26 46H74L70 60H55L50 52L45 60H30Z" fill="#000"/>','<path d="M22 43H78V60H22Z" fill="#111"/><g fill="#fff"><circle cx="38" cy="52" r="4"/><circle cx="62" cy="52" r="4"/></g>','<path d="M50 68Q35 60 24 72Q40 80 50 70Q60 80 76 72Q65 60 50 68Z" fill="#321"/>'][a[2]];
  return `<svg class="m" viewBox="0 0 100 100"><g fill="${f}"><circle cx="22" cy="30" r="18"/><circle cx="78" cy="30" r="18"/><ellipse cx="50" cy="57" rx="34" ry="33"/></g><g fill="#e88"><circle cx="22" cy="30" r="9"/><circle cx="78" cy="30" r="9"/><circle cx="50" cy="68" r="5"/></g><g class="eye" fill="#111"><circle cx="38" cy="52" r="4"/><circle cx="62" cy="52" r="4"/></g>${face}${hat}</svg>`;
}
const P={moon:'M20 14A8 8 0 1 1 10 4A7 7 0 0 0 20 14Z',clock:'M12 3A9 9 0 1 0 12.1 3M12 7V12L16 14',hat:'M3 18H21M7 18V6H17V18M7 14H17',vote:'M4 11H20V21H4ZM8 11L13 3L18 7L15 11',replay:'M4 12A8 8 0 1 0 7 6M7 2V7H12',book:'M12 6Q8 3 3 5V19Q8 17 12 20Q16 17 21 19V5Q16 3 12 6V20'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24"><path d="${P[n]}"/></svg>`;
const LOOK={thief:[3,0,3],knight:[0,3,0],king:[1,2,0],sheriff:[1,1,4],mad:[4,4,1],seer:[2,3,1],villager:[0,0,0]};
let modal='';
function fit(){
  app.style.transform='none';app.style.transform=`scale(${Math.min(1,$('#stage').clientHeight/app.scrollHeight)})`;
  const b=$('#box');b.style.zoom=1;if(modal)b.style.zoom=Math.min(1,(innerHeight-20)/b.offsetHeight);
}
function popup(){
  $('#modal').className=modal?'show':'';
  if(modal)$('#box').innerHTML=(modal==='roles'?'<div class="big">ตัวละครทำอะไรได้บ้าง</div><div class="roles">'+Object.entries(ROLES).map(([k,[t,d]],i)=>`<div style="animation-delay:${i*.07}s">${mouse(LOOK[k])}<b>${t}</b>${d}</div>`).join('')+'</div>':closet())+btn('close','ปิด');
  fit();
}
addEventListener('resize',fit);
const btn=(a,l,off,c='go')=>`<button data-a="${a}" class="${c}" ${off?'disabled':''}>${l}</button>`;
const closet=()=>`<div class="card">${mouse(av)}<div class="grid" style="grid-template-columns:repeat(3,1fr)">`+OPT.map(([t,n],i)=>btn('av:'+i,`${t}: ${n[av[i]]} ›`,false,'')).join('')+'</div></div>';
const send=o=>ws?.readyState===1&&ws.send(JSON.stringify(o));

function connect(){
  ws=new WebSocket(new URL('ws',location.href).href.replace(/^http/,'ws'));
  ws.onopen=()=>send({t:'join',...me,av});
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.rtc)return signal(m.rtc).catch(()=>{});if(m.reset)return drop(m.reset);if(m.error){app.textContent=m.error+' กำลังรอรอบถัดไป…';setTimeout(()=>ws.close(),3000);return}
    S=m;if(S.phase!==phase){if(phase)tune([392,523,659]);phase=S.phase;sel=[]}render();chat();voice()};
  ws.onclose=e=>{Object.keys(peers).forEach(drop);mic&&mic.getTracks().forEach(t=>t.stop());mic=null;$('#mic').textContent='ไมค์: ปิด';if(e.code===4000)app.textContent='เปิดเกมนี้ในหน้าต่างอื่นแล้ว';else setTimeout(connect,1500)};
}

let mic=null,seen=0;const peers={};
// เบราว์เซอร์อาจบล็อกเสียงจนกว่าผู้ใช้จะแตะหน้าจอ: ลองเล่นใหม่ทุกครั้งที่แตะ
addEventListener('click',()=>Object.values(peers).forEach(x=>x.audio.srcObject&&x.audio.play().catch(()=>{})),true);
function chat(){
  const c=S.chat,open=$('#chat').className==='show';
  $('#ct').textContent=S.you.dead?'แชทวิญญาณ':S.phase==='night'?'กลางคืน ห้ามคุย':'แชทคนเป็น';
  $('#log').innerHTML=c.map(m=>`<div>${m.d?'[ตาย] ':''}<b>${esc(m.n)}</b>: ${esc(m.text)}</div>`).join('');
  $('#log').scrollTop=1e6;
  const key=JSON.stringify(c);if(open){seen=key;$('#new').textContent=''}else if(c.length&&key!==seen)$('#new').textContent='●';
}
function drop(id){const x=peers[id];if(x){x.pc.close();x.audio.remove();delete peers[id]}}
function peer(id){
  if(peers[id])return peers[id];
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]}),audio=document.createElement('audio');
  audio.autoplay=true;document.body.append(audio);
  const x=peers[id]={pc,audio,making:false};
  pc.onicecandidate=e=>e.candidate&&send({t:'rtc',to:id,data:{ice:e.candidate}});
  pc.ontrack=e=>{audio.srcObject=e.streams[0];voice()};
  pc.onnegotiationneeded=async()=>{try{x.making=true;await pc.setLocalDescription();send({t:'rtc',to:id,data:{sdp:pc.localDescription}})}finally{x.making=false}};
  return x;
}
async function signal({from,data}){
  const x=peer(from),pc=x.pc,polite=+S.you.id<+from;
  if(data.sdp){
    if(data.sdp.type==='offer'&&!polite&&(x.making||pc.signalingState!=='stable'))return;
    await pc.setRemoteDescription(data.sdp);
    if(data.sdp.type==='offer'){await pc.setLocalDescription();send({t:'rtc',to:from,data:{sdp:pc.localDescription}})}
  }else await pc.addIceCandidate(data.ice).catch(()=>{});
}
function voice(){
  const night=S.phase==='night';
  if(mic)mic.getTracks().forEach(t=>t.enabled=!night||S.you.dead);
  for(const p of S.players){
    if(p.id===S.you.id)continue;
    if(!p.on){drop(p.id);continue}
    if(mic){const {pc}=peer(p.id);if(!pc.getSenders().some(s=>s.track))mic.getTracks().forEach(t=>pc.addTrack(t,mic))}
    if(peers[p.id])peers[p.id].audio.muted=p.dead?!S.you.dead:night;
  }
}
async function toggleMic(){
  if(!S)return alertBox('เข้าเล่นก่อนแล้วค่อยเปิดไมค์');
  if(me.discord)return alertBox('ใน Discord ให้คุยผ่านห้องเสียง');
  if(mic){mic.getTracks().forEach(t=>t.stop());mic=null;Object.keys(peers).forEach(id=>peers[id].pc.getSenders().forEach(s=>s.track&&peers[id].pc.removeTrack(s)))}
  else try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch{return alertBox('เปิดไมค์ไม่ได้ กรุณาอนุญาตการใช้ไมค์')}
  $('#mic').textContent='ไมค์: '+(mic?'เปิด':'ปิด');send({t:'mic',on:!!mic});voice();
}
const alertBox=t=>{$('#mic').textContent=t};
function say(){const i=$('#msg');send({t:'chat',text:i.value});i.value=''}
$('#msg').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)say()};

function render(){
  if(!S){
    app.innerHTML=closet()+`<input id="n" maxlength="20" placeholder="ตั้งชื่อหนูของคุณ" value="${esc(name)}">`+btn('join','เข้าเล่น');
    $('#n').oninput=e=>name=e.target.value;fit();return;
  }
  const y=S.you,ph=S.phase,n=S.players.length;
  const need=ph==='night'&&!y.done?(y.role==='thief'&&n>4?1:y.role==='seer'?2:0):ph==='vote'&&!y.vote?1:0;
  const step=['night','day','vote','result'].indexOf(ph);
  let h=step<0?'':'<div class="steps">'+['กลางคืน','คุยกัน','โหวต','เฉลย'].map((t,i)=>`<span class="${i===step?'on':''}">${t}</span>`).join('')+'</div>';
  const say=ph==='lobby'?(n<4?`รอเพื่อนอีก ${4-n} คน`:y.host?'ครบแล้ว กดเริ่มได้เลย':'รอหัวห้องเริ่มเกม')
    :ph==='night'?(y.done?'หลับแล้ว รอเพื่อน…':need?`แตะเลือกหนู ${need} ตัว`:'อ่านการ์ด แล้วกดหลับต่อ')
    :ph==='day'?'เช้าแล้ว! คุยกันหาคนขโมยชีส (โกหกได้)':ph==='vote'?(need?'แตะตัวที่คิดว่าเป็นหัวขโมย':'โหวตแล้ว รอเพื่อน…')
    :{good:'จับได้แล้ว! ฝ่ายดีชนะ',thief:'หัวขโมยรอด!',mad:'หนูบ้าชนะ!'}[S.result.win];
  h+=`<div class="card big">${say}</div>`;
  if(step>=0&&step<3){
    const [t,d]=ROLES[y.role]||['ผู้ชม',''];
    h+=`<div class="card">${LOOK[y.role]?mouse(LOOK[y.role]):''}<div class="big">${t}</div>${d}<p>${ic('clock')}คุณตื่นตี ${(y.hours||[]).join(' และ ตี ')}</p>${(y.log||[]).map(l=>`<div>${esc(l)}</div>`).join('')}</div>`;
  }
  if(ph==='result')h+='<div class="card">'+S.result.list.map(p=>`<div>${esc(p.name)}: <b>${ROLES[p.role][0]}</b>${p.acc?' (พวกหัวขโมย)':''} · ตี ${p.time} · ${p.votes} เสียง</div>`).join('')+'</div>';
  h+='<div class="grid">'+S.players.map(p=>{
    const can=need&&p.id!==y.id;
    return `<button data-a="${can?'p:'+p.id:''}" class="${sel.includes(p.id)?'sel':''}">${mouse(p.av)}${esc(p.name)}${p.id===y.id?' (คุณ)':''}<br>${p.on?'':ic('moon')}${ph==='vote'&&p.done?'✓ ':''}${p.dead?'(ตาย) ':''}${p.mic?'(ไมค์) ':''}${p.score} แต้ม</button>`}).join('')+'</div>';
  if(ph==='lobby')h+=(y.host?btn('start','เริ่มเกม',n<4):'')+btn('dress',ic('hat')+'แต่งตัว',false,'');
  if(ph==='night'&&!y.done)h+=btn('night',need?'ยืนยัน':ic('moon')+'หลับต่อ',sel.length!==need);
  if(ph==='day')h+=btn('voteStart',ic('vote')+`${y.ready?'รอเพื่อน':'พร้อมโหวต'} (${S.players.filter(p=>p.on&&p.done).length}/${S.players.filter(p=>p.on).length})`,y.ready);
  if(need&&ph==='vote')h+=btn('vote','โหวตเลย',!sel.length);
  if(ph==='result'&&y.host)h+=btn('again',ic('replay')+'เล่นอีกรอบ');
  h+=btn('roles',ic('book')+'ตัวละครทำอะไรได้บ้าง',false,'');
  app.innerHTML=h;app.className=ph===shown?'':'in';shown=ph;fit();
}

document.onclick=e=>{
  const el=e.target.closest('[data-a]'),a=el?.dataset.a;if(!a)return;
  ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();tone(660);
  if(a==='open'){
    el.outerHTML='<div id="bar"><b></b></div><p>หนูกำลังแอบเข้าครัว…</p>';
    tune([262,330,392,523,392,523,659,784,659,784,1047]);
    setTimeout(()=>$('#bar b').style.width='100%',30);setTimeout(()=>$('#gate').remove(),2300);
  }else if(a==='mute'){mute=!mute;el.style.opacity=mute?.35:1}
  else if(a.startsWith('av:')){const i=+a.slice(3);av[i]=(av[i]+1)%5;store.set('av',JSON.stringify(av));send({t:'av',av});render();popup()}
  else if(a==='dress'){modal='dress';popup()}
  else if(a==='roles'){modal='roles';popup()}
  else if(a==='close'){modal='';popup()}
  else if(a==='join'){name=name.trim();if(!name)return $('#n').focus();store.set('name',name);me.name=name;app.textContent='กำลังเข้าห้อง…';connect()}
  else if(a.startsWith('p:')){const id=a.slice(2),max=S.phase==='night'&&S.you.role==='seer'?2:1;sel=sel.includes(id)?sel.filter(x=>x!==id):[...sel,id].slice(-max);render()}
  else if(a==='chat'){$('#chat').classList.toggle('show');if(S)chat()}
  else if(a==='say')say();
  else if(a==='mic')toggleMic();
  else if(a==='night')send({t:'night',pick:sel});
  else if(a==='vote')send({t:'vote',id:sel[0]});
  else send({t:a});
};

for(let i=0;i<14;i++){const c=document.createElement('i');c.style.cssText=`left:${Math.random()*100}%;animation-duration:${10+Math.random()*14}s;animation-delay:-${Math.random()*20}s`;$('#bg').append(c)}

async function init(){
  if(new URLSearchParams(location.search).has('frame_id')){
    const {clientId}=await (await fetch('config')).json();
    const sdk=new DiscordSDK(clientId);await sdk.ready();
    const {code}=await sdk.commands.authorize({client_id:clientId,response_type:'code',state:'',prompt:'none',scope:['identify']});
    const {access_token}=await (await fetch('api/token',{method:'POST',body:JSON.stringify({code})})).json();
    const {user}=await sdk.commands.authenticate({access_token});
    const key=store.get('key')||rand()+rand();store.set('key',key);
    me={room:'main',key:user.id+':'+key,discord:true};name=name||user.global_name||user.username;
  }else{
    history.replaceState(null,'',location.pathname);
    let key;try{key=sessionStorage.getItem('key')}catch{}
    key=key||rand()+rand();try{sessionStorage.setItem('key',key)}catch{}
    me={room:'main',key};
  }
  render();
}
init().catch(e=>app.textContent='เปิดเกมไม่สำเร็จ: '+(e.message||'ลองใหม่อีกครั้ง'));
