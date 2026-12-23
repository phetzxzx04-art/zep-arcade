# ตั้งค่าล็อกอิน Discord

1. https://discord.com/developers/applications > เลือกแอป > OAuth2
2. Redirects > เพิ่ม https://<ชื่อเว็บของคุณ>.onrender.com/callback แล้วกด Save
3. Client Secret > Reset Secret แล้วคัดลอก
4. Render > Environment > เพิ่ม CLIENT_SECRET = ค่าที่คัดลอก (ห้ามใส่ในโค้ดหรือส่งให้ใคร)
5. Deploy ใหม่

ถ้าใช้โดเมนของตัวเอง ให้เพิ่ม PUBLIC_URL = https://โดเมนของคุณ และใช้โดเมนเดียวกันใน Redirects
ถ้าไม่ตั้ง CLIENT_SECRET ปุ่มล็อกอินจะไม่แสดง เกมเล่นได้แบบเดิม
