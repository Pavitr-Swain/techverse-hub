from fastapi import APIRouter, Depends, HTTPException

from ..schemas import LoginIn, RegisterIn
from ..security import create_token, current_user, hash_password, public_user, verify_password
from ..store import new_id, now_iso, store

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", status_code=201)
async def register(payload: RegisterIn):
    email = payload.email.lower()
    if await store.find_one("users", {"email": email}):
        raise HTTPException(409, "Email already registered")
    user = await store.insert("users", {
        "id": new_id(), "name": payload.name, "email": email,
        "password_hash": hash_password(payload.password),
        "role": "member", "headline": payload.headline, "bio": "",
        "skills": [], "interests": payload.interests,
        "github_url": None, "linkedin_url": None, "portfolio_url": None,
        "created_at": now_iso(),
    })
    return {"access_token": create_token(user), "token_type": "bearer", "user": public_user(user)}


@router.post("/login")
async def login(payload: LoginIn):
    user = await store.find_one("users", {"email": payload.email.lower()})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(401, "Invalid email or password")
    return {"access_token": create_token(user), "token_type": "bearer", "user": public_user(user)}


@router.get("/me")
async def me(user=Depends(current_user)):
    return public_user(user)
