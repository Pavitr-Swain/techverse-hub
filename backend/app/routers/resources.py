from fastapi import APIRouter, Depends, HTTPException

from ..schemas import ResourceIn
from ..security import current_user, optional_user, require_role
from ..store import new_id, store

router = APIRouter(prefix="/resources", tags=["resources"])


@router.get("")
async def list_resources(q: str = "", type: str = "", user=Depends(optional_user)):
    rows = [r for r in await store.list("resources") if r.get("status") == "published"]
    if q:
        rows = [r for r in rows if q.lower() in (r["title"] + r["description"]).lower()]
    if type:
        rows = [r for r in rows if r["type"] == type]
    if user:
        saved = {b["resource_id"] for b in
                 await store.list("bookmarks", {"user_id": user["id"]})}
        for row in rows:
            row["bookmarked"] = row["id"] in saved
    return rows


@router.post("", status_code=201)
async def create_resource(payload: ResourceIn, _=Depends(require_role("admin"))):
    return await store.insert("resources", {
        "id": new_id(), **payload.model_dump(), "status": "published",
        "is_sample": False,
    })


@router.post("/{resource_id}/bookmark")
async def bookmark(resource_id: str, user=Depends(current_user)):
    if not await store.find_one("resources", {"id": resource_id}):
        raise HTTPException(404, "Resource not found")
    existing = await store.find_one(
        "bookmarks", {"user_id": user["id"], "resource_id": resource_id})
    if existing:
        await store.delete("bookmarks", existing["id"])
        return {"bookmarked": False}
    await store.insert("bookmarks", {
        "id": new_id(), "user_id": user["id"], "resource_id": resource_id})
    return {"bookmarked": True}
