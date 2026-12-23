import express from 'express';
import http from 'http';
import {WebSocketServer} from 'ws';
import {randomUUID} from 'crypto';
import {relayVoice} from './voice-server.js';
import {buildSync} from 'esbuild';

buildSync({stdin:{contents:"export {DiscordSDK} from '@discord/embedded-app-sdk'",resolveDir:'.'},bundle:true,format:'esm',outfile:'public/discord-sdk.js'});
const app=express();
app.use(express.static('public'));
app.get('/config',(q,r)=>r.json({clientId:process.env.DISCORD_CLIENT_ID||''}));
const server=http.createServer(app), rooms=new Map();

// [ชื่อ, แต้มบทบาทตามบทความ]
const R={villager:['ชาวบ้าน',1],wolf:['มนุษย์หมาป่า',-6],seer:['เทพพยากรณ์',7],guard:['บอดี้การ์ด',3],witch:['แม่มด',4],hunter:['นายพราน',3],prince:['เจ้าชาย',3],mayor:['นายกเทศมนตรี',2],lycan:['ลูกครึ่งหมาป่า',-1],cursed:['ผู้ต้องคำสาป',-3],minion:['สมุนรับใช้',-6],tanner:['ยาจก',-2]};

const look=a=>[0,1,2,3,4].map(i=>Math.abs(a?.[i]|0)%6);
const alive=g=>g.players.filter(p=>p.alive);
const byId=(g,id)=>g.players.find(p=>p.id===id);
const log=(g,m)=>g.log.push(m);

