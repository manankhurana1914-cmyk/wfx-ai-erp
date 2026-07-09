from app.database import get_client
from app.utils.helpers import paginate, execute, build_paginated_response


def list_orders(page: int, page_size: int, search: str = "", status: str = "", buyer_id: str = "") -> dict:
    db = get_client()
    query = db.table("sales_orders").select("*", count="exact")

    if search:
        query = query.or_(f"id.ilike.%{search}%,buyer_name.ilike.%{search}%,product.ilike.%{search}%")
    if status and status != "All":
        query = query.eq("status", status)
    if buyer_id:
        query = query.eq("buyer_id", buyer_id)

    query = query.order("order_date", desc=True)
    total_res = query.execute()
    total = total_res.count or 0

    data = execute(paginate(query, page, page_size))
    return build_paginated_response(data, total, page, page_size)


def get_order(order_id: str) -> dict:
    db = get_client()
    res = db.table("sales_orders").select("*").eq("id", order_id).single().execute()
    return res.data
