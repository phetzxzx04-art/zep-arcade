import http from 'http'; import fs from 'fs'; import {WebSocketServer} from 'ws';
import {relayVoice} from './voice-server.js';
import MORE from './questions.js';
const CH=[['พ่อค้า','bag','ซื้อที่ดินถูกลง 20% · กู้ธนาคาร 2,000 ได้รอบละครั้ง'],['เจ้าสัว','coin','ค่าเช่าเพิ่ม 25% · มีคนตกที่ดิน รับโบนัส 300'],['นักเดินทาง','compass','ผ่านจุดเริ่มต้นรับ 3,000 · เลือกเดิน 1–3 ช่องแทนทอยได้รอบละครั้ง'],['โจร','thief','ขโมยเงิน 20% ได้ 2 ครั้ง และเดินผ่านใครได้คนละ 100'],['นักปราชญ์','book','ตัดตัวเลือกผิด 1 ข้อ · ตอบผิดได้แก้ตัว 1 ครั้งด้วยคำถามใหม่'],['หมอดู','orb','ไม่โดนการ์ดเสียเงินและการ์ดล้มละลาย'],['นักแข่ง','race','วนครบ 1 รอบแล้ว ทอยเพิ่มได้รอบละ 1 ครั้ง']];
// ประเทศ, 2 เมือง, คำถาม, ตัวเลือก (ข้อแรกถูก)
const C=[['บรูไน','บันดาร์เสรีเบกาวัน','เซเรีย','สกุลเงินของบรูไนคือ','ดอลลาร์','ริงกิต','เปโซ'],
['กัมพูชา','พนมเปญ','เสียมราฐ','นครวัดอยู่ใกล้เมืองใด','เสียมราฐ','พระตะบอง','กำปอต'],
['ติมอร์-เลสเต','ดิลี','เบาเกา','เมืองหลวงของติมอร์-เลสเตคือ','ดิลี','เบาเกา','ซูไอ'],
['อินโดนีเซีย','จาการ์ตา','บาหลี','บุโรพุทโธอยู่บนเกาะใด','ชวา','บาหลี','สุมาตรา'],
['ลาว','เวียงจันทน์','หลวงพระบาง','สกุลเงินของลาวคือ','กีบ','เรียล','จ๊าด'],
['มาเลเซีย','กัวลาลัมเปอร์','ปีนัง','ตึกแฝดเปโตรนาสอยู่ที่','กัวลาลัมเปอร์','ปีนัง','มะละกา'],
['เมียนมา','เนปยีดอ','ย่างกุ้ง','สกุลเงินของเมียนมาคือ','จ๊าด','กีบ','ด่อง'],
['ฟิลิปปินส์','มะนิลา','เซบู','สกุลเงินของฟิลิปปินส์คือ','เปโซ','บาท','ริงกิต'],
['สิงคโปร์','เซ็นโตซา','มารีนาเบย์','สัญลักษณ์ของสิงคโปร์คือ','เมอร์ไลออน','มังกร','ช้าง'],
['เวียดนาม','ฮานอย','โฮจิมินห์','สกุลเงินของเวียดนามคือ','ด่อง','เรียล','กีบ'],
['ไทย','เชียงใหม่','กรุงเทพฯ','ดอกไม้ประจำชาติไทยคือ','ราชพฤกษ์','กล้วยไม้','บัว'],
 ['จีน','ปักกิ่ง','เซี่ยงไฮ้'],['ญี่ปุ่น','โตเกียว','เกียวโต'],['สหรัฐอเมริกา','นิวยอร์ก','วอชิงตัน ดี.ซี.']];
