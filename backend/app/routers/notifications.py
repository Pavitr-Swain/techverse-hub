from fastapi import APIRouter, Depends

from ..security import current_user
from ..store import store

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("")
async def list_notifications(user=Depends(current_user)):
    rows = await store.list("notifications", {"user_id": user["id"]})
    return sorted(rows, key=lambda n: n.get("created_at", ""), reverse=True)


@router.post("/{notification_id}/read")
async def mark_read(notification_id: str, user=Depends(current_user)):
    return await store.update("notifications", notification_id, {"read": True})
