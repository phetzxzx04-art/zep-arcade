# ZEP Arcade cabinet
## รันในเครื่อง (Node 18+ และ Python 3)
    pip install aiohttp
    cd games/werewolf && npm install && cd ../..
    node server.js        (Windows: ตั้ง PYTHON=python ก่อน)
เปิด http://localhost:3000
## ขึ้น Render
อัปโฟลเดอร์นี้ขึ้น GitHub > New Web Service > Runtime: Docker
ตัวแปรเดิม: CLIENT_ID, CLIENT_SECRET (UNO), DISCORD_CLIENT_ID (Werewolf)
ถ้าโดเมนเปลี่ยน แก้ Redirect /callback ใน Discord และ URL Mapping ของ Activity
