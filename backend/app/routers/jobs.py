from fastapi import APIRouter, Depends, HTTPException

from ..schemas import JobIn
from ..security import current_user, optional_user, require_role
from ..store import new_id, now_iso, store

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.get("")
async def list_jobs(q: str = "", category: str = "", work_mode: str = "",
                    user=Depends(optional_user)):
    jobs = [j for j in await store.list("jobs")
            if j.get("status") in ("published", "sample")]
    if q:
        jobs = [j for j in jobs
                if q.lower() in (j["title"] + j["company"] + " ".join(j["skills"])).lower()]
    if category:
        jobs = [j for j in jobs if j.get("category") == category]
    if work_mode:
        jobs = [j for j in jobs if j.get("work_mode") == work_mode]
    if user:
        states = {s["job_id"]: s for s in
                  await store.list("job_state", {"user_id": user["id"]})}
        for job in jobs:
            state = states.get(job["id"], {})
            job["saved"] = bool(state.get("saved"))
            job["applied"] = bool(state.get("applied"))
    return jobs


@router.post("", status_code=201)
async def submit_job(payload: JobIn, user=Depends(current_user)):
    """Submissions stay pending until an admin verifies source + link."""
    return await store.insert("jobs", {
        "id": new_id(), **payload.model_dump(), "status": "pending",
        "verification_status": "pending admin verification",
        "last_verified_at": None, "submitted_by": user["id"],
    })


@router.post("/{job_id}/verify")
async def verify_job(job_id: str, _=Depends(require_role("admin"))):
    if not await store.find_one("jobs", {"id": job_id}):
        raise HTTPException(404, "Job not found")
    return await store.update("jobs", job_id, {
        "status": "published", "verification_status": "admin verified",
        "last_verified_at": now_iso(),
    })


async def _set_state(job_id: str, user: dict, field: str):
    if not await store.find_one("jobs", {"id": job_id}):
        raise HTTPException(404, "Job not found")
    state = await store.find_one("job_state", {"user_id": user["id"], "job_id": job_id})
    if not state:
        state = await store.insert("job_state", {
            "id": new_id(), "user_id": user["id"], "job_id": job_id,
            "saved": False, "applied": False,
        })
    return await store.update("job_state", state["id"], {field: not state.get(field, False)})


@router.post("/{job_id}/save")
async def save_job(job_id: str, user=Depends(current_user)):
    return await _set_state(job_id, user, "saved")


@router.post("/{job_id}/applied")
async def applied_job(job_id: str, user=Depends(current_user)):
    return await _set_state(job_id, user, "applied")
