// หน้าตู้เกม + ส่งต่อคำขอไปยังเกม UNO (Python), Werewolf, Cheese Thief, Dead Last และเศรษฐี (Node)
const http=require('http'),net=require('net'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const PORT=process.env.PORT||3000, UNO=8101, WW=8102, CT=8103, DL=8104, ST=8105;
// Cheese Thief ต้องใช้แอป Discord ตัวเดียวกับหน้าตู้ (ค่าเดียวกับของ UNO)
const CT_ENV={DISCORD_CLIENT_ID:(process.env.CLIENT_ID||process.env.DISCORD_CLIENT_ID||'1576784034892087337').trim(),
  DISCORD_CLIENT_SECRET:(process.env.CLIENT_SECRET||process.env.DISCORD_CLIENT_SECRET||'').trim()};
for(const [cmd,file,dir,port,extra] of [[process.env.PYTHON||'python3','server.py','uno',UNO],['node','server.js','werewolf',WW],['node','server.js','cheese',CT,CT_ENV],['node','server.js','deadlast',DL,CT_ENV],['node','server.js','setthi',ST,CT_ENV]])
  spawn(cmd,[file],{cwd:path.join(__dirname,'games',dir),env:{...process.env,...extra,PORT:port},stdio:'inherit'})
    .on('exit',c=>{console.error(dir+' หยุดทำงาน',c);process.exit(1);});
const HUB={'/':['index.html','text/html; charset=utf-8'],'/hub/logo.png':['logo.png','image/png'],'/hub/wolf.png':['wolf.png','image/png'],'/hub/cheese.svg':['cheese.svg','image/svg+xml'],'/hub/deadlast.svg':['deadlast.svg','image/svg+xml'],'/hub/setthi.svg':['setthi.svg','image/svg+xml']};
function route(url){
  if(url.startsWith('/werewolf/'))return [WW,url.slice(9)];
  if(url.startsWith('/uno/'))return [UNO,url.slice(4)];
  if(url.startsWith('/cheese/'))return [CT,url.slice(7)];
  if(url.startsWith('/deadlast/'))return [DL,url.slice(9)];
  if(url.startsWith('/setthi/'))return [ST,url.slice(7)];
  return [UNO,url]; // /login /callback /me /token /avatar /config ของ UNO
}
const server=http.createServer((q,r)=>{
  const u=new URL(q.url,'http://x');
  if(u.pathname==='/uno'||u.pathname==='/werewolf'||u.pathname==='/cheese'||u.pathname==='/deadlast'||u.pathname==='/setthi'){r.writeHead(302,{Location:u.pathname+'/'+u.search});return r.end();}
  if(u.pathname==='/'&&u.searchParams.has('room')){r.writeHead(302,{Location:'/uno/'+u.search});return r.end();} // ลิงก์ชวนเก่า
  const hub=HUB[u.pathname];
  if(hub){r.writeHead(200,{'Content-Type':hub[1]});return fs.createReadStream(path.join(__dirname,'hub',hub[0])).pipe(r);}
  const [port,p]=route(q.url);
  const up=http.request({port,host:'127.0.0.1',path:p,method:q.method,headers:q.headers},res=>{r.writeHead(res.statusCode,res.headers);res.pipe(r);});
  up.on('error',()=>{r.writeHead(502,{'Content-Type':'text/plain; charset=utf-8'});r.end('เกมกำลังเปิด รอสักครู่แล้วรีเฟรช');});
  q.pipe(up);
});
server.on('upgrade',(q,sock,head)=>{
  const [port,p]=route(q.url);
  const up=net.connect(port,'127.0.0.1',()=>{
    let h=`GET ${p} HTTP/1.1\r\n`;
    for(let i=0;i<q.rawHeaders.length;i+=2)h+=`${q.rawHeaders[i]}: ${q.rawHeaders[i+1]}\r\n`;
    up.write(h+'\r\n');up.write(head);sock.pipe(up).pipe(sock);
  });
  up.on('error',()=>sock.destroy());sock.on('error',()=>up.destroy());
});
server.listen(PORT,()=>console.log('http://localhost:'+PORT));
