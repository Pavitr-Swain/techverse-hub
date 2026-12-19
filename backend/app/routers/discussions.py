from fastapi import APIRouter, Depends, HTTPException

from ..schemas import CommentIn, DiscussionIn, ReportIn
from ..security import current_user, require_role
from ..store import new_id, store

router = APIRouter(prefix="/discussions", tags=["discussions"])


@router.get("")
async def list_discussions(category: str = "", q: str = ""):
    rows = [d for d in await store.list("discussions") if d.get("status") == "published"]
    if category:
        rows = [d for d in rows if d["category"] == category]
    if q:
        rows = [d for d in rows if q.lower() in (d["title"] + d["body"]).lower()]
    for row in rows:
        row["comment_count"] = len(await store.list("comments", {"discussion_id": row["id"]}))
    return sorted(rows, key=lambda d: d.get("created_at", ""), reverse=True)


@router.post("", status_code=201)
async def create_discussion(payload: DiscussionIn, user=Depends(current_user)):
    return await store.insert("discussions", {
        "id": new_id(), **payload.model_dump(), "author_id": user["id"],
        "author_name": user["name"], "likes": 0, "status": "published",
        "is_sample": False,
    })


@router.get("/{discussion_id}")
async def get_discussion(discussion_id: str):
    row = await store.find_one("discussions", {"id": discussion_id})
    if not row:
        raise HTTPException(404, "Discussion not found")
    row["comments"] = await store.list("comments", {"discussion_id": discussion_id})
    return row


@router.post("/{discussion_id}/like")
async def like_discussion(discussion_id: str, user=Depends(current_user)):
    row = await store.find_one("discussions", {"id": discussion_id})
    if not row:
        raise HTTPException(404, "Discussion not found")
    existing = await store.find_one(
        "discussion_likes", {"user_id": user["id"], "discussion_id": discussion_id})
    if existing:
        await store.delete("discussion_likes", existing["id"])
        likes = max(0, row.get("likes", 0) - 1)
    else:
        await store.insert("discussion_likes", {
            "id": new_id(), "user_id": user["id"], "discussion_id": discussion_id})
        likes = row.get("likes", 0) + 1
    return await store.update("discussions", discussion_id, {"likes": likes})


@router.post("/{discussion_id}/report", status_code=201)
async def report_discussion(discussion_id: str, payload: ReportIn,
                            user=Depends(current_user)):
    return await store.insert("reports", {
        "id": new_id(), "reporter_id": user["id"], "status": "open",
        **payload.model_dump(),
    })


@router.delete("/{discussion_id}")
async def delete_discussion(discussion_id: str, _=Depends(require_role("moderator"))):
    if not await store.delete("discussions", discussion_id):
        raise HTTPException(404, "Discussion not found")
    return {"deleted": True}
