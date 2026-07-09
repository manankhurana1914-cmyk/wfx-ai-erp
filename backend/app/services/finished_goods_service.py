from app.database import get_client
from app.utils.helpers import paginate, execute, build_paginated_response


def list_finished_goods(page: int, page_size: int, search: str = "", status: str = "", warehouse: str = "") -> dict:
    db = get_client()
    query = db.table("finished_goods").select("*", count="exact")

    if search:
        query = query.or_(f"name.ilike.%{search}%,sku.ilike.%{search}%")
    if status and status != "All":
        query = query.eq("status", status)
    if warehouse and warehouse != "All":
        query = query.eq("warehouse", warehouse)

    query = query.order("name")
    total_res = query.execute()
    total = total_res.count or 0

    data = execute(paginate(query, page, page_size))
    return build_paginated_response(data, total, page, page_size)


def get_finished_goods_item(item_id: str) -> dict:
    db = get_client()
    res = db.table("finished_goods").select("*").eq("id", item_id).single().execute()
    return res.data
