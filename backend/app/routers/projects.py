from fastapi import APIRouter, Depends, HTTPException

from ..schemas import ProjectIn
from ..security import current_user, require_role
from ..store import new_id, store

router = APIRouter(prefix="/projects", tags=["projects"])


@router.get("")
async def list_projects(category: str = ""):
    rows = [p for p in await store.list("projects") if p.get("status") == "approved"]
    if category:
        rows = [p for p in rows if p["category"] == category]
    return rows


@router.post("", status_code=201)
async def submit_project(payload: ProjectIn, user=Depends(current_user)):
    return await store.insert("projects", {
        "id": new_id(), **payload.model_dump(), "author_id": user["id"],
        "author_name": user["name"], "status": "pending", "is_sample": False,
    })


@router.post("/{project_id}/approve")
async def approve_project(project_id: str, _=Depends(require_role("admin"))):
    if not await store.find_one("projects", {"id": project_id}):
        raise HTTPException(404, "Project not found")
    return await store.update("projects", project_id, {"status": "approved"})
