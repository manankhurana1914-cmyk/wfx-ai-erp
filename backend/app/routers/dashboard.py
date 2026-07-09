import logging
from collections import defaultdict
from fastapi import APIRouter, HTTPException
from app.database import supabase
from app.utils.retry import execute_with_retry

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/dashboard", tags=["dashboard"])

PALETTE = ["#4f46e5", "#0891b2", "#16a34a", "#d97706", "#7c3aed", "#db2777", "#ea580c"]


def _num(value) -> float:
    try:
        return float(value or 0)
    except (TypeError, ValueError):
        return 0


def _count(table: str) -> int:
    try:
        res = execute_with_retry(lambda: supabase.table(table).select("*", count="exact", head=True).execute())
        return res.count or 0
    except Exception as e:
        logger.error("Count failed for %s: %s", table, e)
        return 0


def _fetch_all(table: str, columns: str = "*") -> list[dict]:
    """Paginate through all rows to bypass Supabase 1000-row default limit."""
    rows, offset, page_size = [], 0, 1000
    while True:
        try:
            res = execute_with_retry(lambda: supabase.table(table).select(columns).range(offset, offset + page_size - 1).execute())
        except Exception as e:
            logger.error("Fetch failed for %s at offset %d: %s", table, offset, e)
            break
        batch = res.data or []
        rows.extend(batch)
        if len(batch) < page_size:
            break
        offset += page_size
    logger.info("Fetched %d rows from %s", len(rows), table)
    return rows


def _month_label(value: str) -> str:
    if not value:
        return None
    text = str(value)
    return text[:7] if len(text) >= 7 else None


def _normalise_order(order: dict) -> dict:
    qty = _num(order.get("quantity"))
    unit_price = _num(order.get("unit_price"))
    return {
        **order,
        "order_number": order.get("order_number") or "—",
        "buyer_name":   order.get("buyer") or "—",
        "product":      order.get("style_number") or order.get("style_name") or "—",
        "quantity":     qty,
        "total_value":  qty * unit_price,
        "ship_date":    order.get("shipment_date") or order.get("ship_date"),
        "order_date":   order.get("order_date") or order.get("created_at"),
        "status":       order.get("status") or "—",
    }


def _generate_insights(
    total_revenue: float,
    total_orders: int,
    total_invoices: int,
    total_suppliers: int,
    total_products: int,
    buyer_revenue: dict,
    status_counts: dict,
) -> list[dict]:
    insights = []

    if total_revenue > 0:
        insights.append({
            "intent": "insight",
            "text": f"Total invoiced revenue is ${total_revenue:,.0f} across {total_invoices} invoices.",
            "confidence": 100,
        })

    if buyer_revenue:
        top_buyer, top_val = max(buyer_revenue.items(), key=lambda x: x[1])
        pct = round((top_val / total_revenue) * 100) if total_revenue > 0 else 0
        insights.append({
            "intent": "opportunity",
            "text": f"{top_buyer} is your top buyer, contributing {pct}% of total revenue.",
            "confidence": 95,
        })

    shipped = status_counts.get("Shipped", 0)
    in_prod = status_counts.get("In Production", 0)
    if shipped > 0 or in_prod > 0:
        insights.append({
            "intent": "insight",
            "text": f"{shipped} orders shipped and {in_prod} currently in production.",
            "confidence": 100,
        })

    if total_suppliers < 15:
        insights.append({
            "intent": "warning",
            "text": f"Only {total_suppliers} active suppliers. Consider diversifying your supply chain.",
            "confidence": 85,
        })

    if total_products > 500:
        insights.append({
            "intent": "insight",
            "text": f"{total_products} finished goods styles in your catalogue.",
            "confidence": 100,
        })

    return insights[:5]


