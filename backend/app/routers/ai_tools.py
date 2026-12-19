from fastapi import APIRouter, Depends, HTTPException, Query

from ..schemas import RatingIn, ToolIn
from ..security import current_user, require_role
from ..store import new_id, store

router = APIRouter(prefix="/ai-tools", tags=["ai-tools"])


@router.get("")
async def list_tools(q: str = "", category: str = "", sort: str = Query("name")):
    tools = [t for t in await store.list("ai_tools") if t.get("status") == "published"]
    if q:
        tools = [t for t in tools if q.lower() in (t["name"] + t["description"]).lower()]
    if category:
        tools = [t for t in tools if t["category"] == category]
    tools.sort(key=lambda t: t.get("rating", 0) if sort == "rating" else t["name"],
               reverse=(sort == "rating"))
    return tools


@router.post("", status_code=201)
async def create_tool(payload: ToolIn, _=Depends(require_role("admin"))):
    return await store.insert("ai_tools", {
        "id": new_id(), **payload.model_dump(), "rating": 0,
        "rating_count": 0, "status": "published",
    })


@router.delete("/{tool_id}")
async def delete_tool(tool_id: str, _=Depends(require_role("admin"))):
    if not await store.delete("ai_tools", tool_id):
        raise HTTPException(404, "Tool not found")
    return {"deleted": True}


@router.post("/{tool_id}/rate")
async def rate_tool(tool_id: str, payload: RatingIn, user=Depends(current_user)):
    tool = await store.find_one("ai_tools", {"id": tool_id})
    if not tool:
        raise HTTPException(404, "Tool not found")
    existing = await store.find_one(
        "tool_ratings", {"user_id": user["id"], "tool_id": tool_id})
    if existing:
        await store.update("tool_ratings", existing["id"], {"rating": payload.rating})
    else:
        await store.insert("tool_ratings", {
            "id": new_id(), "user_id": user["id"], "tool_id": tool_id,
            "rating": payload.rating,
        })
    ratings = await store.list("tool_ratings", {"tool_id": tool_id})
    average = round(sum(r["rating"] for r in ratings) / len(ratings), 2)
    return await store.update("ai_tools", tool_id,
                              {"rating": average, "rating_count": len(ratings)})
