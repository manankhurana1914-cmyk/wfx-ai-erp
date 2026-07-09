from app.database import get_client
from app.utils.helpers import paginate, execute, build_paginated_response


def list_products(page: int, page_size: int, search: str = "", category: str = "", status: str = "") -> dict:
    db = get_client()
    query = db.table("tech_packs").select("*", count="exact")

    if search:
        query = query.or_(f"product_name.ilike.%{search}%,product_id.ilike.%{search}%")
    if category and category != "All":
        query = query.eq("category", category)
    if status and status != "All":
        query = query.eq("status", status)

    query = query.order("product_name")
    total_res = query.execute()
    total = total_res.count or 0

    data = execute(paginate(query, page, page_size))
    return build_paginated_response(data, total, page, page_size)


def get_product(product_id: str) -> dict:
    db = get_client()
    res = db.table("tech_packs").select("*").eq("id", product_id).single().execute()
    return res.data
