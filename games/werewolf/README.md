# Werewolf (เว็บ + Discord Activity)

## เล่นบนเว็บ (ต้องมี Node.js 18+)
    npm install
    npm start
เปิด http://localhost:3000 แล้วให้เพื่อนใช้รหัสห้องเดียวกัน (อย่างน้อย 5 คน)
ทดสอบคนเดียวได้โดยเปิด 5 แท็บใหม่ (พิมพ์ URL เอง อย่าใช้ Duplicate tab)

## เล่นใน Discord
1. ออนไลน์เซิร์ฟเวอร์ให้มี HTTPS (โฮสต์ที่รองรับ WebSocket) หรือทดสอบด้วย `cloudflared tunnel --url http://localhost:3000`
2. สร้างแอปที่ https://discord.com/developers/applications
3. เมนู Activities > Settings: เปิด Enable Activities
4. Activities > URL Mappings: Prefix `/` Target เป็นโดเมนของคุณ (ไม่ต้องใส่ https://)
5. รันด้วย `DISCORD_CLIENT_ID=<Application ID> npm start`
6. เข้าห้องเสียง กดปุ่ม Activities แล้วเลือกแอปของคุณ

## กติกาที่ใช้
- คืนแรกไม่มีการฆ่า และวันแรกไม่มีการโหวต
- ต้องได้เสียงเกินครึ่งจึงเผา
- หมาป่าชนะเมื่อจำนวนเท่ากับหรือมากกว่าคนที่เหลือ
- ข้อมูลห้องอยู่ในหน่วยความจำ รีสตาร์ตเซิร์ฟเวอร์แล้วหาย
