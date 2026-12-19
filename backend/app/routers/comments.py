from fastapi import APIRouter, Depends, HTTPException

from ..schemas import CommentIn
from ..security import current_user, require_role
from ..store import new_id, store

router = APIRouter(prefix="/comments", tags=["comments"])


@router.get("")
async def list_comments(discussion_id: str):
    return await store.list("comments", {"discussion_id": discussion_id})


@router.post("", status_code=201)
async def create_comment(discussion_id: str, payload: CommentIn,
                         user=Depends(current_user)):
    discussion = await store.find_one("discussions", {"id": discussion_id})
    if not discussion:
        raise HTTPException(404, "Discussion not found")
    comment = await store.insert("comments", {
        "id": new_id(), "discussion_id": discussion_id, "body": payload.body,
        "author_id": user["id"], "author_name": user["name"],
    })
    if discussion.get("author_id") not in (user["id"], "system"):
        await store.insert("notifications", {
            "id": new_id(), "user_id": discussion["author_id"],
            "title": "New comment on your discussion",
            "body": f"{user['name']} commented on “{discussion['title']}”",
            "read": False,
        })
    return comment


@router.delete("/{comment_id}")
async def delete_comment(comment_id: str, _=Depends(require_role("moderator"))):
    if not await store.delete("comments", comment_id):
        raise HTTPException(404, "Comment not found")
    return {"deleted": True}