const QS=`สกุลเงินของบรูไนคือ|ดอลลาร์|ริงกิต|เปโซ;เมืองหลวงของบรูไนคือ|บันดาร์เสรีเบกาวัน|เซเรีย|กัวลาเบอไลต์;บรูไนตั้งอยู่บนเกาะใด|บอร์เนียว|สุมาตรา|ชวา;ประมุขของบรูไนเรียกว่า|สุลต่าน|ประธานาธิบดี|จักรพรรดิ;รายได้หลักของบรูไนมาจาก|น้ำมันและก๊าซ|ข้าว|ยางพารา;ภาษาราชการของบรูไนคือ|ภาษามลายู|ภาษาไทย|ภาษาตากาล็อก
นครวัดอยู่ใกล้เมืองใด|เสียมราฐ|พระตะบอง|กำปอต;เมืองหลวงของกัมพูชาคือ|พนมเปญ|เสียมราฐ|พระตะบอง;สกุลเงินของกัมพูชาคือ|เรียล|กีบ|ด่อง;ทะเลสาบใหญ่ของกัมพูชาคือ|โตนเลสาบ|โทบา|อินเล;ภาษาราชการของกัมพูชาคือ|ภาษาเขมร|ภาษาลาว|ภาษาเวียดนาม;สิ่งใดปรากฏบนธงชาติกัมพูชา|นครวัด|ช้าง|ดวงอาทิตย์
เมืองหลวงของติมอร์-เลสเตคือ|ดิลี|เบาเกา|ซูไอ;สกุลเงินที่ติมอร์-เลสเตใช้คือ|ดอลลาร์สหรัฐ|เปโซ|ริงกิต;ภาษาราชการของติมอร์-เลสเตคือ|เตตุมและโปรตุเกส|มลายูและอังกฤษ|สเปนและตากาล็อก;ติมอร์-เลสเตเคยเป็นอาณานิคมของ|โปรตุเกส|ฝรั่งเศส|สเปน;ติมอร์-เลสเตได้เอกราชคืนในปี ค.ศ.|2002|1975|2015;ประเทศที่มีพรมแดนทางบกกับติมอร์-เลสเตคือ|อินโดนีเซีย|มาเลเซีย|ฟิลิปปินส์
บุโรพุทโธอยู่บนเกาะใด|ชวา|บาหลี|สุมาตรา;สกุลเงินของอินโดนีเซียคือ|รูเปียห์|ริงกิต|เปโซ;สัตว์ประจำถิ่นชื่อดังของอินโดนีเซียคือ|มังกรโคโมโด|จิงโจ้|แพนด้า;เกาะบาหลีมีผู้นับถือศาสนาใดมากที่สุด|ฮินดู|พุทธ|คริสต์;ดอกไม้ใหญ่ที่พบในอินโดนีเซียคือ|บัวผุด|ทิวลิป|ซากุระ;ทะเลสาบภูเขาไฟขนาดใหญ่บนเกาะสุมาตราคือ|โทบา|โตนเลสาบ|อินเล
สกุลเงินของลาวคือ|กีบ|เรียล|จ๊าด;เมืองหลวงของลาวคือ|เวียงจันทน์|หลวงพระบาง|ปากเซ;ประเทศอาเซียนที่ไม่มีทางออกทะเลคือ|ลาว|กัมพูชา|บรูไน;ดอกไม้ประจำชาติลาวคือ|จำปา|กุหลาบ|บัว;แม่น้ำสายสำคัญของลาวคือ|แม่น้ำโขง|แม่น้ำอิรวดี|แม่น้ำแดง;ทุ่งไหหินอยู่ในแขวงใด|เชียงขวาง|จำปาสัก|หลวงน้ำทา
ตึกแฝดเปโตรนาสอยู่ที่|กัวลาลัมเปอร์|ปีนัง|มะละกา;สกุลเงินของมาเลเซียคือ|ริงกิต|รูเปียห์|เปโซ;ดอกไม้ประจำชาติมาเลเซียคือ|ชบา|กล้วยไม้|มะลิ;ศูนย์ราชการของรัฐบาลกลางมาเลเซียอยู่ที่|ปุตราจายา|อิโปห์|กูชิง;ยอดเขาสูงที่สุดของมาเลเซียคือ|คินาบาลู|ฟานซีปัน|โปปา;จอร์จทาวน์อยู่ในรัฐใด|ปีนัง|ยะโฮร์|เกดะห์
สกุลเงินของเมียนมาคือ|จ๊าด|กีบ|ด่อง;เจดีย์ชเวดากองอยู่ที่เมือง|ย่างกุ้ง|มัณฑะเลย์|พุกาม;แม่น้ำสายหลักของเมียนมาคือ|อิรวดี|เจ้าพระยา|แดง;เมืองใดขึ้นชื่อเรื่องทุ่งเจดีย์โบราณ|พุกาม|เนปยีดอ|มะละแหม่ง;แป้งทาผิวพื้นบ้านของเมียนมาคือ|ทานาคา|ดินสอพอง|ขมิ้น;ทะเลสาบที่ชาวประมงพายเรือด้วยขาคือ|อินเล|โทบา|โตนเลสาบ
สกุลเงินของฟิลิปปินส์คือ|เปโซ|บาท|ริงกิต;เมืองหลวงของฟิลิปปินส์คือ|มะนิลา|เซบู|ดาเวา;เกาะใหญ่ที่สุดของฟิลิปปินส์คือ|ลูซอน|มินดาเนา|ปาลาวัน;พาหนะสีสันสดใสของฟิลิปปินส์คือ|จีปนีย์|ตุ๊กตุ๊ก|ซิโคล;ช็อกโกแลตฮิลส์อยู่บนเกาะใด|โบโฮล|เซบู|โบราไคย์;ฟิลิปปินส์เคยเป็นอาณานิคมของสเปนนานราว|300 ปี|30 ปี|1,000 ปี
สัญลักษณ์ของสิงคโปร์คือ|เมอร์ไลออน|มังกร|ช้าง;สกุลเงินของสิงคโปร์คือ|ดอลลาร์|ริงกิต|หยวน;ดอกไม้ประจำชาติสิงคโปร์คือ|กล้วยไม้แวนด้า|ชบา|บัว;สนามบินหลักของสิงคโปร์คือ|ชางงี|ดอนเมือง|โหน่ยบ่าย;สวนที่มีต้นไม้ยักษ์จำลองคือ|การ์เดนส์ บาย เดอะ เบย์|สวนลุมพินี|สวนโบกอร์;สิงคโปร์แยกตัวจากมาเลเซียในปี ค.ศ.|1965|1945|1985
สกุลเงินของเวียดนามคือ|ด่อง|เรียล|กีบ;เมืองหลวงของเวียดนามคือ|ฮานอย|โฮจิมินห์|ดานัง;ชุดประจำชาติหญิงเวียดนามคือ|อ่าวหญ่าย|เกบายา|ซิ่น;อาหารเส้นขึ้นชื่อของเวียดนามคือ|เฝอ|ราเมง|ลักซา;โฮจิมินห์ซิตี้เคยมีชื่อว่า|ไซง่อน|เว้|ฮอยอัน;อ่าวที่มีเกาะหินปูนชื่อดังคือ|ฮาลอง|มะนิลา|พังงา
ดอกไม้ประจำชาติไทยคือ|ราชพฤกษ์|กล้วยไม้|บัว;สัตว์ประจำชาติไทยคือ|ช้างไทย|เสือ|กระทิง;ยอดเขาสูงที่สุดของไทยคือ|ดอยอินทนนท์|ภูกระดึง|ดอยสุเทพ;จังหวัดใดมีพื้นที่มากที่สุดในไทย|นครราชสีมา|เชียงใหม่|กาญจนบุรี;กรุงสุโขทัยมีตัวอักษรไทยสมัยกษัตริย์พระองค์ใด|พ่อขุนรามคำแหง|พระนเรศวร|พระเจ้าตากสิน;วัดอรุณตั้งอยู่ริมแม่น้ำใด|เจ้าพระยา|ท่าจีน|แม่กลอง
กำแพงที่มีชื่อเสียงของจีนคือ|กำแพงเมืองจีน|กำแพงเบอร์ลิน|กำแพงฮาเดรียน|1;สัตว์ประจำชาติจีนคือ|แพนด้า|โคอาลา|จิงโจ้|1;สกุลเงินของจีนคือ|หยวน|เยน|วอน|2;เมืองหลวงของจีนคือ|ปักกิ่ง|เซี่ยงไฮ้|กว่างโจว|2;กองทัพทหารดินเผาอยู่ที่เมือง|ซีอาน|เฉิงตู|หนานจิง|3;แม่น้ำที่ยาวที่สุดของจีนคือ|แยงซี|หวงเหอ|จูเจียง|3
ภูเขาที่เป็นสัญลักษณ์ของญี่ปุ่นคือ|ฟูจิ|เอเวอเรสต์|คินาบาลู|1;สกุลเงินของญี่ปุ่นคือ|เยน|หยวน|วอน|1;เมืองหลวงของญี่ปุ่นคือ|โตเกียว|เกียวโต|โอซากา|2;นกประจำชาติญี่ปุ่นคือ|ไก่ฟ้าเขียว|นกอินทรี|นกยูง|3;วัดทองคินคาคุจิอยู่ที่เมือง|เกียวโต|นารา|ซัปโปโร|2;ตัวอักษรใดไม่ได้ใช้เขียนภาษาญี่ปุ่น|ฮันกึล|คันจิ|ฮิรางานะ|3
เทพีเสรีภาพตั้งอยู่ที่เมือง|นิวยอร์ก|บอสตัน|ชิคาโก|1;สกุลเงินของสหรัฐอเมริกาคือ|ดอลลาร์|ปอนด์|ยูโร|1;เมืองหลวงของสหรัฐอเมริกาคือ|วอชิงตัน ดี.ซี.|นิวยอร์ก|ลอสแอนเจลิส|2;นกประจำชาติสหรัฐอเมริกาคือ|อินทรีหัวขาว|เหยี่ยวเพเรกริน|นกฮูกหิมะ|2;แกรนด์แคนยอนอยู่ในรัฐใด|แอริโซนา|เนวาดา|ยูทาห์|3;รัฐที่มีพื้นที่มากที่สุดคือ|อะแลสกา|เท็กซัส|แคลิฟอร์เนีย|3`.split('\n').map(l=>l.split(';').map(q=>q.split('|')));
'212231 112122 223233 212123 112123 112323 212223 112122 112333 111132 123231'.split(' ').forEach((l,k)=>QS[k].forEach((q,j)=>q[4]=l[j]));
const lands=C.flatMap((c,k)=>[0,1].map(j=>({n:c[j+1],c:k,price:1000+k*240+j*100,gem:1+Math.floor(k*4/C.length)})));
const B=[];let li=0;
for(let i=0;i<36;i++){const x={0:['go','จุดเริ่มต้น'],9:['jail','คุก'],18:['rest','จุดพัก'],27:['gojail','ไปเข้าคุก'],4:['card','ดวงนำโชค'],13:['card','เสี่ยงดวง'],22:['card','ดวงนำโชค'],31:['card','เสี่ยงดวง']}[i];
 B.push(x?{type:x[0],n:x[1]}:{type:'land',...lands[li++]});}
