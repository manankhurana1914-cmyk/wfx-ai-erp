from fastapi import HTTPException
from app.database import get_client


def paginate(query, page: int, page_size: int):
    """Apply range-based pagination to a Supabase query."""
    start = (page - 1) * page_size
    end = start + page_size - 1
    return query.range(start, end)


def execute(query) -> list:
    """Execute a Supabase query and raise HTTPException on error."""
    response = query.execute()
    if hasattr(response, "error") and response.error:
        raise HTTPException(status_code=500, detail=str(response.error))
    return response.data or []


def count_table(table: str) -> int:
    """Return exact row count for a table."""
    db = get_client()
    res = db.table(table).select("*", count="exact").limit(1).execute()
    return res.count or 0


def build_paginated_response(data: list, total: int, page: int, page_size: int) -> dict:
    return {
        "items": data,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, -(-total // page_size)),  # ceiling division
    }
