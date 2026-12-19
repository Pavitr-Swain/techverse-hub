from fastapi import APIRouter, Depends, HTTPException

from ..schemas import RoleIn
from ..security import ROLE_RANK, public_user, require_role
from ..store import new_id, store

router = APIRouter(prefix="/admin", tags=["admin"])


async def metrics() -> dict:
    return {
        "users": len(await store.list("users")),
        "discussions": len(await store.list("discussions")),
        "projects_pending": len([p for p in await store.list("projects")
                                 if p.get("status") == "pending"]),
        "jobs_pending": len([j for j in await store.list("jobs")
                             if j.get("status") == "pending"]),
        "jobs_published": len([j for j in await store.list("jobs")
                               if j.get("status") == "published"]),
        "resources": len(await store.list("resources")),
        "ai_tools": len(await store.list("ai_tools")),
        "newsletter_subscribers": len(await store.list("newsletter")),
        "open_reports": len([r for r in await store.list("reports")
                             if r.get("status") == "open"]),
        "portfolio_messages": len(await store.list("portfolio_messages")),
        "portfolio_messages_new": len(
            [m for m in await store.list("portfolio_messages")
             if m.get("status") == "new"]),
    }


@router.get("/dashboard")
async def dashboard(_=Depends(require_role("admin"))):
    return {
        "metrics": await metrics(),
        "pending_projects": [p for p in await store.list("projects")
                             if p.get("status") == "pending"],
        "pending_jobs": [j for j in await store.list("jobs")
                         if j.get("status") == "pending"],
        "reports": await store.list("reports"),
        "users": [public_user(u) for u in await store.list("users")],
        "newsletter": await store.list("newsletter"),
        "portfolio_messages": sorted(
            await store.list("portfolio_messages"),
            key=lambda m: m.get("created_at", ""), reverse=True),
        "contact_messages": sorted(
            await store.list("contact_messages"),
            key=lambda m: m.get("created_at", ""), reverse=True),
    }


@router.patch("/users/{user_id}/role")
async def set_role(user_id: str, payload: RoleIn, admin=Depends(require_role("admin"))):
    if payload.role not in ROLE_RANK or payload.role == "guest":
        raise HTTPException(422, "Invalid role")
    if not await store.find_one("users", {"id": user_id}):
        raise HTTPException(404, "User not found")
    updated = await store.update("users", user_id, {"role": payload.role})
    await store.insert("admin_log", {
        "id": new_id(), "admin_id": admin["id"],
        "action": f"set role {payload.role} for user {user_id}",
    })
    return public_user(updated)


@router.post("/reports/{report_id}/resolve")
async def resolve_report(report_id: str, _=Depends(require_role("moderator"))):
    if not await store.find_one("reports", {"id": report_id}):
        raise HTTPException(404, "Report not found")
    return await store.update("reports", report_id, {"status": "resolved"})
