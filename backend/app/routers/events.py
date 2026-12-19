from fastapi import APIRouter, Depends, HTTPException

from ..schemas import EventIn
from ..security import current_user, require_role
from ..store import new_id, store

router = APIRouter(prefix="/events", tags=["events"])


@router.get("")
async def list_events():
    rows = await store.list("events")
    for row in rows:
        row["rsvp_count"] = len(await store.list("event_rsvps", {"event_id": row["id"]}))
    return rows


@router.post("", status_code=201)
async def create_event(payload: EventIn, _=Depends(require_role("admin"))):
    return await store.insert("events", {
        "id": new_id(), **payload.model_dump(), "status": "published",
        "is_sample": False,
    })


@router.post("/{event_id}/rsvp")
async def rsvp(event_id: str, user=Depends(current_user)):
    if not await store.find_one("events", {"id": event_id}):
        raise HTTPException(404, "Event not found")
    existing = await store.find_one(
        "event_rsvps", {"user_id": user["id"], "event_id": event_id})
    if existing:
        await store.delete("event_rsvps", existing["id"])
        return {"rsvp": False}
    await store.insert("event_rsvps", {
        "id": new_id(), "user_id": user["id"], "event_id": event_id})
    return {"rsvp": True}
