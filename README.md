# ZEP Arcade cabinet
## รันในเครื่อง (Node 18+ และ Python 3)
    pip install aiohttp
    cd games/werewolf && npm install && cd ../..
    cd games/cheese && npm install && npm run build && cd ../..
    cd games/deadlast && npm install && npm run build && cd ../..
    cd games/setthi && npm install && npm run build && cd ../..
    node server.js        (Windows: ตั้ง PYTHON=python ก่อน)
เปิด http://localhost:3000
## ขึ้น Render
อัปโฟลเดอร์นี้ขึ้น GitHub > New Web Service > Runtime: Docker
ตัวแปรเดิม: CLIENT_ID, CLIENT_SECRET (UNO), DISCORD_CLIENT_ID (Werewolf)
Cheese Thief ใช้ CLIENT_ID / CLIENT_SECRET ชุดเดียวกับ UNO ไม่ต้องเพิ่มตัวแปร
ถ้าโดเมนเปลี่ยน แก้ Redirect /callback ใน Discord และ URL Mapping ของ Activity


## ตู้ที่ 5: ZEP เศรษฐี และไมค์
เศรษฐีอยู่ที่ /setthi/ ใช้ CLIENT_ID ชุดเดียวกับ UNO
ทุกเกมมีปุ่มเปิดไมค์ (ส่งเสียงผ่าน WebSocket) ต้องใช้ HTTPS หรือ localhost
