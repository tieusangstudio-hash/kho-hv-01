"""Vòng đời chat web độc lập với vòng đời WebSocket.

Một lượt chat là job của server. WebSocket chỉ là subscriber để nhận sự kiện,
vì vậy đóng/F5 tab không được phép huỷ job đang chạy.
"""
from __future__ import annotations

import asyncio
import time
from collections import deque
from dataclasses import dataclass, field
from typing import Awaitable, Callable, Dict, Optional


Writer = Callable[[dict], Awaitable[None]]

# Fan-out to open pages (0.194.0). Before, `publish` awaited EVERY page's send. A page whose socket died without closing
# (phone asleep, Wi-Fi gone, a tab the browser froze) blocks its send until TCP gives up, and with it the running turn
# and every other page. Now a send that takes longer than SEND_WAIT_S keeps going in the background, later events for
# that page wait in its own backlog (order kept), and a page stuck past STUCK_S or BACKLOG_MAX events is dropped: its
# socket is closed and the page reconnects and resyncs from `hello`.
SEND_WAIT_S = 2.0
STUCK_S = 20.0
BACKLOG_MAX = 500


def _xep_hang(backlog: deque, event: dict) -> None:
    """Queue `event` behind a busy page, folding a `stream` piece into the stream piece right before it (0.444.1).

    Since 0.438.4-0.438.6 every engine streams its answer a few characters per event. A page that falls behind (a phone,
    a slow laptop busy drawing) used to queue one event per piece, hit BACKLOG_MAX within seconds and get dropped, then
    reconnect and fall behind again (VPS users, 2026-11-03: "Reconnecting", a frozen machine). Two queued pieces of the
    same answer carry the same fields apart from `content`, so the page loses nothing when they travel as one event.
    The queued event is replaced by a copy, never edited: the same dict may sit in another page's backlog."""
    if event.get("type") == "stream" and backlog:
        last = backlog[-1]
        if (isinstance(last, dict) and last.get("type") == "stream"
                and {k: v for k, v in last.items() if k != "content"} == {k: v for k, v in event.items() if k != "content"}):
            backlog[-1] = {**last, "content": str(last.get("content") or "") + str(event.get("content") or "")}
            return
    backlog.append(event)


@dataclass
class _Client:
    writer: Writer
    on_drop: Optional[Callable[[], None]] = None
    pending: Optional[asyncio.Future] = None
    since: float = 0.0
    backlog: deque = field(default_factory=deque)
    cua: str = ""           # the browser window behind this socket: the same across reconnects


@dataclass
class ChatJob:
    task: asyncio.Task
    tag: str
    text: str = ""
    runtime_task_id: str = ""
    runtime_step_id: str = ""
    born: float = 0.0       # giờ bắt đầu (epoch)
    tool: str = ""          # công cụ gần nhất lượt gọi (sự kiện tool_call), để báo tiến độ
    tool_at: float = 0.0
    last: float = 0.0       # lần cuối có sự kiện nào của phiên này (epoch), để biết lượt đứng im bao lâu
    # When the job was registered, and whether Stop cancelled it (cancel_session, cancel_matching). Both live and go
    # with the job: whoever holds the job (a message queued behind it, the Stop handler) reads them, nothing is kept
    # per session once the job is gone.
    started: float = field(default_factory=time.time)
    stopped: bool = False
    # 31/12/2026: cut short so a waiting message runs first ("do this one now"). Not `stopped`: that message must run.
    nhuong: bool = False
    im: bool = False        # stopped by a message that gets its own reply: no "Stopped this turn." line
    viec: str = ""          # the owner's words this turn answers
    # What the turn has done lately, for an answer given on the side while it works (tisa_viec_chen.nhat_ky).
    buoc: deque = field(default_factory=lambda: deque(maxlen=14))   # (epoch, "tool: detail")
    ke_hoach: list = field(default_factory=list)                    # [{"text", "status"}], see turn_plan.py