const CARDS=[['ถูกรางวัล รับ 2,000',2000],['ขายของดี รับ 1,000',1000],['ได้โบนัส รับ 500',500],['ค่าซ่อมบ้าน จ่าย 1,000',-1000],['ค่ารักษาพยาบาล จ่าย 500',-500],['ภาษีที่ดิน จ่าย 1,500',-1500],['กลับจุดเริ่มต้น',0,'go'],['ไปเข้าคุก',0,'jail'],['เดินหน้า 3 ช่อง',3,'fwd'],['ทำบุญ จ่าย 300',-300],['เงินปันผล รับ 800',800],['ล้มละลาย ที่ดินแพงสุด 1 แปลงหายไป',0,'bust'],
 ['แจ็กพอตใหญ่ รับ 3,000',3000],['เก็บเงินได้ข้างทาง รับ 200',200],['โดนใบสั่ง จ่าย 200',-200],['รถเสียกลางทาง จ่าย 2,000',-2000],
 ['วันเกิดคุณ รับจากทุกคน คนละ 200',200,'all'],['เลี้ยงข้าวทั้งวง จ่ายทุกคน คนละ 200',-200,'all'],
 ['ผลผลิตงาม รับ 300 ต่อที่ดิน 1 แปลง',300,'per'],['ซ่อมถนน จ่าย 200 ต่อที่ดิน 1 แปลง',-200,'per'],
 ['เดินหน้า 1 ช่อง',1,'fwd'],['ถอยหลัง 3 ช่อง',0,'back']];
