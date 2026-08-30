import json

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter(prefix="/api/call", tags=["call"])

# In-memory signaling relay: room_id -> connected sockets (max 2, one tourist + one guide).
# No persistence needed — a call room only matters for the lifetime of the call itself.
_rooms: dict[str, list[WebSocket]] = {}


@router.websocket("/ws/{room_id}")
async def call_signaling(websocket: WebSocket, room_id: str):
    await websocket.accept()
    room = _rooms.setdefault(room_id, [])

    if len(room) >= 2:
        await websocket.send_text(json.dumps({"type": "room-full"}))
        await websocket.close(code=4001)
        return

    room.append(websocket)
    if len(room) == 2:
        # Tell the first participant a peer has joined, so it can initiate the WebRTC offer.
        await room[0].send_text(json.dumps({"type": "peer-joined"}))

    try:
        while True:
            message = await websocket.receive_text()
            for peer in room:
                if peer is not websocket:
                    await peer.send_text(message)
    except WebSocketDisconnect:
        pass
    finally:
        if websocket in room:
            room.remove(websocket)
        for peer in room:
            try:
                await peer.send_text(json.dumps({"type": "peer-left"}))
            except Exception:
                pass
        if not room:
            _rooms.pop(room_id, None)


@router.get("/{room_id}/status")
def call_status(room_id: str):
    """Lightweight polling endpoint so the other party can see an incoming call
    without any push-notification infrastructure."""
    participants = len(_rooms.get(room_id, []))
    return {"active": participants > 0, "participants": participants}
