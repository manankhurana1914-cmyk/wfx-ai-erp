from fastapi import APIRouter, Query
from app.services.query_service import fetch_paginated

router = APIRouter(prefix="/tech-packs", tags=["tech-packs"])


@router.get("/")
def get_tech_packs(page: int = Query(1, ge=1), page_size: int = Query(10, ge=1, le=100), search: str = ""):
    return fetch_paginated("tech_packs", "style_number", page, page_size, search)
