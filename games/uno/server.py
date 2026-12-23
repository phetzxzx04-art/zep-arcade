import asyncio, os, time
from aiohttp import WSMsgType, web
import auth
from uno import Game

TURN = 90
CATCH_DELAY = 3
CATCH_OPEN = 6  # หลังจากนี้ ถ้าคนอื่นเล่นต่อ จะจับไม่ได้แล้ว
IDLE_RESET = 600  # ห้องว่างเกิน 10 นาที เริ่มห้องรอใหม่
rooms = {}
vid = 0


class Room:
    def __init__(self):
        self.socks, self.names, self.game = {}, {}, None
        self.avatars = {}
        self.order, self.asks = [], {}  # ลำดับที่นั่ง / คำขอสลับ {คนถูกขอ: คนขอ}
        self.expo, self.expo_at, self.swap = None, 0, None
        self.caught, self.lock, self.empty_since = None, 0, 0
        self.log, self.deadline, self.timer = "รอเพื่อนเข้าห้อง", 0, None

    def lobby(self):
        return [q for q in self.order if q in self.socks]

    def state(self, p):
        g = self.game
        s = {"me": p, "names": self.names, "log": self.log, "host": next(iter(self.socks), None),
             "lobby": self.lobby(), "ask": self.asks.get(p) if self.asks.get(p) in self.socks else None, "avatars": self.avatars,
             "caught": self.caught, "swap": self.swap}
        if g:
            mine = p in g.hands
            s["game"] = {
                "players": [[q, len(g.hands[q]), g.scores[q]] for q in g.players],
                "turn": g.current, "dir": g.dir, "color": g.color, "top": g.top,
                "hand": sorted(g.hands[p]) if mine else [], "playable": g.playable(p),
                "drawn": bool(g.drawn) and g.current == p, "four": bool(g.pending) and g.current == p,
                "exposed": g.exposed, "stack": g.pending or 0, "winner": g.winner,
                "catchIn": max(0, int((self.expo_at + CATCH_DELAY - time.time()) * 1000)),
                "left": max(0, int(self.deadline - time.time()))}
        return s

    async def broadcast(self):
        now = self.game.exposed if self.game else None
        if now != self.expo:
            self.expo, self.expo_at = now, time.time()
        for p, ws in list(self.socks.items()):
            try:
                await ws.send_json(self.state(p))
            except ConnectionError:
                pass

    def restart_timer(self):
        if self.timer and self.timer is not asyncio.current_task():
            self.timer.cancel()
        self.deadline = time.time() + TURN
        self.timer = asyncio.create_task(self.countdown())

    async def countdown(self):
        await asyncio.sleep(TURN)
        if self.game and not self.game.winner:
            self.log = f"{self.names[self.game.current]} หมดเวลา"
            self.game.timeout()
            self.restart_timer()
            await self.broadcast()

    def act(self, p, m):
        g, a, who = self.game, m.get("a"), self.names[p]
        if a in ("swapask", "swapans"):
            if g:
                raise ValueError("สลับที่ได้เฉพาะในห้องรอ")
            if a == "swapask":
                to = m.get("to")
                if to not in self.socks or to == p:
                    raise ValueError("ไม่มีผู้เล่นคนนี้")
                self.asks = {k: q for k, q in self.asks.items() if q != p}
                self.asks[to] = p
                self.log = f"{who} ขอสลับที่กับ {self.names[to]}"
                return
            q = self.asks.pop(p, None)
            if q not in self.socks:
                raise ValueError("คำขอหมดอายุแล้ว")
            if m.get("ok"):
                i, j = self.order.index(p), self.order.index(q)
                self.order[i], self.order[j] = q, p
                self.log = f"{who} สลับที่กับ {self.names[q]} แล้ว"
            else:
                self.log = f"{who} ไม่ยอมสลับที่"
            return
        if a in ("start", "reset"):
            if p != next(iter(self.socks)) or (a == "start" and g and not g.winner):
                raise ValueError("เฉพาะเจ้าของห้อง")
            if a == "reset":
                self.game, self.log = None, "กลับห้องรอ"
                return
            if not 2 <= len(self.socks) <= 10:
                raise ValueError("ต้องมี 2-10 คน")
            self.expo = self.swap = None
            self.asks = {}
            if g and max(g.scores.values()) < 500 and set(g.players) == set(self.socks):
                g.new_round()
            else:
                self.game = Game(self.lobby())
            self.log = "แจกไพ่แล้ว"
            return self.restart_timer()
        if not g or g.winner or p not in g.hands:
            raise ValueError("ตอนนี้ทำไม่ได้")
        if time.time() < self.lock:
            raise ValueError("รอแป๊บ กำลังลงโทษคนลืม UNO")
        before = g.current
        if a in ("play", "draw", "accept", "challenge") and time.time() > self.expo_at + CATCH_OPEN:
            g.exposed = None
        if a == "play":
            g.play(p, tuple(m["card"]), m.get("color"))
            self.log = f"{who} ลงไพ่"
            if m["card"][1] == "swap" and not g.winner:
                self.swap = {"ids": [p, g.current], "id": time.time()}
                self.log = f"{who} สลับไพ่กับ {self.names[g.current]}"
        elif a == "draw":
            g.draw(p)
            self.log = f"{who} จั่วไพ่"
        elif a == "pass":
            g.pass_turn(p)
            self.log = f"{who} ผ่าน"
        elif a in ("accept", "challenge"):
            self.log = f"{who}: {g.resolve_four(p, a == 'challenge', m.get('color'))}"
        elif a == "uno":
            g.say_uno(p)
            self.log = f"{who} ตะโกน UNO!"
        elif a == "catch":
            if time.time() < self.expo_at + CATCH_DELAY:
                raise ValueError("รอ 3 วินาทีก่อนจับ")
            loser = g.catch(p)
            self.lock = time.time() + CATCH_DELAY
            self.caught = {"p": loser, "by": p, "id": self.lock}
            self.log = f"{who} จับได้! {self.names[loser]} จั่ว 2"
        if g.winner:
            self.timer.cancel()
            self.log = f"🏆 {self.names[g.winner]} " + ("ชนะทั้งเกม!" if g.scores[g.winner] >= 500 else "ชนะรอบนี้!")
        elif g.current != before:
            self.restart_timer()


