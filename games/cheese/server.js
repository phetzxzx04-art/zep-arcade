const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const {DISCORD_CLIENT_ID:CID='',DISCORD_CLIENT_SECRET:SEC='',PORT=3000}=process.env;
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const json=(res,o,code=200)=>{res.writeHead(code,{'content-type':'application/json'});res.end(JSON.stringify(o))};

const server=http.createServer((req,res)=>{
  const url=req.url.split('?')[0];
  if(url==='/config')return json(res,{clientId:CID});
  if(url==='/api/token'&&req.method==='POST'){
    let b='';req.on('data',d=>{b+=d;if(b.length>4000)req.destroy()});
    req.on('end',async()=>{try{
      const r=await fetch('https://discord.com/api/oauth2/token',{method:'POST',
        body:new URLSearchParams({client_id:CID,client_secret:SEC,grant_type:'authorization_code',code:JSON.parse(b).code})});
      json(res,{access_token:(await r.json()).access_token});
    }catch{json(res,{},400)}});
    return;
  }
  const file={'/':'index.html','/app.js':'app.js','/logo.png':'logo.png'}[url];
  if(!file){res.writeHead(404);return res.end()}
  fs.readFile(path.join(__dirname,'public',file),(e,d)=>{
    if(e){res.writeHead(500);return res.end('run: npm run build')}
    res.writeHead(200,{'content-type':TYPES[path.extname(file)]});res.end(d);
  });
});

const rooms=new Map();
let relayVoice,vid=0;import('./voice-server.mjs').then(m=>relayVoice=m.relayVoice);
const look=a=>[0,1,2].map(i=>Math.abs(parseInt(a?.[i])||0)%5);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const byId=(r,id)=>r.players.find(p=>p.id===id);
const online=r=>r.players.filter(p=>p.ws);

function start(r){
  const n=r.players.length;
  const roles=shuffle(['thief',...shuffle(['knight','king','sheriff','mad','seer','villager','villager']).slice(0,n-1)]);
  r.players.forEach((p,i)=>Object.assign(p,{role:roles[i],time:1+(Math.random()*6|0),done:false,vote:null,log:[],acc:false,ready:false,dead:false}));
  const thief=r.players.find(p=>p.role==='thief');
  // 4 คน: ห้ามใครตื่นเวลาซ้ำกัน (รวมรอบที่สองของนายอำเภอ)
  if(n===4){let h;do{h=r.players.flatMap(p=>{p.time=1+(Math.random()*6|0);return p.role==='sheriff'?[p.time,(p.time+2)%6+1]:[p.time]})}while(new Set(h).size<h.length)}
  for(const p of r.players){
    p.hours=[p.time];
    if(p.role==='sheriff')p.hours.push((p.time+2)%6+1); // +3 ชั่วโมง วนใน 1-6
    for(const h of p.hours){
      const others=r.players.filter(o=>o!==p&&(o.time===h||(o.role==='sheriff'&&(o.time+2)%6+1===h))).map(o=>o.name);
      const cheese=p===thief&&h===thief.time?'คุณขโมยชีสไปแล้ว'
        :h<thief.time?'ชีสยังอยู่':h>thief.time?'ชีสหายไปแล้ว':`คุณเห็น ${thief.name} กำลังขโมยชีส!`;
      p.log.push(`ตี ${h}: ${cheese} · ${others.length?'ตื่นพร้อมกับ '+others.join(', '):'ไม่เห็นใครตื่น'}`);
    }
  }
  r.phase='night';r.result=null;r.chat=[];
}

function night(r,p,pick){
  if(p.done)return;
  const chosen=[...new Set(Array.isArray(pick)?pick:[])].map(id=>byId(r,id)).filter(o=>o&&o!==p);
  if(p.role==='thief'&&r.players.length>4){
    const o=chosen[0];if(!o)return;
    if(o.role==='knight')p.log.push(`${o.name} เป็นอัศวิน ชวนเป็นพวกไม่ได้ (รอบนี้คุณไม่มีพวก)`);
    else{o.acc=true;p.log.push(`${o.name} เป็นพวกของคุณ`);o.log.push(`คุณถูกเลือกเป็นพวกของหัวขโมย ${p.name}`)}
  }
  if(p.role==='seer'){
    if(chosen.length!==2)return;
    for(const o of chosen)p.log.push(`พยากรณ์: ${o.name} ตื่นตี ${o.time}`);
  }
  p.done=true;
}

function tally(r){
  const count={};
  for(const p of r.players){const t=byId(r,p.vote);if(t)count[t.id]=(count[t.id]||0)+(p.role==='king'?2:1)}
  const max=Math.max(0,...Object.values(count));
  const top=Object.keys(count).filter(id=>count[id]===max).map(id=>byId(r,id));
  const out=top.length===1?top[0]:null;
  const win=out?.role==='mad'?'mad':out?.role==='thief'?'good':'thief';
  for(const p of r.players){
    const side=p.role==='mad'?'mad':(p.role==='thief'||p.acc)?'thief':'good';
    if(side===win)p.score++;
  }
  if(out)out.dead=true;
  r.result={win,out:out?.name||null,list:r.players.map(p=>({name:p.name,role:p.role,time:p.time,acc:p.acc,votes:count[p.id]||0}))};
  r.phase='result';
}