// เติมคำถามรายเมืองเข้าคลังของประเทศนั้น (q[4]=ระดับ, q[5]=เมือง)
{let city,lv;for(const l of MORE.split('\n')){if(!l||l.startsWith('//'))continue;if(l[0]==='@')city=l.slice(1);else if(l[0]==='#')lv=l.slice(1);else QS[C.findIndex(c=>c[1]===city||c[2]===city)].push([...l.split('|'),lv,city])}}
const rnd=n=>Math.random()*n|0, shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const newRoom=()=>({players:[],socks:new Map(),phase:'lobby',turn:0,own:{},log:[],dice:[]});
const R=newRoom();let emptyAt=0;
function reset(r,keep){Object.assign(r,{card:null,ev:[],phase:'lobby',turn:0,own:{},log:[],n:0,dice:[],quiz:null,auc:null,trade:null,players:keep.map(({key,name,look})=>({key,name,look,money:15000,pos:0,jail:0,ch:null}))})}
const look=a=>[12,10,12,6,2,12,8,10,8].map((n,i)=>{const v=a?.[i]|0;return v>=0&&v<n?v:0});
const say=(r,m)=>{r.log.unshift(m);r.n=(r.n||0)+1;r.log.length=Math.min(r.log.length,100)};
// เหตุการณ์สำหรับเอฟเฟคฝั่งหน้าจอ
let eid=0;
const fx=(r,k,s,who)=>{(r.ev||=[]).push({id:++eid,k,s,who});if(r.ev.length>12)r.ev.shift()};
const stat=p=>p.st||={ok:0,no:0,rent:0};
const cur=r=>r.players[r.turn];
const owned=(r,i)=>Object.keys(r.own).filter(s=>r.own[s].p===i).map(Number);
function finish(r,w,why){r.players.forEach(p=>{if(p.debt){p.money-=p.debt;p.debt=0}});r.phase='over';r.quiz=r.auc=r.trade=null;say(r,`${w.name} ชนะ (${why})`);r.why=why;fx(r,'win',null,w.name);
 const row=(p,i)=>({name:p.name,look:p.look,ch:p.ch,money:p.money,out:!!p.out,outAt:p.outAt||0,gems:gems(r,i),deeds:owned(r,i).length,ups:owned(r,i).reduce((t,s)=>t+(r.own[s].lv||0),0),value:owned(r,i).reduce((t,s)=>t+B[s].price,0),...stat(p),win:p===w});
 r.rank=r.players.map(row).sort((a,b)=>b.win-a.win||a.out-b.out||b.outAt-a.outAt||b.gems-a.gems||b.money-a.money)}
function bust(r,i){const p=r.players[i];if(p.out)return;p.out=true;p.outAt=(r.n||0)+1;owned(r,i).forEach(s=>delete r.own[s]);say(r,`${p.name} แพ้แล้ว`);fx(r,'out',null,p.name);
 const a=r.players.filter(p=>!p.out);if(a.length===1)finish(r,a[0],'เหลือคนเดียว')}
function pay(r,i,amt,to){const p=r.players[i];p.money-=amt;
 for(const s of owned(r,i)){if(p.money>=0)break;if(!r.own[s].m){r.own[s].m=true;p.money+=B[s].price/2;say(r,`${p.name} จำนอง ${B[s].n} ใช้หนี้`);fx(r,'mort',s,p.name)}}
 if(to!=null)r.players[to].money+=amt+Math.min(p.money,0);
 if(p.money<0)bust(r,i)}
// การ์ดล้มละลาย: ที่ดินราคาสูงสุด 1 แปลงหายไป (กลับเป็นของธนาคาร)
function seize(r,i){const p=r.players[i],lost=owned(r,i).sort((a,b)=>B[b].price-B[a].price).slice(0,1);
 lost.forEach(s=>delete r.own[s]);say(r,lost.length?`${p.name} ล้มละลาย เสีย ${lost.map(s=>B[s].n).join(' และ ')}`:`${p.name} ล้มละลาย แต่ไม่มีที่ดินให้เสีย`);fx(r,'bust',lost[0],p.name)}
function next(r){if(r.phase==='over')return;
 if(Date.now()>r.deadline){const a=r.players.map((p,i)=>[p,gems(r,i),p.money-(p.debt||0)]).filter(x=>!x[0].out).sort((a,b)=>b[1]-a[1]||b[2]-a[2]);return finish(r,a[0][0],'หมดเวลา เพชรมากสุด')}
 do r.turn=(r.turn+1)%r.players.length;while(cur(r).out);r.phase='roll';r.quiz=r.auc=r.trade=null}
