import time
from collections import defaultdict, deque

from fastapi import APIRouter, HTTPException, Request

from ..schemas import ContactIn, NewsletterIn
from ..store import new_id, store

router = APIRouter(tags=["misc"])

# Basic per-IP rate limit for the public contact endpoint:
# at most 5 messages per 10 minutes per IP (in-process, resets on restart).
_contact_hits: dict[str, deque] = defaultdict(deque)
_CONTACT_LIMIT = 5
_CONTACT_WINDOW = 600  # seconds


def _rate_limited(ip: str) -> bool:
    now = time.time()
    hits = _contact_hits[ip]
    while hits and now - hits[0] > _CONTACT_WINDOW:
        hits.popleft()
    if len(hits) >= _CONTACT_LIMIT:
        return True
    hits.append(now)
    return False


@router.post("/newsletter", status_code=201)
async def subscribe(payload: NewsletterIn):
    email = payload.email.lower()
    if await store.find_one("newsletter", {"email": email}):
        return {"subscribed": True, "already": True}
    await store.insert("newsletter", {"id": new_id(), "email": email})
    return {"subscribed": True}


@router.post("/contact", status_code=201)
async def contact(payload: ContactIn, request: Request):
    """Public contact endpoint.

    Portfolio messages (source="portfolio") are stored in the
    ``portfolio_messages`` MongoDB collection; TechVerse Hub's own contact
    form keeps using ``contact_messages``. The owner reads portfolio
    messages via the admin dashboard payload.
    """
    # Honeypot filled -> bot. Pretend success, store nothing.
    if payload.website.strip():
        return {"received": True, "ok": True}

    forwarded = request.headers.get("x-forwarded-for", "")
    ip = forwarded.split(",")[0].strip() or (
        request.client.host if request.client else "unknown")
    if _rate_limited(ip):
        raise HTTPException(
            429, "Too many messages. Please email pavitrswain157@gmail.com instead.")

    name = payload.name.strip()
    message = payload.message.strip()
    subject = payload.subject.strip() or "Portfolio contact"
    if len(name) < 2:
        raise HTTPException(400, "Please enter your name.")
    if len(message) < 10:
        raise HTTPException(400, "Message must be at least 10 characters.")

    collection = ("portfolio_messages" if payload.source == "portfolio"
                  else "contact_messages")
    row = await store.insert(collection, {
        "id": new_id(),
        "name": name,
        "email": payload.email.lower(),
        "subject": subject,
        "message": message,
        "source": payload.source,
        "status": "new",
    })
    return {"received": True, "ok": True, "id": row["id"],
            "message": "Message sent. Thank you — I usually reply within a day."}