function advance(r){
  const on=online(r);if(!on.length)return;
  if(r.phase==='night'&&on.every(p=>p.done))r.phase='day';
  if(r.phase==='day'&&on.every(p=>p.ready))r.phase='vote';
  if(r.phase==='vote'&&on.every(p=>p.vote))tally(r);
}

function send(r){
  const host=online(r)[0];
  for(const p of online(r))p.ws.send(JSON.stringify({
    chat:(r.chat||[]).filter(c=>p.dead||!c.d),code:r.code,phase:r.phase,result:r.result,
    you:{id:p.id,host:p===host,role:p.role,hours:p.hours,log:p.log,done:p.done,vote:p.vote,ready:p.ready,dead:p.dead},
    players:r.players.map(o=>({id:o.id,name:o.name,av:o.av,score:o.score,on:!!o.ws,dead:!!o.dead,mic:!!o.mic,done:r.phase==='vote'?!!o.vote:r.phase==='day'?!!o.ready:!!o.done}))
  }));
}

let nextId=1;
new WebSocketServer({server,maxPayload:20000}).on('connection',ws=>{
  let r,p;ws.alive=true;ws.on('pong',()=>ws.alive=true);ws.on('error',()=>{});ws.vid=++vid;
  ws.on('message',(raw,bin)=>{
    if(bin){ // เสียงไมค์: คนตายคุยกับคนตาย, คนเป็นห้ามคุยตอนกลางคืน
      if(p&&p.ws===ws&&relayVoice&&(p.dead||r.phase!=='night'))relayVoice(ws,raw,online(r).filter(o=>!p.dead||o.dead).map(o=>o.ws));
      return}
    let m;try{m=JSON.parse(raw)}catch{return}
    if(!m)return;
    if(m.t==='join'){
      if(p)return;
      const code=String(m.room||'').slice(0,80),key=String(m.key||'').slice(0,80);
      if(!code||!key)return;
      r=rooms.get(code)||{code,players:[],phase:'lobby',result:null};rooms.set(code,r);
      let found=r.players.find(o=>o.key===key);
      if(!found){
        if(r.phase!=='lobby'||r.players.length>=8)return ws.send(JSON.stringify({error:'ห้องนี้เต็มหรือเริ่มเกมไปแล้ว'}));
        found={id:String(nextId++),key,score:0,name:String(m.name||'หนู').slice(0,20)};r.players.push(found);
      }
      if(r.phase==='lobby')found.av=look(m.av);p=found;const old=p.ws;p.ws=ws;p.mic=false;old?.close(4000);
      for(const o of online(r))if(o!==p)o.ws.send(JSON.stringify({reset:p.id}));
    }else if(!p)return;
    else{
      const host=online(r)[0]===p;
      if(m.t==='av'&&r.phase==='lobby')p.av=look(m.av);
      if(m.t==='start'&&host&&r.phase==='lobby'&&r.players.length>=4)start(r);
      if(m.t==='night'&&r.phase==='night')night(r,p,m.pick);
      if(m.t==='voteStart'&&r.phase==='day')p.ready=true;
      if(m.t==='mic')p.mic=!!m.on;
      const text=String(m.text||'').trim().slice(0,120);
      if(m.t==='chat'&&text&&(r.phase!=='night'||p.dead))r.chat=[...(r.chat||[]),{n:p.name,text,d:!!p.dead}].slice(-30);
      if(m.t==='vote'&&r.phase==='vote'&&!p.vote&&m.id!==p.id&&byId(r,m.id))p.vote=m.id;
      if(m.t==='again'&&host){r.phase='lobby';r.result=null;r.chat=[];r.players=online(r);r.players.forEach(o=>Object.assign(o,{done:false,vote:null,dead:false,role:null,log:[],hours:[]}))}
    }
    advance(r);send(r);
  });
  ws.on('close',()=>{
    if(!p||p.ws!==ws)return;
    p.ws=null;
    if(r.phase==='lobby')r.players=r.players.filter(o=>o!==p);
    if(!online(r).length){const room=r;setTimeout(()=>{if(!online(room).length&&rooms.get(room.code)===room)rooms.delete(room.code)},60000)}
    else{advance(r);send(r)}
  });
});
setInterval(function(){for(const r of rooms.values())for(const p of online(r)){if(!p.ws.alive){p.ws.terminate();continue}p.ws.alive=false;p.ws.ping()}},30000);
server.listen(PORT,()=>console.log('http://localhost:'+PORT));
