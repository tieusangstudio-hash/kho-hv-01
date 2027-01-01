"""Send more while TISA Agent is working (0.206.0).

Before this, a message typed while a turn was running was silently dropped by the dashboard (and refused by the
server). Claude Code folds a message sent mid-turn into the work at its next step; Codex calls it "steer" (Enter) and
also has "queue" (Tab, runs after). TISA Agent does both, whatever brain is in use:

- A turn that can take input mid-way (Claude Code: after each tool call, through a PostToolUse hook; the API engines:
  before the next model round, appended to the last tool result) reads the pending messages at its next step.
- Anything not read by the end of the turn (a one-shot CLI engine, or the turn was already writing its final answer)
  runs as the next turn of the same chat, right after this one ends. Nothing is lost.

The owner's message is stored as a normal user message when it arrives; this module only holds it until a turn reads
it. In memory only: a restart loses pending notes, but their user messages are already in the chat history.
"""
from __future__ import annotations

import contextvars
import itertools
import threading
import time
from typing import Callable, Dict, List, Optional

MAX_PENDING = 10
MAX_CHARS = 8000

_CURRENT: contextvars.ContextVar[str] = contextvars.ContextVar("tisa_steer_sid", default="")


def note_for(texts: List[str], goal: bool = False, dap_ngay: bool = False) -> str:
    """The text a running turn reads: the owner's own words, fenced, and what to do with them. Model prompt: Vietnamese.

    `goal`: the turn is a round of a /goal (2026-11-16), so the message joins the goal instead of standing apart.
    `dap_ngay` (31/12/2026): the page can show an answer given mid-way as its own message (tisa_viec_chen.LocDap)."""
    if not texts:
        return ""
    body = "\n\n".join(f"<<<\n{t}\n>>>" for t in texts)
    goal_line = ("Đây là lời bổ sung cho mục tiêu đang theo đuổi (khối [MỤC TIÊU:] của lượt này): gộp nó vào điều "
                 "kiện mục tiêu, làm tiếp mục tiêu theo hướng đã chỉnh, và khi báo dòng TISA_GOAL thì tính cả phần "
                 "bổ sung này.\n") if goal else ""
    dau = ("\n\n[TISA Agent] Người dùng vừa gửi thêm "
           + ("một tin" if len(texts) == 1 else f"{len(texts)} tin")
           + " trong lúc bạn đang làm. Đây là lời của chính họ:\n" + body + "\n" + goal_line)
    if dap_ngay:
        from tisa_viec_chen import LOI_DAN
        return dau + LOI_DAN
    return (dau +
            "Nếu đó là sửa hướng hay bổ sung cho việc đang làm, áp dụng ngay từ bước kế tiếp. Nếu là một việc mới, "
            "độc lập, hãy nhận luôn: làm song song (giao việc nền hoặc sub-agent nếu có) hoặc làm ngay sau phần đang dở, "
            "rồi trả lời cả hai trong câu trả lời cuối. Đừng bỏ qua tin này.\n")


def followup_prompt(texts: List[str], nhuong: bool = False) -> str:
    """The message of the turn that runs the leftovers after a turn ended. Model prompt: Vietnamese.

    `nhuong` (31/12/2026): the owner cut the running turn short so this message goes first ("do this one now")."""
    body = "\n\n".join(texts)
    if nhuong:
        return ("[TISA Agent] Người dùng dừng việc bạn đang làm dở để bạn làm tin dưới đây trước. Làm tin này ngay, đừng tự quay lại việc cũ. "
                "Làm xong thì nhắc một câu việc trước còn dở tới đâu, để họ nhắn làm tiếp nếu cần:\n\n" + body)
    if len(texts) == 1:
        return ("[TISA Agent] Tin dưới đây người dùng gửi trong lúc lượt trước còn đang chạy; lượt trước đã xong. "
                "Giờ làm theo tin này:\n\n" + body)
    return (f"[TISA Agent] {len(texts)} tin dưới đây người dùng gửi trong lúc lượt trước còn đang chạy; lượt trước đã xong. "
            "Giờ làm theo các tin này, theo đúng thứ tự:\n\n" + body)