function start(g,specials,wolves){
  const n=g.players.length;
  const roles=Array(wolves).fill('wolf').concat(specials.filter(r=>R[r]&&r!=='wolf'&&r!=='villager'));
  if(n<5||roles.length>n)return;
  while(roles.length<n)roles.push('villager');
  for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[roles[i],roles[j]]=[roles[j],roles[i]];}
  g.players.forEach((p,i)=>Object.assign(p,{role:roles[i],alive:true,notes:[],revealed:false}));
  Object.assign(g,{log:[],chat:[],round:0,heal:true,poison:true,lastGuard:null,winner:null,hunters:[]});
  night(g);
}
function toLobby(g){
  Object.assign(g,{phase:'lobby',log:[],chat:[],winner:null,tanner:null,hunters:[],acts:{},round:0});
  g.players=g.players.filter(p=>p.ws);g.players.forEach(p=>{p.role=null;p.notes=[];p.alive=true;p.revealed=false;});
}
function night(g){g.round++;g.phase='night';g.acts={};g.victim=null;g.saved=null;log(g,`คืนที่ ${g.round}`);}
function actors(g){
  if(g.phase==='night')return alive(g).filter(p=>p.role==='seer'||(g.round>1&&(p.role==='wolf'||p.role==='guard')));
  if(g.phase==='witch')return alive(g).filter(p=>p.role==='witch');
  if(g.phase==='vote')return alive(g);
  if(g.phase==='hunter')return [byId(g,g.hunters[0])];
  return [];
}
function kill(g,p){
  if(!p||!p.alive)return;
  p.alive=false;log(g,`${p.name} ถูกกำจัด`);
  if(p.role==='tanner')g.tanner=p.name;
  if(p.role==='hunter')g.hunters.push(p.id);
}
function check(g){
  const a=alive(g), w=a.filter(p=>p.role==='wolf').length;
  if(g.tanner)g.winner=`ยาจก (${g.tanner}) ชนะ`;
  else if(!g.hunters.length){
    if(!w)g.winner='ฝ่ายชาวบ้านชนะ';
    else if(w>=a.length-w)g.winner='ฝ่ายหมาป่าชนะ';
  }
  if(g.winner){g.phase='end';g.tanner=null;log(g,g.winner);}
  return !!g.winner;
}
// หลังมีคนตาย: ให้นายพรานยิงก่อน แล้วจึงไปช่วงถัดไป
function after(g,next){
  if(check(g))return;
  if(g.hunters.length){g.after=next;g.phase='hunter';g.acts={};return;}
  if(next==='night')night(g);else{g.phase='day';g.acts={};}
}
function resolve(g){
  const acts=Object.entries(g.acts).map(([id,a])=>[byId(g,id),a]);
  if(g.phase==='night'){
    const count={};let guard=null;
    for(const [p,a] of acts){
      const t=byId(g,a.target);if(!t)continue;
      if(p.role==='wolf')count[t.id]=(count[t.id]||0)+1+Math.random()/100;
      if(p.role==='guard')guard=t.id;
      if(p.role==='seer')p.notes.push(`${t.name}: ${['wolf','lycan'].includes(t.role)?'เป็นหมาป่า':'ไม่ใช่หมาป่า'}`);
    }
    g.lastGuard=guard;
    g.victim=Object.keys(count).sort((a,b)=>count[b]-count[a])[0]||null;
    if(g.victim===guard)g.victim=null;
    g.phase='witch';g.acts={};
    if(!actors(g).length||(!g.heal&&!g.poison))resolve(g);
  }else if(g.phase==='witch'){
    const a=acts[0]?.[1]||{};
    let v=byId(g,g.victim);
    if(a.heal&&g.heal&&v){g.heal=false;v=null;}
    const poisoned=g.poison&&byId(g,a.target);
    if(v?.role==='cursed'){v.role='wolf';v.notes.push('คุณถูกกัดและกลายเป็นหมาป่าแล้ว');v=null;}
    if(!v&&!poisoned)log(g,'เมื่อคืนไม่มีใครตาย');
    kill(g,v);
    if(poisoned){g.poison=false;kill(g,poisoned);}
    after(g,'day');
  }else if(g.phase==='vote'){
    const count={};let total=0;
    for(const p of alive(g)){
      const w=p.role==='mayor'?2:1, t=g.acts[p.id]?.target;total+=w;
      if(t)count[t]=(count[t]||0)+w;
    }
    const top=Object.keys(count).find(id=>count[id]>total/2), t=byId(g,top);
    if(!t)log(g,'เสียงไม่เกินครึ่ง ไม่มีใครถูกเผา');
    else if(t.role==='prince'&&!t.revealed){t.revealed=true;log(g,`${t.name} คือเจ้าชาย จึงรอดจากการเผา`);}
    else kill(g,t);
    after(g,'night');
  }else if(g.phase==='hunter'){
    const h=byId(g,g.hunters.shift());
    kill(g,byId(g,g.acts[h.id]?.target));
    after(g,g.after);
  }
}
function view(g,me){
  const wolf=me.role==='wolf', end=g.phase==='end', playing=g.phase!=='lobby';
  const canAct=actors(g).includes(me)&&!g.acts[me.id];
  return {t:'state',phase:g.phase,round:g.round,host:g.host===me.id,voice:listeners(g,me),left:g.until?g.until-Date.now():null,winner:g.winner,roles:R,
    me:{id:me.id,alive:me.alive,role:me.role,notes:me.notes,canAct,lastGuard:g.lastGuard,
      heal:g.heal,poison:g.poison,victim:canAct&&g.phase==='witch'&&g.heal?byId(g,g.victim)?.name:null},
    players:g.players.map(p=>({id:p.id,name:p.name,look:p.look,alive:!playing||p.alive,online:!!p.ws,
      role:end||p.id===me.id||(p.revealed)||((wolf||me.role==='minion')&&p.role==='wolf')?p.role:null})),
    log:g.log,chat:g.chat.filter(c=>c.to==='all'||end||(c.to==='wolf'&&wolf)||(c.to==='dead'&&!me.alive)).slice(-60)};
}
// ทุกช่วงมีเวลาจำกัด หมดเวลาแล้วไปต่อเอง
const SEC={night:30,witch:20,vote:30,hunter:20};
// ใครได้ยินเสียง/ข้อความของ me
const channel=(g,me)=>g.phase==='lobby'||g.phase==='end'?'all':!me.alive?'dead':g.phase==='day'||g.phase==='vote'?'all':me.role==='wolf'&&g.phase==='night'?'wolf':null;
const listeners=(g,me)=>{const c=channel(g,me);return !c?[]:g.players.filter(p=>p!==me&&p.ws&&(c==='all'||(c==='dead'&&!p.alive)||(c==='wolf'&&p.role==='wolf'))).map(p=>p.id);};
function send(g){
  const key=g.phase+g.round;
  if(g.key!==key){
    g.key=key;clearTimeout(g.timer);g.until=null;
    let s=g.phase==='day'?(g.round===1?20:100):SEC[g.phase];
    if(s){
      if(g.phase!=='day'&&!actors(g).length)s=6; // ไม่มีใครต้องกด
      g.until=Date.now()+s*1000;
      g.timer=setTimeout(()=>{if(g.phase!=='day')resolve(g);else if(g.round===1)night(g);else{g.phase='vote';g.acts={};}send(g);},s*1000);
    }
  }
  g.players.forEach(p=>p.ws?.send(JSON.stringify(view(g,p))));
}