function land(r,depth=0){const i=r.turn,p=cur(r),s=p.pos,x=B[s];if(p.out)return next(r);r.phase='end';
 if(x.type==='gojail'){p.pos=9;p.jail=1;say(r,`${p.name} เข้าคุก`);fx(r,'jail',s,p.name)}
 else if(x.type==='land'){const o=r.own[s];
  if(!o||(o.m&&o.p!==i))r.phase='offer';
  else if(o.p===i&&!o.m&&(o.lv||0)<2)r.phase='upgrade';
  else if(o.p!==i&&!o.m){let rent=x.price*0.3*(1+(o.lv||0));if(r.players[o.p].ch===1)rent*=1.25;rent=Math.round(rent/10)*10;say(r,`${p.name} จ่ายค่าเช่า ${rent} ให้ ${r.players[o.p].name}`);stat(r.players[o.p]).rent+=Math.min(rent,Math.max(0,p.money));fx(r,'rent',s,p.name);if(r.players[o.p].ch===1){r.players[o.p].money+=300;say(r,`${r.players[o.p].name} รับโบนัสเจ้าสัว +300`)}pay(r,i,rent,o.p)}}
 else if(x.type==='card'){const [t,v,k]=CARDS[rnd(CARDS.length)];r.card={id:++eid,by:i,s,t,v,k,n:p.name,shield:p.ch===5&&(v<0||k==='bust')};say(r,`${p.name} เปิดการ์ด: ${t}`);
  if(p.ch===5&&(v<0||k==='bust')){say(r,'หมอดูปัดเคราะห์ได้');fx(r,'shield',s,p.name);return}
  fx(r,k==='jail'?'jail':v<0?'bad':'card',s,p.name);
  if(k==='bust')seize(r,i);
  else if(k==='jail'){p.pos=9;p.jail=1}
  else if(k==='go'){p.pos=0;salary(r,p)}
  else if(k==='fwd'){if(!depth){move(r,p,v);return land(r,1)}}
  else if(k==='back'){if(!depth){p.pos=(p.pos+33)%36;return land(r,1)}}
  else if(k==='all'){for(let j=0;j<r.players.length;j++){if(p.out||r.phase==='over')break;if(j===i||r.players[j].out)continue;if(v>0)pay(r,j,v,i);else pay(r,i,-v,j)}}
  else{const amt=k==='per'?v*owned(r,i).length:v;if(amt<0)pay(r,i,-amt);else p.money+=amt}}
 if(p.out)next(r)}
function salary(r,p){p.laps=(p.laps||0)+1;const pick=a=>a[rnd(a.length)],cash=[500,1000,1500,2000,3000];let v=pick([...cash,'X2']),x=1;
 if(v==='X2'){x=2;v=pick(cash)}
 p.money+=(p.ch===2?3000:2000)+v*x;say(r,`${p.name} ผ่านจุดเริ่มต้น การ์ดสุ่มเงิน${x>1?' X2':''} +${v*x}`);fx(r,'salary',0,p.name);if(p.debt)forfeit(r,r.players.indexOf(p))}
// พ่อค้าไม่คืนเงินกู้ภายในรอบ: เสียที่ดินราคา 2,000 ขึ้นไปแปลงที่ถูกสุด 1 แปลง (ไม่มีถึง 2,000 เสียแปลงที่แพงสุด, ไม่มีที่ดินเลยหักเงินคืน)
function forfeit(r,i){const p=r.players[i],debt=p.debt,mine=owned(r,i).sort((a,b)=>B[a].price-B[b].price),s=mine.find(s=>B[s].price>=2000)??mine.at(-1);p.debt=0;
 if(s===undefined){say(r,`${p.name} ไม่คืนเงินกู้ ธนาคารหักเงิน ${debt}`);return pay(r,i,debt)}
 delete r.own[s];say(r,`${p.name} ไม่คืนเงินกู้ ธนาคารยึด ${B[s].n}`);fx(r,'forfeit',s,p.name)}
// โจรเดินผ่าน (หรือหยุดช่องเดียวกับ) ใคร ได้จากคนนั้น 100 (มีไม่ถึงก็ได้เท่าที่มี)
function pickpocket(r,p,n){if(p.ch!==3)return;let sum=0;
 for(const v of r.players){const d=(v.pos-p.pos+36)%36;if(v===p||v.out||d<1||d>n)continue;const g=Math.min(100,Math.max(0,v.money));if(!g)continue;v.money-=g;p.money+=g;sum+=g;say(r,`${p.name} ล้วงกระเป๋า ${v.name} ได้ ${g}`)}
 if(sum)fx(r,'pick',null,`${p.name} +${sum}`)}
