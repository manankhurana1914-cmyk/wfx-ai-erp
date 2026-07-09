from app.database import get_client
from app.utils.helpers import paginate, execute, count_table, build_paginated_response


def list_buyers(page: int, page_size: int, search: str = "", status: str = "") -> dict:
    db = get_client()
    query = db.table("buyers").select("*", count="exact")

    if search:
        query = query.or_(f"name.ilike.%{search}%,country.ilike.%{search}%")
    if status and status != "All":
        query = query.eq("status", status)

    query = query.order("name")
    total_res = query.execute()
    total = total_res.count or 0

    data = execute(paginate(query, page, page_size))
    return build_paginated_response(data, total, page, page_size)


def get_buyer(buyer_id: str) -> dict:
    db = get_client()
    res = db.table("buyers").select("*").eq("id", buyer_id).single().execute()
    return res.data
