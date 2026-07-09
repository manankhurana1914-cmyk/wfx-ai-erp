from app.database import get_client
from app.utils.helpers import paginate, execute, build_paginated_response


def list_suppliers(page: int, page_size: int, search: str = "", status: str = "", category: str = "") -> dict:
    db = get_client()
    query = db.table("suppliers").select("*", count="exact")

    if search:
        query = query.or_(f"name.ilike.%{search}%,country.ilike.%{search}%")
    if status and status != "All":
        query = query.eq("status", status)
    if category and category != "All":
        query = query.eq("category", category)

    query = query.order("name")
    total_res = query.execute()
    total = total_res.count or 0

    data = execute(paginate(query, page, page_size))
    return build_paginated_response(data, total, page, page_size)


def get_supplier(supplier_id: str) -> dict:
    db = get_client()
    res = db.table("suppliers").select("*").eq("id", supplier_id).single().execute()
    return res.data