const move=(r,p,n)=>{pickpocket(r,p,n);if(p.pos+n>=36)salary(r,p);p.pos=(p.pos+n)%36};
// เพชร: ติดจำนองไม่นับ, อัปเกรดได้เพิ่มระดับละ 1
const gems=(r,i)=>owned(r,i).reduce((t,s)=>t+(r.own[s].m?0:B[s].gem+(r.own[s].lv||0)),0);
function ask(r,kind,s,retry){const back=retry?retry.back:r.phase;const used=r.used||=new Set(),lv=r.diff||2,same=a=>a.filter(q=>+q[4]===lv),fresh=a=>a.filter(q=>!used.has(q[0]));
 // ใช้คำถามของเมืองนั้นกับคำถามทั่วไปของประเทศก่อน แล้วอีกเมืองในประเทศเดียวกัน ถ้าหมดจึงยืมข้อระดับเดียวกันจากประเทศอื่น
 const nat=fresh(same(QS[B[s].c]));let left=nat.filter(q=>!q[5]||q[5]===B[s].n);if(!left.length)left=nat;if(!left.length)left=fresh(same(QS.flat()));if(!left.length){same(QS.flat()).forEach(q=>used.delete(q[0]));left=same(QS.flat()).filter(q=>q[0]!==r.lastQ)}
  const q=left[rnd(left.length)];used.add(r.lastQ=q[0]);let o=q.slice(1,4).map((t,k)=>({t,ok:k===0}));if(cur(r).ch===4)o.splice(1+rnd(2),1);r.quiz={kind,s,q:q[0],lv:+q[4],o:shuffle(o),back,retry:!!retry,end:Date.now()+30e3};r.phase='quiz';
 const z=r.quiz;setTimeout(()=>{if(r.quiz===z){answer(r,false,true);send(r)}},30e3)}
// ตอบคำถาม (หมดเวลา = ตอบผิด) แล้วผู้เล่นยังต้องกดจบตาเอง
function answer(r,ok,late){const z=r.quiz,p=cur(r);r.quiz=null;r.phase=z.kind==='mort'?z.back:'end';stat(p)[ok?'ok':'no']++;say(r,late?`${p.name} หมดเวลา นับว่าตอบผิด`:`${p.name} ตอบ${ok?'ถูก':'ผิด'}`);fx(r,ok?'right':'wrong',z.s,p.name);
 if(!ok&&p.ch===4&&!z.retry){say(r,`${p.name} ได้แก้ตัว 1 ครั้ง คำถามใหม่`);return ask(r,z.kind,z.s,z)}
 if(!ok){if(z.kind==='up'){say(r,`${p.name} อัปเกรดไม่สำเร็จ เสีย 2000`);pay(r,r.turn,2000);if(p.out)next(r)}return}
 if(z.kind==='up'){const o=r.own[z.s];p.money-=B[z.s].price*0.3;o.lv=(o.lv||0)+1;say(r,`${p.name} อัปเกรด ${B[z.s].n} เป็นระดับ ${o.lv}`);fx(r,'upgrade',z.s,p.name)}
 else if(z.kind==='mort'){r.own[z.s].m=true;p.money+=B[z.s].price/2;fx(r,'mort',z.s,p.name)}else r.phase='choose'}
const price=(p,s)=>p.ch===0?B[s].price*0.8:B[s].price;
// ซื้อต่อที่ดินติดจำนอง ลด 10% (พ่อค้าลดต่ออีก 20%)
const rebuy=(p,s)=>Math.round(price(p,s)*0.9);
function closeAuction(r){const a=r.auc,left=r.players.map((p,i)=>i).filter(i=>!r.players[i].out&&!a.folded.includes(i));
 if(a.by!=null&&left.every(i=>i===a.by)){r.players[a.by].money-=a.bid;r.own[a.s]={p:a.by};say(r,`${r.players[a.by].name} ประมูล ${B[a.s].n} ได้ ${a.bid}`);fx(r,'buy',a.s,r.players[a.by].name)}
 else if(left.length)return;
 r.auc=null;r.phase='end'}