let vid=0;
new WebSocketServer({server,path:'/ws',maxPayload:65536}).on('connection',ws=>{
  let g,me;ws.vid=++vid;
  ws.on('message',(raw,bin)=>{
    if(bin){if(me&&me.ws===ws){const to=listeners(g,me);relayVoice(ws,raw,g.players.filter(p=>p.ws&&to.includes(p.id)).map(p=>p.ws));}return;} // เสียงไมค์
    let m;try{m=JSON.parse(raw);}catch{return;}
    if(!m)return;
    if(m.t==='join'){
      if(me)return;
      const key=String(m.room).slice(0,100), token=String(m.token);
      if(!rooms.has(key))rooms.set(key,{players:[],phase:'lobby',log:[],chat:[],acts:{},hunters:[]});
      g=rooms.get(key);
      // ห้องร้างที่ค้างกลางเกม: คนใหม่เข้ามาให้เริ่มที่ห้องรอ
      if(g.phase!=='lobby'&&!g.players.some(p=>p.ws||p.token===token))toLobby(g);
      me=g.players.find(p=>p.token===token);
      if(!me){
        if(g.phase!=='lobby'||g.players.length>=20)return ws.send(JSON.stringify({t:'error',text:'เกมเริ่มแล้วหรือห้องเต็ม'}));
        me={id:randomUUID(),token,name:String(m.name).slice(0,20)||'ผู้เล่น',alive:true,notes:[]};
        g.players.push(me);
      }
      me.look=look(m.look);me.ws=ws;me.offAt=null;g.host??=me.id;
    }else if(!me)return;
    else if(m.t==='look'&&g.phase==='lobby')me.look=look(m.look);
    else if(m.t==='start'&&g.host===me.id&&g.phase==='lobby')
      start(g,Array.isArray(m.roles)?m.roles:[],Math.max(1,Math.min(5,m.wolves|0)));
    else if(m.t==='next'&&g.host===me.id){
      if(g.phase==='end')toLobby(g);
      // เจ้าของห้องข้ามช่วงที่ผู้เล่นต้องตัดสินใจไม่ได้
    }else if(m.t==='lobby'&&g.host===me.id&&g.phase!=='lobby')toLobby(g);
    else if(m.t==='act'&&actors(g).includes(me)&&!g.acts[me.id]){
      const t=byId(g,m.target);
      if(t&&!t.alive)return;
      if(g.phase==='night'){
        if(!t||t===me||(me.role==='wolf'&&t.role==='wolf')||(me.role==='guard'&&t.id===g.lastGuard))return;
      }
      g.acts[me.id]={target:t?.id,heal:!!m.heal};
      if(actors(g).every(p=>g.acts[p.id]))resolve(g);
    }else if(m.t==='chat'&&m.text){
      const to=channel(g,me);
      if(to)g.chat.push({to,from:me.id,name:me.name,text:String(m.text).slice(0,200)});
    }
    send(g);
  });
  ws.on('close',()=>{
    if(!me||me.ws!==ws)return;
    me.ws=null;me.offAt=Date.now();
    if(g.phase==='lobby')g.players=g.players.filter(p=>p!==me);
    if(g.host===me.id)g.host=g.players.find(p=>p.ws)?.id;
    send(g);
    setTimeout(()=>{if(!g.players.some(p=>p.ws))for(const [k,v] of rooms)if(v===g)rooms.delete(k);},600000);
  });
});
server.listen(process.env.PORT||3000,()=>console.log('http://localhost:'+(process.env.PORT||3000)));
