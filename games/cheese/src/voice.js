// ระบบเสียงคุยกันผ่าน WebSocket (PCM 16kHz)
// ใช้งาน:  import {createVoice} from './voice.js';
//          const voice=createVoice(()=>ws);            // คืนค่า WebSocket ปัจจุบัน
//          ws.binaryType='arraybuffer';
//          ws.onmessage=e=>{if(typeof e.data!=='string')return voice.hear(e.data); ...}
export function createVoice(getWs){
let ac;
document.head.insertAdjacentHTML('beforeend',`<style>#mic{position:fixed;right:10px;bottom:10px;z-index:20;background-image:linear-gradient(90deg,#7dff9b,#7dff9b);background-repeat:no-repeat;background-position:bottom left;background-size:var(--lv,0%) 4px}
#mic.on{background-color:#1d7a46}#mic.rx::after{content:' 🔊'}</style>`);
let mic=null,muted=false;const nextAt=new Map(),mb=document.createElement('button');
mb.id='mic';mb.textContent='เปิดไมค์';document.body.append(mb);
let heardT;
function hear(buf){if(!ac)return;if(ac.state!=='running')ac.resume();mb.classList.add('rx');clearTimeout(heardT);heardT=setTimeout(()=>mb.classList.remove('rx'),400);const id=new Uint16Array(buf,0,1)[0],pcm=new Int16Array(buf,2);if(!pcm.length)return;
 const b=ac.createBuffer(1,pcm.length,16000),d=b.getChannelData(0);pcm.forEach((v,i)=>d[i]=v/32768);
 let at=nextAt.get(id)||0;if(at<ac.currentTime||at>ac.currentTime+1)at=ac.currentTime+.12;
 const src=ac.createBufferSource();src.buffer=b;src.connect(out());src.start(at);nextAt.set(id,at+b.duration)}
// เล่นผ่าน <audio> เพื่อให้มือถือ (โดยเฉพาะ iPhone ที่ปิดเสียงเรียกเข้า) ได้ยิน
let sink,player;function out(){if(!sink){if(!/iPhone|iPad|Android/i.test(navigator.userAgent))return sink=ac.destination;
  sink=ac.createMediaStreamDestination();player=new Audio();player.srcObject=sink.stream;player.play().catch(()=>{sink=ac.destination})}return sink}
function unlock(){if(!ac)ac=new AudioContext();if(navigator.audioSession)navigator.audioSession.type=mic?'play-and-record':'playback';if(ac.state!=='running')ac.resume();out();player?.play().catch(()=>{})}
for(const ev of['click','touchend','keydown'])addEventListener(ev,unlock,true);
function capture(){const src=ac.createMediaStreamSource(mic),node=ac.createScriptProcessor(2048,1,1);let hang=0;
 node.onaudioprocess=e=>{const x=e.inputBuffer.getChannelData(0);if(muted||getWs()?.readyState!==1||getWs().bufferedAmount>65536)return;
  const peak=x.reduce((m,v)=>Math.max(m,Math.abs(v)),0);mb.style.setProperty('--lv',Math.min(100,peak*400)+'%');
  if(peak>.003)hang=12;else if(!hang)return;else hang--;
  const step=ac.sampleRate/16000,out=new Int16Array(Math.floor(x.length/step));
  for(let i=0;i<out.length;i++){const a=Math.floor(i*step),z=Math.floor((i+1)*step);let t=0;for(let j=a;j<z;j++)t+=x[j];out[i]=Math.max(-1,Math.min(1,t/(z-a)))*32767}
  getWs().send(out)};
 src.connect(node);node.connect(ac.destination);mb._n=[src,node]}
mb.onclick=async()=>{unlock();await ac.resume();
 if(mic){muted=!muted;mic.getTracks().forEach(t=>t.enabled=!muted)}
 else{try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch{mb.textContent='เปิดไมค์ไม่ได้ (ตรวจสิทธิ์)';return}if(navigator.audioSession)navigator.audioSession.type='play-and-record';capture()}
 mb.textContent=muted?'ปิดไมค์อยู่':'ไมค์เปิดอยู่';mb.classList.toggle('on',!muted)};
return{hear};
}
