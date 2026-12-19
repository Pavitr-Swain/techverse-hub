from fastapi import APIRouter, Depends

from ..security import require_role
from .admin import metrics

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/summary")
async def summary(_=Depends(require_role("admin"))):
    return await metrics()
