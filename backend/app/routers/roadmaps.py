from fastapi import APIRouter, Depends, HTTPException

from ..security import current_user, optional_user
from ..store import new_id, store

router = APIRouter(prefix="/roadmaps", tags=["roadmaps"])


@router.get("")
async def list_roadmaps(user=Depends(optional_user)):
    roadmaps = await store.list("roadmaps")
    if user:
        progress = await store.list("roadmap_progress", {"user_id": user["id"]})
        by_roadmap = {p["roadmap_id"]: p for p in progress}
        for roadmap in roadmaps:
            p = by_roadmap.get(roadmap["id"])
            roadmap["completed_topics"] = p["completed_topics"] if p else []
            roadmap["started"] = bool(p)
    return roadmaps


@router.get("/{slug}")
async def get_roadmap(slug: str):
    roadmap = await store.find_one("roadmaps", {"slug": slug})
    if not roadmap:
        raise HTTPException(404, "Roadmap not found")
    return roadmap


@router.post("/{roadmap_id}/start")
async def start_roadmap(roadmap_id: str, user=Depends(current_user)):
    if not await store.find_one("roadmaps", {"id": roadmap_id}):
        raise HTTPException(404, "Roadmap not found")
    existing = await store.find_one(
        "roadmap_progress", {"user_id": user["id"], "roadmap_id": roadmap_id})
    if existing:
        return existing
    return await store.insert("roadmap_progress", {
        "id": new_id(), "user_id": user["id"], "roadmap_id": roadmap_id,
        "completed_topics": [],
    })


@router.post("/{roadmap_id}/topics/{topic}/toggle")
async def toggle_topic(roadmap_id: str, topic: str, user=Depends(current_user)):
    roadmap = await store.find_one("roadmaps", {"id": roadmap_id})
    if not roadmap or topic not in roadmap["topics"]:
        raise HTTPException(404, "Topic not found")
    progress = await store.find_one(
        "roadmap_progress", {"user_id": user["id"], "roadmap_id": roadmap_id})
    if not progress:
        progress = await store.insert("roadmap_progress", {
            "id": new_id(), "user_id": user["id"], "roadmap_id": roadmap_id,
            "completed_topics": [],
        })
    completed = list(progress["completed_topics"])
    if topic in completed:
        completed.remove(topic)
    else:
        completed.append(topic)
    return await store.update("roadmap_progress", progress["id"],
                              {"completed_topics": completed})
