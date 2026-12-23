"""ล็อกอินด้วย Discord (OAuth2) + รูปโปรไฟล์"""
import base64, hashlib, hmac, json, os, re, secrets, time
from urllib.parse import urlencode

from aiohttp import ClientError, ClientSession, ClientTimeout, web

CID = os.environ.get("CLIENT_ID", "1576784034892087337").strip()
SECRET = os.environ.get("CLIENT_SECRET", "").strip()  # ไม่ตั้ง = ปิดล็อกอิน เล่นแบบเดิมได้
KEY = (os.environ.get("SESSION_SECRET") or SECRET or secrets.token_hex(32)).encode()
BASE = (os.environ.get("PUBLIC_URL") or os.environ.get("RENDER_EXTERNAL_URL") or "").strip().rstrip("/")
API = "https://discord.com/api/v10"
CDN = "https://cdn.discordapp.com"
HEADERS = {"User-Agent": "DiscordBot (https://github.com/zep-uno, 1.0)"}
AGE = 30 * 86400
pictures = {}  # แคชรูป จะได้ไม่ต้องโหลดจาก Discord ซ้ำ


def sign(user):
    body = base64.urlsafe_b64encode(json.dumps({**user, "exp": int(time.time()) + AGE}).encode()).decode()
    return body + "." + hmac.new(KEY, body.encode(), hashlib.sha256).hexdigest()


def read(token):
    """คืนข้อมูลผู้ใช้ ถ้า token ถูกต้องและยังไม่หมดอายุ"""
    try:
        body, mac = str(token).split(".")
        if not hmac.compare_digest(mac.encode(), hmac.new(KEY, body.encode(), hashlib.sha256).hexdigest().encode()):
            return None
        user = json.loads(base64.urlsafe_b64decode(body))
        return user if user["exp"] > time.time() else None
    except (ValueError, KeyError, TypeError):
        return None


def base_url(request):
    return BASE or f"{request.headers.get('X-Forwarded-Proto', request.scheme)}://{request.host}"


async def fetch_user(code, redirect_uri=None):
    form = {"client_id": CID, "client_secret": SECRET, "grant_type": "authorization_code", "code": code}
    if redirect_uri:
        form["redirect_uri"] = redirect_uri
    async with ClientSession(headers=HEADERS, timeout=ClientTimeout(total=10), raise_for_status=True) as http:
        async with http.post(API + "/oauth2/token", data=form) as r:
            token = (await r.json())["access_token"]
        async with http.get(API + "/users/@me", headers={"Authorization": "Bearer " + token}) as r:
            u = await r.json()
    uid, pic = str(u["id"]), u.get("avatar") or "default"
    return {"id": uid, "name": (u.get("global_name") or u["username"])[:20], "avatar": f"/avatar/{uid}/{pic}"}


async def login(request):
    if not SECRET:
        raise web.HTTPNotFound(text="ยังไม่ได้ตั้งค่า CLIENT_SECRET")
    state = secrets.token_urlsafe(16)
    url = "https://discord.com/oauth2/authorize?" + urlencode({
        "client_id": CID, "response_type": "code", "scope": "identify",
        "redirect_uri": base_url(request) + "/callback", "state": state})
    res = web.HTTPFound(url)
    res.set_cookie("oauth", f"{state}|{request.query.get('room', 'main')[:40].encode().hex()}", max_age=600,
                   httponly=True, samesite="Lax", secure=base_url(request).startswith("https"))
    raise res


async def callback(request):
    state, _, room = request.cookies.get("oauth", "").partition("|")
    if not state or request.query.get("state") != state:
        raise web.HTTPBadRequest(text="ลิงก์ล็อกอินหมดอายุ กลับไปหน้าเกมแล้วลองใหม่")
    res = web.HTTPFound("/uno/?" + urlencode({"room": bytes.fromhex(room).decode(errors="ignore") or "main"}))
    res.del_cookie("oauth")
    if "code" in request.query:  # ถ้ากดยกเลิกจะไม่มี code ก็กลับไปเล่นแบบไม่ล็อกอิน
        try:
            user = await fetch_user(request.query["code"], base_url(request) + "/callback")
        except (ClientError, TimeoutError, KeyError) as e:
            print("LOGIN ERROR:", type(e).__name__, getattr(e, "status", ""), flush=True)
            raise web.HTTPBadGateway(text="ล็อกอินไม่สำเร็จ กลับไปหน้าเกมแล้วลองใหม่")
        res.set_cookie("session", sign(user), max_age=AGE, httponly=True, samesite="Lax",
                       secure=base_url(request).startswith("https"))
    raise res


async def token(request):
    """สำหรับ Discord Activity: แลก code เป็น session"""
    if not SECRET:
        raise web.HTTPNotFound()
    try:
        user = await fetch_user(str((await request.json())["code"]))
    except (ClientError, TimeoutError, KeyError, ValueError, TypeError) as e:
        print("LOGIN ERROR:", type(e).__name__, getattr(e, "status", ""), flush=True)
        raise web.HTTPBadRequest(text="login failed")
    return web.json_response({"session": sign(user), "user": user})


async def me(request):
    return web.json_response({"user": read(request.cookies.get("session"))})


async def logout(request):
    res = web.HTTPFound("/uno/?" + urlencode({"room": request.query.get("room", "main")}))
    res.del_cookie("session")
    raise res


async def avatar(request):
    """ส่งรูปผ่านเซิร์ฟเวอร์เรา จะได้ไม่โดน Discord Activity บล็อก"""
    uid, pic = request.match_info["uid"], request.match_info["pic"]
    if not re.fullmatch(r"\d{1,20}", uid) or not re.fullmatch(r"default|(a_)?[0-9a-f]{32}", pic):
        raise web.HTTPNotFound()
    path = f"/embed/avatars/{(int(uid) >> 22) % 6}.png" if pic == "default" else f"/avatars/{uid}/{pic}.png?size=128"
    data = pictures.get(path)
    if data is None:
        try:
            async with ClientSession(headers=HEADERS, timeout=ClientTimeout(total=10), raise_for_status=True) as http:
                async with http.get(CDN + path) as r:
                    data = await r.read()
        except (ClientError, TimeoutError):
            raise web.HTTPNotFound()
        if len(pictures) >= 500:
            pictures.clear()
        pictures[path] = data
    return web.Response(body=data, content_type="image/png", headers={"Cache-Control": "public, max-age=86400"})


routes = [web.get("/login", login), web.get("/callback", callback), web.post("/token", token),
          web.get("/me", me), web.get("/logout", logout), web.get("/avatar/{uid}/{pic}", avatar)]