@router.get("/")
def get_dashboard():
    # ── Counts (fast, no row fetch) ──────────────────────────────────────────
    total_buyers    = _count("buyers")
    total_suppliers = _count("suppliers")
    total_orders    = _count("sales_orders")
    total_invoices  = _count("sales_invoices")
    total_products  = _count("finished_goods")

    # ── Fetch all invoices: invoice_number, sales_order, amount ─────────────
    invoices = _fetch_all("sales_invoices", "invoice_number,sales_order,amount,payment_status")
    logger.info("Invoice sample (first 3): %s", invoices[:3])

    # ── Fetch all orders: order_number, buyer, shipment_date, quantity, unit_price, status ──
    orders = _fetch_all("sales_orders", "order_number,buyer,shipment_date,quantity,unit_price,status,style_number")

    # Build lookup: order_number → {buyer, shipment_date}
    order_map = {
        o["order_number"]: o
        for o in orders
        if o.get("order_number")
    }

    # ── Aggregate revenue ────────────────────────────────────────────────────
    total_revenue = 0.0
    revenue_by_month: dict[str, float] = defaultdict(float)
    buyer_revenue: dict[str, float] = defaultdict(float)
    status_counts: dict[str, int] = defaultdict(int)

    for inv in invoices:
        amount = _num(inv.get("amount"))
        total_revenue += amount

        order_num = inv.get("sales_order") or ""
        order = order_map.get(order_num, {})
        buyer = order.get("buyer") or "Other"
        date  = order.get("shipment_date") or ""
        month = _month_label(date)

        buyer_revenue[buyer] += amount
        if month:
            revenue_by_month[month] += amount

    for o in orders:
        s = o.get("status") or "Unknown"
        status_counts[s] += 1

    # ── Revenue chart (sorted by month) ─────────────────────────────────────
    revenue_chart = [
        {"month": m, "revenue": round(v, 2)}
        for m, v in sorted(revenue_by_month.items())
    ]

    # ── Buyer mix (top 7) ────────────────────────────────────────────────────
    buyer_mix = [
        {"name": name, "value": round(value, 2), "color": PALETTE[i % len(PALETTE)]}
        for i, (name, value) in enumerate(
            sorted(buyer_revenue.items(), key=lambda x: x[1], reverse=True)[:7]
        )
    ]

    # ── Recent orders ────────────────────────────────────────────────────────
    try:
        recent_raw = supabase.table("sales_orders").select("*").order("order_number", desc=True).limit(5).execute()
        recent_orders = [_normalise_order(o) for o in (recent_raw.data or [])]
    except Exception as e:
        logger.error("Recent orders fetch failed: %s", e)
        recent_orders = []

    # ── Insights ─────────────────────────────────────────────────────────────
    insights = _generate_insights(
        total_revenue, total_orders, total_invoices,
        total_suppliers, total_products, dict(buyer_revenue), dict(status_counts),
    )

    return {
        # Flat counts (backward compat with old frontend)
        "total_buyers":    total_buyers,
        "total_suppliers": total_suppliers,
        "total_orders":    total_orders,
        "total_invoices":  total_invoices,
        "total_products":  total_products,
        # Extended shape
        "total_revenue":   round(total_revenue, 2),
        "revenue_chart":   revenue_chart,
        "buyer_mix":       buyer_mix,
        "recent_orders":   recent_orders,
        "operational_metrics": [
            {"label": "Orders",         "value": total_orders,    "unit": "", "color": "#4f46e5", "confidence": 100},
            {"label": "Suppliers",      "value": total_suppliers, "unit": "", "color": "#0891b2", "confidence": 100},
            {"label": "Finished Goods", "value": total_products,  "unit": "", "color": "#16a34a", "confidence": 100},
            {"label": "Invoices",       "value": total_invoices,  "unit": "", "color": "#d97706", "confidence": 100},
        ],
        "insights": insights,
    }


@router.get("/insights")
def get_insights():
    """Standalone insights endpoint — reuses dashboard aggregation."""
    try:
        result = get_dashboard()
        return result.get("insights", [])
    except Exception as e:
        logger.error("Insights endpoint failed: %s", e)
        raise HTTPException(status_code=500, detail="Failed to generate insights")