function act(r,i,m){const p=r.players[i];if(!p)return;
 if(m.t==='look'&&r.phase==='lobby'){p.look=look(m.look);return}
 if(m.t==='tolobby'&&i===0&&r.phase!=='lobby'){reset(r,r.players.filter(q=>r.socks.has(q.key)));return}
 if(m.t==='mins'&&r.phase==='lobby'&&i===0&&[30,45,60,90,120].includes(m.i)){r.minutes=m.i;return}
 if(r.phase==='lobby'&&i===0&&m.t==='ndice'&&[1,2].includes(m.i)){r.ndice=m.i;return}
 if(r.phase==='lobby'&&i===0&&m.t==='diff'&&[1,2,3].includes(m.i)){r.diff=m.i;return}
 if(m.t==='time'&&!['lobby','over'].includes(r.phase)&&i===0&&[10,-10].includes(m.i)){r.deadline=Math.max(Date.now()+60e3,Math.min(Date.now()+180*60e3,r.deadline+m.i*60e3));say(r,`${p.name} ${m.i>0?'เพิ่ม':'ลด'}เวลา 10 นาที`);return}
 if(m.t==='again'&&r.phase==='over'){reset(r,r.players.filter(q=>r.socks.has(q.key)));return}
 if(m.t==='start'&&r.phase==='lobby'&&i===0&&r.players.length>1){
  const chars=shuffle(CH.map((c,k)=>k));r.players.forEach((q,k)=>{q.ch=chars[k];say(r,`${q.name} สุ่มได้ ${CH[q.ch][0]}`)});
  const deck=shuffle(B.map((x,s)=>s).filter(s=>B[s].type==='land'));
  r.players.forEach((q,k)=>{deck.splice(0,1).forEach(s=>r.own[s]={p:k})});r.phase='roll';r.turn=rnd(r.players.length);r.deadline=Date.now()+(r.minutes||90)*60e3;say(r,'เริ่มเกม แจกโฉนดคนละ 1 ใบ');say(r,`สุ่มได้ ${cur(r).name} เริ่มก่อน`);return}
 if(r.phase==='lobby'||r.phase==='over'||p.out)return;
 if(m.t==='skip'&&!r.socks.has(cur(r).key)){if(r.auc)r.phase='end';next(r);return}
 // ต่อรองซื้อที่ดิน: ผลัดกันเสนอราคาจนฝ่ายหนึ่งตกลงหรือปฏิเสธ
 const price_ok=v=>Number.isInteger(v)&&v>=100&&v<=1e6;
 if(r.trade){const t=r.trade,seller=r.own[t.s]?.p,b=r.players[t.buyer];if(i!==t.buyer&&i!==seller)return;
  if(m.t==='reject'){say(r,`${p.name} ยกเลิกการต่อรอง ${B[t.s].n}`);r.trade=null}
  else if(i!==t.wait)return;
  else if(m.t==='counter'&&price_ok(m.price)){t.price=m.price;t.wait=i===seller?t.buyer:seller;say(r,`${p.name} ต่อรอง ${B[t.s].n} เป็น ${t.price}`)}
  else if(m.t==='accept'&&b.money>=t.price){b.money-=t.price;r.players[seller].money+=t.price;r.own[t.s].p=t.buyer;say(r,`${b.name} ซื้อ ${B[t.s].n} จาก ${r.players[seller].name} ราคา ${t.price}`);fx(r,'buy',t.s,b.name);r.trade=null}
  return}
 if(m.t==='offerDeal'&&i===r.turn&&['roll','end'].includes(r.phase)){const o=r.own[m.s];
  if(o&&o.p!==i&&price_ok(m.price)&&p.money>=m.price){r.trade={s:m.s,buyer:i,wait:o.p,price:m.price};say(r,`${p.name} ขอซื้อ ${B[m.s].n} จาก ${r.players[o.p].name} ราคา ${m.price}`)}return}
 if(r.auc){const a=r.auc;if(a.folded.includes(i))return;
  if(m.t==='bid'&&a.by!==i&&p.money>=a.bid+500){a.bid+=500;a.by=i}
  else if(m.t==='fold'&&a.by!==i)a.folded.push(i);else return;
  return closeAuction(r)}
 if(i!==r.turn)return;
 if(m.t==='steal'&&p.ch===3&&['roll','offer','upgrade','choose','end'].includes(r.phase)){const v=r.players[m.i],done=p.stolen||=[];
  if(v&&m.i!==i&&!v.out&&done.length<2&&!done.includes(m.i)){const g=Math.floor(Math.max(0,v.money)*0.2);v.money-=g;p.money+=g;done.push(m.i);say(r,`${p.name} ขโมยเงิน ${v.name} ${g}`);fx(r,'steal',null,p.name)}return}
 if(m.t==='borrow'&&p.ch===0&&['roll','offer','upgrade','choose','end'].includes(r.phase)){
  if(!p.debt&&p.loanLap!==(p.laps||0)){p.loanLap=p.laps||0;p.debt=2000;p.money+=2000;say(r,`${p.name} กู้เงินธนาคาร 2000`)}return}
 if(m.t==='repay'&&['roll','offer','upgrade','choose','end'].includes(r.phase)){
  if(p.debt&&p.money>=p.debt){p.money-=p.debt;say(r,`${p.name} คืนเงินกู้ ${p.debt}`);p.debt=0}return}
 if(m.t==='hop'&&p.ch===2&&r.phase==='roll'){
  if(!p.jail&&[1,2,3].includes(m.i)&&p.hopLap!==(p.laps||0)){p.hopLap=p.laps||0;r.dice=[];r.steps=m.i;r.seq=(r.seq||0)+1;say(r,`${p.name} เลือกเดิน ${m.i} ช่อง ไป ${B[(p.pos+m.i)%36].n}`);move(r,p,m.i);land(r)}return}
 if(m.t==='boost'&&p.ch===6&&['end','offer','choose','upgrade'].includes(r.phase)){
  if(!p.jail&&p.laps>=1&&p.boost!==p.laps){p.boost=p.laps;r.phase='roll';say(r,`${p.name} เหยียบคันเร่ง ทอยเพิ่ม!`);fx(r,'boost',null,p.name)}return}
 if(m.t==='roll'&&r.phase==='roll'){
  if(p.jail===2){const fine=500;p.jail=0;say(r,`${p.name} ออกจากคุก จ่าย ${fine}`);pay(r,i,fine);if(p.out)return next(r)}
  else if(p.jail===1){p.jail=2;say(r,`${p.name} หยุดพัก 1 ตา`);r.phase='end'}
  else{r.dice=r.ndice===1?[1+rnd(6)]:[1+rnd(6),1+rnd(6)];const sum=r.dice.reduce((a,b)=>a+b);r.seq=(r.seq||0)+1;say(r,`${p.name} ทอยได้ ${sum} เดินไป ${B[(p.pos+sum)%36].n}`);move(r,p,sum);land(r)}}
 else if(m.t==='buy'&&r.phase==='offer')ask(r,'buy',p.pos);
 else if(m.t==='upgrade'&&r.phase==='upgrade'&&p.money>=B[p.pos].price*0.3)ask(r,'up',p.pos);
 else if(m.t==='mort'&&['roll','end'].includes(r.phase)&&r.own[m.s]?.p===i&&!r.own[m.s].m)ask(r,'mort',m.s);
 else if(m.t==='redeem'&&['roll','end'].includes(r.phase)&&r.own[m.s]?.p===i&&r.own[m.s].m&&p.money>=B[m.s].price*0.6){p.money-=B[m.s].price*0.6;r.own[m.s].m=false;fx(r,'redeem',m.s,p.name)}
 else if(m.t==='answer'&&r.phase==='quiz')answer(r,!!r.quiz.o[m.i]?.ok)
 else if(m.t==='take'&&r.phase==='choose'){const s=p.pos,o=r.own[s],cost=o?rebuy(p,s):price(p,s);
   if(p.money<cost||(o&&(!o.m||o.p===i)))return;p.money-=cost;r.phase='end';
   if(o){const v=r.players[o.p];v.money+=cost-B[s].price/2;say(r,`${p.name} ซื้อ ${B[s].n} ต่อจาก ${v.name} ราคา ${cost}`);r.own[s]={p:i,lv:o.lv}}
   else{r.own[s]={p:i};say(r,`${p.name} ซื้อ ${B[s].n}`)}
   fx(r,'buy',s,p.name)}
 else if(m.t==='auction'&&r.phase==='choose'&&!r.own[p.pos]){r.auc={s:p.pos,bid:0,by:null,folded:[]};r.phase='auction';fx(r,'auction',p.pos,p.name)}
 else if(m.t==='end'&&['end','offer','choose','upgrade'].includes(r.phase))next(r)}
