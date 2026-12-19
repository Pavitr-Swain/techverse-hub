from fastapi import APIRouter, Depends, HTTPException

from ..schemas import ProfileIn
from ..security import current_user, public_user, require_role
from ..store import store

router = APIRouter(prefix="/users", tags=["users"])


@router.patch("/me")
async def update_me(payload: ProfileIn, user=Depends(current_user)):
    changes = {k: v for k, v in payload.model_dump().items() if v is not None}
    updated = await store.update("users", user["id"], changes)
    return public_user(updated)


@router.get("")
async def list_users(_=Depends(require_role("admin"))):
    return [public_user(u) for u in await store.list("users")]


@router.get("/{user_id}")
async def get_user(user_id: str):
    user = await store.find_one("users", {"id": user_id})
    if not user:
        raise HTTPException(404, "User not found")
    safe = public_user(user)
    safe.pop("email", None)
    return safe
