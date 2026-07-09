from app.database import supabase
from app.utils.retry import execute_with_retry


def _num(value) -> float:
    try:
        return float(value or 0)
    except (TypeError, ValueError):
        return 0


def _normalise_order(row: dict) -> dict:
    # Real fields: order_number, buyer, style_number, quantity, unit_price, shipment_date, status
    return {
        **row,
        "order_number": row.get("order_number") or "—",
        "buyer_name":   row.get("buyer") or "—",
        "product":      row.get("style_number") or row.get("style_name") or "—",
        "quantity":     _num(row.get("quantity")),
        "total_value":  _num(row.get("quantity")) * _num(row.get("unit_price")),
        "ship_date":    row.get("shipment_date") or row.get("ship_date"),
        "order_date":   row.get("order_date") or row.get("created_at"),
        "status":       row.get("status") or "—",
    }


def _normalise_invoice(row: dict) -> dict:
    # Real fields: invoice_number, sales_order, amount, currency, payment_status
    return {
        **row,
        "invoice_number": row.get("invoice_number") or "—",
        "order_number":   row.get("sales_order") or "—",
        "buyer_name":     row.get("buyer_name") or row.get("buyer") or "—",
        "amount":         _num(row.get("amount")),
        "status":         row.get("payment_status") or row.get("status") or "—",
        "issued_date":    row.get("issued_date") or row.get("invoice_date") or row.get("created_at"),
        "due_date":       row.get("due_date") or row.get("payment_due_date"),
    }


NORMALISERS = {
    "sales_orders":   _normalise_order,
    "sales_invoices": _normalise_invoice,
}


def fetch_paginated(table: str, search_column: str, page: int, page_size: int, search: str = "") -> dict:
    offset = (page - 1) * page_size

    query = supabase.table(table).select("*", count="exact")
    if search:
        query = query.ilike(search_column, f"%{search}%")

    response = execute_with_retry(lambda: query.range(offset, offset + page_size - 1).execute())

    normalise = NORMALISERS.get(table, lambda row: row)

    return {
        "items": [normalise(row) for row in (response.data or [])],
        "total": response.count or 0,
        "page": page,
        "page_size": page_size,
    }
