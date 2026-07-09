from fastapi import HTTPException
from app.database import get_db


def _paginated(table: str, page: int, page_size: int, filters: dict = {}, search_fields: list = [], search: str = "") -> dict:
    db = get_db()
    start = (page - 1) * page_size
    end = start + page_size - 1

    # Count query
    count_q = db.table(table).select("*", count="exact")
    for k, v in filters.items():
        if v and v != "All":
            count_q = count_q.eq(k, v)
    if search and search_fields:
        count_q = count_q.or_(",".join(f"{f}.ilike.%{search}%" for f in search_fields))
    count_res = count_q.execute()
    total = count_res.count or 0

    # Data query
    data_q = db.table(table).select("*")
    for k, v in filters.items():
        if v and v != "All":
            data_q = data_q.eq(k, v)
    if search and search_fields:
        data_q = data_q.or_(",".join(f"{f}.ilike.%{search}%" for f in search_fields))
    data_q = data_q.range(start, end)
    res = data_q.execute()

    if hasattr(res, "error") and res.error:
        raise HTTPException(status_code=500, detail=str(res.error))

    data = res.data or []
    total_pages = max(1, -(-total // page_size))
    return {"items": data, "total": total, "page": page, "page_size": page_size, "total_pages": total_pages}


def get_buyers(page: int, page_size: int, search: str = "", status: str = "") -> dict:
    return _paginated("buyers", page, page_size,
                      filters={"status": status},
                      search_fields=["name", "country"], search=search)


def get_suppliers(page: int, page_size: int, search: str = "", status: str = "", category: str = "") -> dict:
    return _paginated("suppliers", page, page_size,
                      filters={"status": status, "category": category},
                      search_fields=["name", "country"], search=search)


def get_orders(page: int, page_size: int, search: str = "", status: str = "", buyer_id: str = "") -> dict:
    return _paginated("sales_orders", page, page_size,
                      filters={"status": status, "buyer_id": buyer_id},
                      search_fields=["id", "buyer_name", "product"], search=search)


def get_invoices(page: int, page_size: int, search: str = "", status: str = "", buyer_id: str = "") -> dict:
    return _paginated("sales_invoices", page, page_size,
                      filters={"status": status, "buyer_id": buyer_id},
                      search_fields=["id", "buyer_name"], search=search)


def get_finished_goods(page: int, page_size: int, search: str = "", status: str = "", warehouse: str = "") -> dict:
    return _paginated("finished_goods", page, page_size,
                      filters={"status": status, "warehouse": warehouse},
                      search_fields=["name", "sku"], search=search)


def get_single(table: str, row_id: str) -> dict:
    db = get_db()
    res = db.table(table).select("*").eq("id", row_id).single().execute()
    if not res.data:
        raise HTTPException(status_code=404, detail=f"{table} item not found")
    return res.data
