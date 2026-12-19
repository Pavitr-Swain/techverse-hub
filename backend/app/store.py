"""Data layer.

Production: MongoDB Atlas via Motor when MONGODB_URI is set.
Local/tests: in-memory store seeded with clearly labelled sample data,
so the API runs and is testable before Atlas is connected.
"""
import copy
import uuid
from datetime import datetime, timezone

from .config import settings
from .seed import seed_data

COLLECTIONS = [
    "users", "roadmaps", "roadmap_progress", "ai_tools", "tool_ratings",
    "jobs", "job_state", "discussions", "comments", "discussion_likes",
    "projects", "resources", "bookmarks", "events", "event_rsvps",
    "notifications", "newsletter", "reports", "admin_log", "contact_messages",
    "portfolio_messages",
]


def new_id() -> str:
    return uuid.uuid4().hex


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class Store:
    def __init__(self):
        self.memory = {name: [] for name in COLLECTIONS}
        self.db = None
        if settings.mongodb_uri:
            from motor.motor_asyncio import AsyncIOMotorClient

            self.client = AsyncIOMotorClient(settings.mongodb_uri)
            self.db = self.client[settings.mongodb_db_name]

    async def init(self):
        data = seed_data()
        for name, rows in data.items():
            existing = await self.list(name)
            if not existing:
                for row in rows:
                    await self.insert(name, copy.deepcopy(row))
        if settings.admin_email and settings.admin_password:
            from .security import hash_password

            if not await self.find_one("users", {"email": settings.admin_email.lower()}):
                await self.insert("users", {
                    "id": new_id(), "name": "TechVerse Admin",
                    "email": settings.admin_email.lower(),
                    "password_hash": hash_password(settings.admin_password),
                    "role": "admin", "headline": "Platform administrator",
                    "skills": [], "interests": [], "created_at": now_iso(),
                })

    async def list(self, collection: str, query: dict | None = None) -> list[dict]:
        query = query or {}
        if self.db is not None:
            cursor = self.db[collection].find(query, {"_id": 0})
            return await cursor.to_list(length=1000)
        return [
            copy.deepcopy(row) for row in self.memory[collection]
            if all(row.get(k) == v for k, v in query.items())
        ]

    async def find_one(self, collection: str, query: dict):
        rows = await self.list(collection, query)
        return rows[0] if rows else None

    async def insert(self, collection: str, row: dict) -> dict:
        row.setdefault("id", new_id())
        row.setdefault("created_at", now_iso())
        row["updated_at"] = now_iso()
        if self.db is not None:
            await self.db[collection].insert_one(copy.deepcopy(row))
        else:
            self.memory[collection].append(copy.deepcopy(row))
        return row

    async def update(self, collection: str, row_id: str, changes: dict):
        changes = {**changes, "updated_at": now_iso()}
        if self.db is not None:
            await self.db[collection].update_one({"id": row_id}, {"$set": changes})
        else:
            for row in self.memory[collection]:
                if row["id"] == row_id:
                    row.update(changes)
        return await self.find_one(collection, {"id": row_id})

    async def delete(self, collection: str, row_id: str) -> bool:
        if self.db is not None:
            result = await self.db[collection].delete_one({"id": row_id})
            return result.deleted_count > 0
        before = len(self.memory[collection])
        self.memory[collection] = [r for r in self.memory[collection] if r["id"] != row_id]
        return len(self.memory[collection]) < before


store = Store()