async def socket(request):
    ws = web.WebSocketResponse(heartbeat=30)
    await ws.prepare(request)
    try:
        hello = await ws.receive_json()
        p, name = str(hello["id"])[:40], str(hello["name"]).strip()[:20] or "ผู้เล่น"
        key = str(hello["instance"])
        user = auth.read(hello.get("session") or request.cookies.get("session"))
        if user:
            p = "d:" + user["id"]
        elif p.startswith("d:"):  # กันคนปลอมเป็นบัญชี Discord คนอื่น
            raise ValueError("bad id")
    except (KeyError, TypeError, ValueError) as e:
        print("CONNECT ERROR:", repr(e), flush=True)
        await ws.close()
        return ws
    room = rooms.setdefault(key, Room())
    if not room.socks and room.empty_since and time.time() - room.empty_since > IDLE_RESET:
        if room.timer:
            room.timer.cancel()
        room.game, room.caught, room.log = None, None, "รอเพื่อนเข้าห้อง"
    room.names[p], room.socks[p] = name, ws
    if p not in room.order:
        room.order.append(p)
    av = hello.get("avatar")
    room.avatars[p] = [v if isinstance(v, int) and 0 <= v < 10 else 0 for v in av[:4]] if isinstance(av, list) else [0, 0, 0, 0]
    if user:
        look = room.avatars[p]  # [สีกรอบ, -, -, ของแต่ง]
        room.avatars[p] = {"img": user["avatar"], "look": look}
    await room.broadcast()
    global vid
    vid = (vid + 1) % 65536
    head = vid.to_bytes(2, "little")
    async for msg in ws:
        if msg.type == WSMsgType.BINARY:  # เสียงไมค์: ส่งต่อให้คนอื่นในห้อง
            if len(msg.data) <= 16384:
                for other in list(room.socks.values()):
                    if other is not ws:
                        try:
                            await other.send_bytes(head + msg.data)
                        except (ConnectionError, RuntimeError):
                            pass
            continue
        if msg.type != WSMsgType.TEXT:
            continue
        try:
            room.act(p, msg.json())
            await room.broadcast()
        except (ValueError, KeyError, TypeError) as e:
            await ws.send_json({"error": str(e)})
    if room.socks.get(p) is ws:
        del room.socks[p]
        if not room.socks:
            room.empty_since = time.time()
        await room.broadcast()
    return ws


async def index(_):
    return web.FileResponse("index.html")


async def voice_js(_):
    return web.FileResponse("voice.js", headers={"Content-Type": "text/javascript"})


async def config(_):
    return web.json_response({"id": auth.CID, "login": bool(auth.SECRET)})


async def sdk(_):
    return web.FileResponse("sdk.js", headers={"Content-Type": "text/javascript"})


@web.middleware
async def show_request(request, handler):
    print("REQUEST:", request.path, flush=True)
    return await handler(request)


app = web.Application(middlewares=[show_request])
app.add_routes([web.get("/", index), web.get("/sdk.js", sdk), web.get("/voice.js", voice_js), web.get("/config", config), web.get("/ws", socket)])
app.add_routes(auth.routes)
if __name__ == "__main__":
    web.run_app(app, host="0.0.0.0", port=int(os.environ.get("PORT", 8080)))
