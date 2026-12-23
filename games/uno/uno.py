"""กติกา UNO (ไม่เกี่ยวกับ Discord)  ไพ่ = (สี, ค่า) สี R Y G B หรือ W"""
import random

COLORS = "RYGB"
POINTS = {"skip": 20, "rev": 20, "+2": 20, "wild": 50, "swap": 40, "+4": 50}


def new_deck():
    d = []
    for c in COLORS:
        d.append((c, "0"))
        d += [(c, v) for v in [*"123456789", "skip", "rev", "+2"]] * 2
    d += [("W", "wild"), ("W", "+4"), ("W", "swap")] * 4
    random.shuffle(d)
    return d


class Game:
    def __init__(self, players):
        self.players = list(players)
        self.scores = {p: 0 for p in players}
        self.new_round()

    def new_round(self):
        self.deck = new_deck()
        self.hands = {p: [self.deck.pop() for _ in range(7)] for p in self.players}
        while self.deck[-1][1] in ("+4", "swap"):
            random.shuffle(self.deck)
        first = self.deck.pop()
        self.pile = [first]
        self.color = None if first[0] == "W" else first[0]
        self.turn, self.dir = 0, 1
        self.drawn = None      # ไพ่ที่เพิ่งจั่ว ลงได้เฉพาะใบนี้
        self.pending = None    # จำนวนไพ่ +4 ที่ซ้อนอยู่
        self.safe = set()      # คนที่พูด UNO แล้ว
        self.exposed = None    # คนที่ลืมพูด UNO
        self.winner = None
        if first[1] == "skip":
            self._next()
        elif first[1] == "+2":
            self.give(self.current, 2)
            self._next()
        elif first[1] == "rev":
            self.dir, self.turn = -1, len(self.players) - 1

    @property
    def current(self):
        return self.players[self.turn]

    @property
    def top(self):
        return self.pile[-1]

    def _next(self, steps=1):
        self.turn = (self.turn + self.dir * steps) % len(self.players)
        self.drawn = None

    def give(self, p, n):
        got = []
        for _ in range(n):
            if not self.deck:  # สับกองทิ้งกลับมาเป็นกองจั่ว
                self.deck, self.pile = self.pile[:-1], self.pile[-1:]
                random.shuffle(self.deck)
            if not self.deck:
                break
            got.append(self.deck.pop())
        self.hands[p] += got
        if got and self.exposed == p:
            self.exposed = None
        self.safe.discard(p)
        return got

    def can_play(self, card):
        return card[0] == "W" or self.color is None or card[0] == self.color or card[1] == self.top[1]

    def playable(self, p):
        if p != self.current or self.pending or self.winner:
            return []
        cards = [self.drawn] if self.drawn else self.hands[p]
        return [c for c in cards if self.can_play(c)]

    def play(self, p, card, color=None):
        if card not in self.playable(p):
            raise ValueError("ตอนนี้ลงไพ่ใบนี้ไม่ได้")
        if card[0] == "W" and color not in tuple(COLORS):
            raise ValueError("ต้องเลือกสี")
        self.hands[p].remove(card)
        self.pile.append(card)
        self.color = color if card[0] == "W" else card[0]
        left, v = len(self.hands[p]), card[1]
        if left == 1 and p not in self.safe:
            self.exposed = p
        if v == "rev":
            self.dir *= -1
        self._next()
        two = len(self.players) == 2
        if v == "skip" or (v == "rev" and two):
            self._next()
        elif v == "+2":
            self.give(self.current, 2)
            self._next()
        elif v == "swap" and left:  # สลับมือกับคนถัดไป
            q = self.current
            self.hands[p], self.hands[q] = self.hands[q], self.hands[p]
            self.safe -= {p, q}
            one = [x for x in (p, q) if len(self.hands[x]) == 1]
            if one:
                self.exposed = one[0]
            elif self.exposed in (p, q):
                self.exposed = None
        elif v == "+4":
            if left:
                self.pending = 4
            else:
                self.give(self.current, 4)
        if not left:
            self._win(p)

    def _win(self, p):
        self.winner = p
        self.scores[p] += sum(
            POINTS[c[1]] if c[1] in POINTS else int(c[1])
            for h in self.hands.values() for c in h)

    def resolve_four(self, p, challenge, color=None):
        if not self.pending or p != self.current:
            raise ValueError("ไม่ใช่สิทธิ์ของคุณ")
        total = self.pending
        if not challenge:
            self.pending = None
            self.give(p, total)
            self._next()
            return f"จั่ว {total} ใบ และข้ามตา"
        card = ("W", "+4")
        if card not in self.hands[p]:
            raise ValueError("ต้องมีไพ่ +4 ในมือถึงจะท้าได้")
        if color not in tuple(COLORS):
            raise ValueError("ต้องเลือกสี")
        self.hands[p].remove(card)
        self.pile.append(card)
        self.color, total, left = color, total + 4, len(self.hands[p])
        if left == 1 and p not in self.safe:
            self.exposed = p
        self._next()
        if left:
            self.pending = total
        else:
            self.pending = None
            self.give(self.current, total)
            self._win(p)
        return f"ท้า! ส่ง +{total} ต่อ"

    def draw(self, p):
        if p != self.current or self.pending or self.drawn:
            raise ValueError("ตอนนี้จั่วไม่ได้")
        got = self.give(p, 1)
        if got and self.can_play(got[0]):
            self.drawn = got[0]
        else:
            self._next()

    def pass_turn(self, p):
        if p != self.current or not self.drawn:
            raise ValueError("ต้องจั่วก่อนถึงจะผ่านได้")
        self._next()

    def say_uno(self, p):
        if self.exposed == p:
            self.exposed = None
        elif not (p == self.current and len(self.hands[p]) == 2 and (
                self.playable(p) or (self.pending and ("W", "+4") in self.hands[p]))):
            raise ValueError("ยังพูด UNO ไม่ได้")
        self.safe.add(p)

    def catch(self, p):
        who = self.exposed
        if not who or who == p:
            raise ValueError("ไม่มีใครให้จับ")
        self.exposed = None
        self.give(who, 2)
        return who

    def timeout(self):
        p = self.current
        if self.pending:
            self.resolve_four(p, False)
            return
        if not self.drawn:
            self.draw(p)
        if self.current == p:
            self._next()

    def remove(self, p):
        i, cur = self.players.index(p), self.current
        self.deck = self.hands.pop(p) + self.deck
        random.shuffle(self.deck)
        if p == cur:
            self._next()
            cur = self.current
        self.players.pop(i)
        self.turn = self.players.index(cur) if cur in self.players else 0
        if self.exposed == p:
            self.exposed = None
