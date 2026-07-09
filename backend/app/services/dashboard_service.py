from app.database import get_db


def get_dashboard_data() -> dict:
    db = get_db()

    def count(table: str) -> int:
        res = db.table(table).select("*", count="exact").limit(1).execute()
        return res.count or 0

    def sum_col(table: str, col: str) -> float:
        res = db.table(table).select(col).execute()
        return sum(r.get(col) or 0 for r in (res.data or []))

    total_buyers = count("buyers")
    total_suppliers = count("suppliers")
    total_orders = count("sales_orders")
    total_invoices = count("sales_invoices")
    total_products = count("tech_packs")
    total_revenue = sum_col("sales_invoices", "amount")
    active_orders = db.table("sales_orders").select("*", count="exact").neq("status", "Delivered").neq("status", "Cancelled").limit(1).execute().count or 0

    recent_orders_res = db.table("sales_orders").select("*").order("order_date", desc=True).limit(5).execute()
    recent_orders = recent_orders_res.data or []

    return {
        "kpis": {
            "total_revenue": total_revenue,
            "revenue_change_pct": 0,
            "active_orders": active_orders,
            "orders_change": 0,
            "active_suppliers": total_suppliers,
            "suppliers_change": 0,
            "finished_goods_units": count("finished_goods"),
            "goods_change": 0,
        },
        "summary": {
            "total_buyers": total_buyers,
            "total_suppliers": total_suppliers,
            "total_orders": total_orders,
            "total_invoices": total_invoices,
            "total_products": total_products,
        },
        "revenue_chart": [],
        "buyer_mix": [],
        "operational_metrics": [],
        "recent_orders": recent_orders,
    }