function send(r){for(const [key,ws] of r.socks){const you=r.players.findIndex(p=>p.key===key);
 ws.send(JSON.stringify({you,CH,B,phase:r.phase,turn:r.turn,own:r.own,ev:r.ev,card:r.card,cards:CARDS.map(c=>c[0]),log:r.log,n:r.n,trade:r.trade,minutes:r.minutes||90,ndice:r.ndice||2,diff:r.diff||2,dice:r.dice,steps:r.steps,seq:r.seq,auc:r.auc,deadline:r.deadline,
 rank:r.phase==='over'?r.rank:null,why:r.why,quiz:r.quiz&&{ms:r.quiz.end-Date.now(),q:r.quiz.q,lv:r.quiz.lv,o:r.quiz.o.map(o=>o.t)},players:r.players.map(({key,...p},i)=>({...p,gems:gems(r,i),on:r.socks.has(key)}))}))}}
const types={'/':['index.html','text/html'],'/bundle.js':['bundle.js','text/javascript'],'/logo.png':['logo.png','image/png'],'/bundle.css':['bundle.css','text/css']};
const server=http.createServer((q,s)=>{const u=q.url.split('?')[0].replace(/^\/\.proxy/,'');
 if(u==='/config'){s.setHeader('content-type','application/json');return s.end(JSON.stringify({id:process.env.DISCORD_CLIENT_ID||''}))}
 const f=types[u];if(!f){s.writeHead(404);return s.end()}s.setHeader('content-type',f[1]+';charset=utf-8');s.end(fs.readFileSync(new URL('./public/'+f[0],import.meta.url)))});
const wss=new WebSocketServer({server,maxPayload:65536});
// ตัดการเชื่อมต่อที่ตายแล้ว ไม่ให้ค้างเป็นหัวโต๊ะหรือค้างห้อง
setInterval(()=>wss.clients.forEach(c=>{if(!c.alive)return c.terminate();c.alive=false;c.ping()}),15000);
let vid=0;
wss.on('connection',ws=>{let r,key;ws.vid=++vid;ws.alive=true;ws.on('pong',()=>ws.alive=true);
 ws.on('message',(raw,bin)=>{try{
   if(bin){if(r)relayVoice(ws,raw,r.socks.values());return}
  const m=JSON.parse(raw);
  if(m.t==='join'&&!r){key=String(m.key);r=R;
   if(!r.socks.size&&(r.phase==='over'||Date.now()-emptyAt>60e3))reset(r,[]);
   if(!r.players.some(p=>p.key===key)){if(r.phase!=='lobby'||r.players.length>=7){ws.send(JSON.stringify({error:'ห้องเต็มหรือเกมกำลังเล่นอยู่'}));r=null;return ws.close()}
    r.players.push({key,name:String(m.name).slice(0,20)||'ผู้เล่น',money:15000,pos:0,jail:0,ch:null,look:look(m.look)})}
   const old=r.socks.get(key);r.socks.set(key,ws);if(old&&old!==ws)old.close(4000,'replaced')}
  else if(r)act(r,r.players.findIndex(p=>p.key===key),m);
  if(r)send(r)}catch(e){console.error(e)}});
 ws.on('close',()=>{if(r&&r.socks.get(key)===ws){r.socks.delete(key);if(r.phase==='lobby')r.players=r.players.filter(p=>p.key!==key);if(!r.socks.size)emptyAt=Date.now();send(r)}})});
server.listen(process.env.PORT||3000);
