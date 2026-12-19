from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .routers import (admin, ai_tools, analytics, auth, comments, discussions,
                      events, jobs, misc, notifications, projects, resources,
                      roadmaps, users)
from .store import store


@asynccontextmanager
async def lifespan(_app: FastAPI):
    await store.init()
    yield


app = FastAPI(
    title="TechVerse Hub API",
    description="Learn. Build. Connect. Grow. — ~ Pavitr Swain · Founder",
    version="1.0.0",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for module in (auth, users, roadmaps, ai_tools, jobs, discussions, comments,
               projects, resources, events, notifications, admin, analytics, misc):
    app.include_router(module.router, prefix="/api/v1")


@app.get("/health")
async def health():
    return {"status": "ok", "service": "techverse-hub-api",
            "database": "mongodb" if store.db is not None else "in-memory (dev)"}


@app.get("/")
async def root():
    return {"name": "TechVerse Hub API", "tagline": "Learn. Build. Connect. Grow.",
            "founder": "~ Pavitr Swain · Founder", "docs": "/docs"}