class SteerInbox:
    def __init__(self, clock: Callable[[], float] = time.time):
        self._lock = threading.Lock()
        self._pending: Dict[str, List[dict]] = {}
        self._live: Dict[str, bool] = {}
        self._tags: Dict[str, str] = {}
        self._ids = itertools.count(1)
        self._clock = clock
        self.on_read: Optional[Callable[[str, List[int]], None]] = None
        # Per-turn: where a read message is written into the chat history (0.213.0, chat channels). The web dashboard
        # stores the owner's message when it arrives; a channel turn only knows its stored session once it has started.
        self._sinks: Dict[str, Callable[[List[str]], None]] = {}
        # Per-turn: who hears which held messages the turn read (2026-12-06, the inbox agent panel's own stream).
        self._watchers: Dict[str, Callable[[List[int]], None]] = {}
        # Turns whose page shows a mid-way answer as its own message (31/12/2026, the dashboard chat).
        self._dap: set = set()

    # -- one turn's lifetime --
    def open(self, sid: str, tag: str = "") -> contextvars.Token:
        """A turn of this chat starts: it can take input mid-way until an engine says otherwise (set_live)."""
        with self._lock:
            self._live[sid] = True
            if tag:
                self._tags[tag] = sid
        return _CURRENT.set(sid)

    def dap_ngay(self, sid: str) -> None:
        """The turn of `sid` may answer a held message mid-way inside a [DAP_NGAY] block (tisa_viec_chen)."""
        with self._lock:
            if sid in self._live:
                self._dap.add(sid)

    def attach_tag(self, sid: str, tag: str) -> None:
        """Name the engine tag of the turn of `sid` once the engine is built (a Team step, 18/11/2026): the Claude Code
        hook finds the turn by its tag. Forgotten when the turn closes."""
        with self._lock:
            if sid in self._live and tag:
                self._tags[tag] = sid

    def has_tag(self, tag: str) -> bool:
        with self._lock:
            return bool(tag) and self._tags.get(tag, "") in self._live

    def set_live(self, sid: str, live: bool) -> None:
        with self._lock:
            if sid in self._live:
                self._live[sid] = bool(live)

    def close(self, sid: str, tag: str = "", token: Optional[contextvars.Token] = None) -> List[dict]:
        """The turn ended: returns what it never read (to run as the next turn) and forgets the turn."""
        with self._lock:
            self._live.pop(sid, None)
            self._sinks.pop(sid, None)
            self._watchers.pop(sid, None)
            self._dap.discard(sid)
            if tag:
                self._tags.pop(tag, None)
            for t in [t for t, s in self._tags.items() if s == sid]:
                self._tags.pop(t, None)   # tags attached later (attach_tag)
            # A message sent to a /goal round (put goal=True) is never returned: the dashboard folds it into the
            # goal's next round, so running it as its own turn would do it twice and race that round.
            left = [i for i in self._pending.pop(sid, []) if not i.get("goal")]
        if token is not None:
            try:
                _CURRENT.reset(token)
            except ValueError:
                pass
        return left

    def set_sink(self, sid: str, sink: Optional[Callable[[List[str]], None]]) -> None:
        """While the turn of `sid` runs, `sink(texts)` gets every message it reads (0.213.0)."""
        with self._lock:
            if sid in self._live and sink is not None:
                self._sinks[sid] = sink

    def watch(self, sid: str, fn: Optional[Callable[[List[int]], None]]) -> None:
        """While the turn of `sid` runs, `fn(ids)` hears the ids of the held messages it reads. Called from whatever
        thread the engine reads in; forgotten when the turn closes."""
        with self._lock:
            if sid in self._live and fn is not None:
                self._watchers[sid] = fn

    def drop(self, sid: str) -> List[dict]:
        """Forget what is waiting for the turn of `sid` without ending it (a /stop on a chat channel)."""
        with self._lock:
            return self._pending.pop(sid, [])

    def requeue(self, sid: str, items: List[dict]) -> bool:
        """Put back messages an engine took but could not hand over (Codex refused a steer because its turn had just
        ended): ahead of anything newer, so the next turn runs them in order. False once the turn is over."""
        with self._lock:
            if sid not in self._live or not items:
                return False
            self._pending[sid] = list(items) + self._pending.get(sid, [])
            return True

    def running(self, sid: str) -> bool:
        with self._lock:
            return sid in self._live

    def live(self, sid: str) -> bool:
        with self._lock:
            return bool(self._live.get(sid))

    # -- the owner sends --
    def put(self, sid: str, text: str, goal: bool = False, nhe: bool = False) -> Optional[dict]:
        """Hold one message for the running turn of `sid`. None when no turn is running or too many are waiting.

        `goal`: typed while a /goal runs; the turn reads it as part of the goal and it never becomes its own turn.
        `nhe` (31/12/2026): a note for the turn's knowledge (a question already answered on the side), not a message to
        act on: nobody is told it was read, and `close` hands it back marked so it never starts a turn."""
        text = str(text or "").strip()[:MAX_CHARS]
        if not text:
            return None
        with self._lock:
            if sid not in self._live:
                return None
            q = self._pending.setdefault(sid, [])
            if len(q) >= MAX_PENDING:
                return None
            item = {"id": next(self._ids), "text": text, "at": self._clock()}
            if goal:
                item["goal"] = True
            if nhe:
                item["nhe"] = True
            q.append(item)
            return dict(item)

    def unread(self, sid: str, item_id: int) -> bool:
        """True while message `item_id` still waits for a turn of `sid` to read it (V3.53: the watcher tells the owner when it waits too long)."""
        with self._lock:
            return any(i.get("id") == item_id for i in self._pending.get(sid, []))

    def moi_toi(self, sid: str, tu: float) -> bool:
        """01/01/2027: a message of the owner reached the running turn of `sid` after `tu` and the turn can read it at its
        next step. A tool that stands still (tisa_browser wait_user) returns early on it, so the owner gets an answer."""
        with self._lock:
            return bool(self._live.get(sid)) and any(not i.get("nhe") and i.get("at", 0) > tu for i in self._pending.get(sid, []))

    # -- a running turn reads --
    def take(self, sid: str) -> List[dict]:
        with self._lock:
            items = self._pending.pop(sid, [])
            that = [i for i in items if not i.get("nhe")]      # messages; notes are only read
            sink = self._sinks.get(sid) if that else None
            watcher = self._watchers.get(sid) if that else None
        if sink is not None:
            try:
                sink([i["text"] for i in that])
            except Exception:
                pass
        if watcher is not None:
            try:
                watcher([i["id"] for i in that])
            except Exception:
                pass
        if that and self.on_read:
            try:
                self.on_read(sid, [i["id"] for i in that])
            except Exception:
                pass
        return items

    def take_note(self, sid: str) -> str:
        if not sid:
            return ""
        return self.note_of(sid, self.take(sid))

    def note_of(self, sid: str, items: List[dict]) -> str:
        """The text for what `take` returned: the notes first, then the owner's messages."""
        nhe = [i["text"] for i in items if i.get("nhe")]
        that = [i for i in items if not i.get("nhe")]
        with self._lock:
            dap = sid in self._dap
        ra = note_for([i["text"] for i in that], goal=any(i.get("goal") for i in that), dap_ngay=dap)
        if nhe:
            from tisa_viec_chen import khoi_ghi_chu
            ra = "\n\n" + khoi_ghi_chu(nhe) + "\n" + ra
        return ra

    def take_note_current(self) -> str:
        """For the API engines' tool loops: the note for the chat turn running in this context, "" outside one."""
        return self.take_note(_CURRENT.get())

    def take_note_for_tag(self, tag: str) -> str:
        """For the Claude Code hook: the engine knows its turn tag, not the chat id."""
        with self._lock:
            sid = self._tags.get(tag or "", "")
        return self.take_note(sid)


def current_sid() -> str:
    """The chat whose turn runs in this context ("" outside one)."""
    return _CURRENT.get()


INBOX = SteerInbox()
