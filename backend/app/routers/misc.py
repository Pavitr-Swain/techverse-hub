from fastapi import APIRouter

from ..schemas import ContactIn, NewsletterIn
from ..store import new_id, store

router = APIRouter(tags=["misc"])


@router.post("/newsletter", status_code=201)
async def subscribe(payload: NewsletterIn):
    email = payload.email.lower()
    if await store.find_one("newsletter", {"email": email}):
        return {"subscribed": True, "already": True}
    await store.insert("newsletter", {"id": new_id(), "email": email})
    return {"subscribed": True}


@router.post("/contact", status_code=201)
async def contact(payload: ContactIn):
    await store.insert("contact_messages",
                       {"id": new_id(), **payload.model_dump(), "status": "new"})
    return {"received": True}
