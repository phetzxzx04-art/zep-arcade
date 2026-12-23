// ส่งต่อเสียงให้ทุกคนในห้อง ยกเว้นคนพูด (แต่ละการเชื่อมต่อต้องมีเลข ws.vid ไม่ซ้ำกัน)
export function relayVoice(ws,raw,sockets){
  if(raw.length>16384)return;
  const h=Buffer.alloc(2);h.writeUInt16LE(ws.vid%65536);
  const d=Buffer.concat([h,raw]);
  for(const w of sockets)if(w!==ws&&w.bufferedAmount<65536)w.send(d);
}