def _ghi_buoc(job: ChatJob, event: dict) -> None:
    """Keep the step and the plan of a tool call on the job. Reads what the frame already carries; never raises."""
    try:
        chi_tiet = " ".join(str(event.get("detail") or "").split())[:160]
        ten = str(event.get("tool") or "")[:60]
        op = event.get("plan")
        if not isinstance(op, dict):
            job.buoc.append((job.last, f"{ten}: {chi_tiet}" if chi_tiet else ten))
        elif op.get("op") == "set":
            job.ke_hoach = [dict(x) for x in op.get("items") or [] if isinstance(x, dict)][:30]
        elif op.get("op") == "add":
            job.ke_hoach = (job.ke_hoach + [{"text": str(op.get("text") or ""), "status": "pending"}])[:30]
        elif op.get("op") == "update":
            i = int(str(op.get("id") or "0").strip("# ") or 0) - 1
            if 0 <= i < len(job.ke_hoach):
                job.ke_hoach[i].update({k: op[k] for k in ("status", "text") if op.get(k)})
    except Exception:  # noqa: BLE001 - a progress note must never break a turn
        pass


class ChatRuntime:
    """Registry in-memory cho job chat và các kết nối đang xem."""

    # 16/11/2026: `on_finish(session_id)` is called once a registered job is over, however it ended (answer, error,
    # Stop, cancel). The host uses it to close the turn's row in turn_ledger.py. Never raises into the runtime.
    on_finish: Optional[Callable[[str], None]] = None
    # `on_start(session_id, turn)`: a job was registered together with the question it answers (`turn=` of
    # register_job: user_mid, user_message, user_text, brain). The host writes the row that `on_finish` closes.
    on_start: Optional[Callable[[str, dict], None]] = None

    def __init__(self) -> None:
        self._clients: Dict[str, _Client] = {}
        self._jobs: Dict[str, ChatJob] = {}
        self._loa: Dict[str, str] = {}      # session -> the window that talks with it, see giu_loa

    def add_client(self, client_id: str, writer: Writer, on_drop: Optional[Callable[[], None]] = None, cua: str = "") -> None:
        """`on_drop()` closes the page's socket when the runtime gives up on it (stuck sends)."""
        self._clients[client_id] = _Client(writer, on_drop, cua=cua or client_id)

    def giu_loa(self, session_id: str, cua: str) -> None:
        """The window that just SPOKE in this chat is the one that reads its answers aloud (01/01/2027).

        Owner: "two voices answer, a man first, then a woman repeats the same sentence three seconds later". Every open
        window of the same chat with its speaker on used to read the answer, each with its own voice."""
        if session_id and cua:
            self._loa.pop(session_id, None)
            self._loa[session_id] = cua
            while len(self._loa) > 300:
                self._loa.pop(next(iter(self._loa)))

    def _im_loa(self, session_id: str, event: dict) -> tuple:
        """(window that reads this event, the same event with the speaker off for the others), ("", None) when anyone may read."""
        loa = self._loa.get(session_id, "") if event.get("type") in ("stream", "response", "push") else ""
        if not loa or event.get("tts") is False or not any(c.cua == loa for c in self._clients.values()):
            return "", None
        return loa, {**event, "tts": False}

    def remove_client(self, client_id: str) -> None:
        c = self._clients.pop(client_id, None)
        if c is not None:
            c.backlog.clear()
            if c.pending is not None and not c.pending.done():
                c.pending.cancel()

    def _drop(self, client_id: str, c: _Client) -> None:
        if self._clients.get(client_id) is not c:
            return
        self.remove_client(client_id)
        if c.on_drop is not None:
            try:
                c.on_drop()
            except Exception:  # noqa: BLE001 - the page is gone either way
                pass

    def _send(self, client_id: str, c: _Client, event: dict) -> asyncio.Future:
        loop = asyncio.get_running_loop()
        fut = asyncio.ensure_future(c.writer(event))
        c.pending, c.since = fut, loop.time()

        def _next(f: asyncio.Future, cid=client_id, cl=c) -> None:
            if not f.cancelled():
                f.exception()   # retrieved: a dead socket's error must not be logged as "never retrieved"
            if self._clients.get(cid) is not cl or cl.pending is not f:
                return
            cl.pending = None
            if cl.backlog:
                self._send(cid, cl, cl.backlog.popleft())
        fut.add_done_callback(_next)
        return fut

    def register_job(self, session_id: str, task: asyncio.Task, tag: str,
                     runtime_task_id: str = "", runtime_step_id: str = "", turn: Optional[dict] = None) -> None:
        self._jobs[session_id] = ChatJob(
            task=task, tag=tag,
            runtime_task_id=runtime_task_id, runtime_step_id=runtime_step_id,
            born=time.time(), last=time.time(),
        )
        # Before the task can run (no await since it was created), so the row exists before the job can end.
        if turn is not None and self.on_start is not None:
            try:
                self.on_start(session_id, turn)
            except Exception:  # noqa: BLE001 - bookkeeping must not keep a turn from starting
                pass
        task.add_done_callback(lambda done, sid=session_id: self._job_over(sid, done))

    def _job_over(self, session_id: str, task: asyncio.Task) -> None:
        """A job is over. Skipped when a NEWER job of the same session is already registered: its row in the ledger
        belongs to that newer turn, and the old turn must not close it."""
        job = self._jobs.get(session_id)
        if job is not None and job.task is not task and not job.task.done():
            return
        if self.on_finish is not None:
            try:
                self.on_finish(session_id)
            except Exception:  # noqa: BLE001 - bookkeeping must not break the loop's callbacks
                pass

    def get_job(self, session_id: str) -> Optional[ChatJob]:
        job = self._jobs.get(session_id)
        if job and job.task.done():
            self._jobs.pop(session_id, None)
            return None
        return job

    def timing(self, session_id: str) -> Optional[tuple]:
        """(tuổi lượt, đã im bao lâu) tính bằng giây; None khi phiên không có lượt đang chạy."""
        job = self.get_job(session_id)
        if not job or not job.born:
            return None
        now = time.time()
        return (now - job.born, now - (job.last or job.born))

    def hoat_dong(self, session_id: str) -> Optional[tuple]:
        """(tên công cụ gần nhất, cách đây bao nhiêu giây) hoặc None."""
        job = self.get_job(session_id)
        if not job or not job.tool:
            return None
        return (job.tool, time.time() - job.tool_at)

    def finish_job(self, session_id: str, task: asyncio.Task) -> None:
        """Không để callback của job cũ xoá nhầm job mới cùng session."""
        job = self._jobs.get(session_id)
        if job and job.task is task:
            self._jobs.pop(session_id, None)

    def cancel_session(self, session_id: str, nhuong: bool = False) -> Optional[str]:
        """`nhuong`: the turn makes way for a message waiting behind it, which then runs (see ChatJob.nhuong)."""
        job = self.get_job(session_id)
        if not job:
            return None
        if nhuong:
            job.nhuong = True
        else:
            job.stopped = True
        if not job.task.done():
            job.task.cancel()
        return job.tag

    def cancel_matching(self, tag_prefix: str) -> list[str]:
        """Huỷ asyncio job theo prefix; trả tag để caller giết subprocess."""
        tags: list[str] = []
        for job in list(self._jobs.values()):
            if not job.tag.startswith(tag_prefix):
                continue
            tags.append(job.tag)
            job.stopped = True
            if not job.task.done():
                job.task.cancel()
            # Giữ entry tới finally của job để client vẫn nhận turn_done.
        return tags

    def snapshot(self) -> list[dict]:
        out = []
        for session_id in list(self._jobs):
            job = self.get_job(session_id)
            if job:
                item = {"session_id": session_id, "text": job.text}
                if job.runtime_task_id:
                    item["task_id"] = job.runtime_task_id
                if job.runtime_step_id:
                    item["step_id"] = job.runtime_step_id
                out.append(item)
        return out

    async def publish(self, event: dict) -> None:
        """Cập nhật snapshot rồi fan-out; writer tự nuốt lỗi socket đã chết."""
        session_id = str(event.get("session_id") or "")
        job = self.get_job(session_id) if session_id else None
        if job:
            job.last = time.time()
            kind = event.get("type")
            if kind == "tool_call":
                job.tool, job.tool_at = str(event.get("tool") or "")[:80], job.last
                _ghi_buoc(job, event)
            if kind == "stream":
                job.text += str(event.get("content") or "")
            elif kind == "response":
                job.text = str(event.get("content") or job.text)

        if not self._clients:
            return
        now = asyncio.get_running_loop().time()
        sends = []
        goi = event
        loa, im = self._im_loa(session_id, event)
        for cid, c in list(self._clients.items()):
            event = im if loa and c.cua != loa else goi
            if c.pending is not None or c.backlog:
                # This page is still busy with an earlier event (`pending` clears only once the next one is taken
                # from the backlog, so order holds): queue behind it, or give up on it.
                if (not c.pending.done() and now - c.since > STUCK_S) or len(c.backlog) >= BACKLOG_MAX:
                    self._drop(cid, c)
                else:
                    _xep_hang(c.backlog, event)
                continue
            sends.append(self._send(cid, c, event))
        if sends:
            # Healthy pages finish well inside the wait, so a caller still sees its event delivered when this returns.
            await asyncio.wait(sends, timeout=SEND_WAIT_S)
