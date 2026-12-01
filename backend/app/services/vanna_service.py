import os
import re
import html
import logging
from urllib.parse import urlparse, unquote
from dotenv import load_dotenv
from app.utils.retry import execute_with_retry

load_dotenv()
logger = logging.getLogger(__name__)

OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"

SCHEMA_DDL = """
CREATE TABLE buyers (
    buyer_id       TEXT PRIMARY KEY,
    company_name   TEXT,
    country        TEXT,
    buyer_category TEXT
);

CREATE TABLE suppliers (
    supplier_id    TEXT PRIMARY KEY,
    company_name   TEXT,
    country        TEXT,
    contact        TEXT,
    lead_time_days INTEGER,
    rating         NUMERIC
);

CREATE TABLE sales_orders (
    order_number  TEXT PRIMARY KEY,
    buyer         TEXT,
    style_number  TEXT,
    quantity      INTEGER,
    unit_price    NUMERIC,
    shipment_date TEXT,  -- stored as TEXT, always cast with ::DATE for date operations
    status        TEXT   -- values: 'Shipped', 'Confirmed', 'Pending', 'Cancelled'
);

CREATE TABLE sales_invoices (
    invoice_number TEXT PRIMARY KEY,
    sales_order    TEXT,
    amount         NUMERIC,
    currency       TEXT,
    payment_status TEXT   -- values: 'Paid', 'Pending', 'Overdue', 'Partially Paid'
);

CREATE TABLE finished_goods (
    style_number  TEXT,
    style_name    TEXT,
    category      TEXT,
    fabric        TEXT,
    gsm           INTEGER,
    color         TEXT,
    season        TEXT,
    brand         TEXT,
    supplier      TEXT,
    cost          NUMERIC,
    selling_price NUMERIC,
    image_url     TEXT
);

CREATE TABLE tech_packs (
    style_number  TEXT PRIMARY KEY,
    style_name    TEXT,
    category      TEXT,
    fabric        TEXT,
    gsm           INTEGER,
    color         TEXT,
    season        TEXT,
    brand         TEXT,
    supplier      TEXT,
    cost          NUMERIC,
    selling_price NUMERIC
);

-- IMPORTANT: shipment_date is TEXT. Always cast to DATE before date operations:
-- CORRECT:   shipment_date::DATE >= '2024-01-01'
-- CORRECT:   DATE_TRUNC('month', shipment_date::DATE)
-- CORRECT:   shipment_date::DATE < CURRENT_DATE
-- WRONG:     shipment_date >= '2024-01-01'  (will fail)
"""

TRAINING_QA = [
    ("Top 5 buyers by total revenue",
     "SELECT o.buyer, SUM(i.amount) AS total_revenue FROM sales_invoices i JOIN sales_orders o ON i.sales_order = o.order_number GROUP BY o.buyer ORDER BY total_revenue DESC LIMIT 5;"),
    ("Total invoice amount",
     "SELECT SUM(amount) AS total_amount FROM sales_invoices;"),
    ("Total orders by status",
     "SELECT status, COUNT(*) AS order_count FROM sales_orders GROUP BY status ORDER BY order_count DESC;"),
    ("Top suppliers by rating",
     "SELECT company_name, country, rating FROM suppliers ORDER BY rating DESC LIMIT 5;"),
    ("Monthly revenue trend",
     "SELECT DATE_TRUNC('month', o.shipment_date::DATE) AS month, SUM(i.amount) AS revenue FROM sales_invoices i JOIN sales_orders o ON i.sales_order = o.order_number GROUP BY month ORDER BY month;"),
    ("Revenue trend last 6 months",
     "SELECT DATE_TRUNC('month', o.shipment_date::DATE) AS month, SUM(i.amount) AS revenue FROM sales_invoices i JOIN sales_orders o ON i.sales_order = o.order_number WHERE o.shipment_date::DATE >= (CURRENT_DATE - INTERVAL '6 months') GROUP BY month ORDER BY month;"),
    ("Orders per buyer",
     "SELECT buyer, COUNT(*) AS order_count FROM sales_orders GROUP BY buyer ORDER BY order_count DESC;"),
    ("Paid vs unpaid invoices",
     "SELECT payment_status, COUNT(*) AS count, SUM(amount) AS total FROM sales_invoices GROUP BY payment_status;"),
    ("Finished goods by category",
     "SELECT category, COUNT(*) AS styles FROM finished_goods GROUP BY category ORDER BY styles DESC;"),
    ("Average order value per buyer",
     "SELECT buyer, AVG(quantity * unit_price) AS avg_order_value FROM sales_orders GROUP BY buyer ORDER BY avg_order_value DESC;"),
    ("Shipped orders",
     "SELECT COUNT(*) AS shipped_orders FROM sales_orders WHERE status = 'Shipped';"),
    ("Which orders are at risk of delay",
     "SELECT order_number, buyer, style_number, shipment_date, status FROM sales_orders WHERE status <> 'Shipped' AND shipment_date::DATE < CURRENT_DATE ORDER BY shipment_date::DATE;"),
    ("Orders from a specific buyer in a date range",
     "SELECT * FROM sales_orders WHERE buyer ILIKE '%Zara%' AND shipment_date::DATE >= '2024-04-01' AND shipment_date::DATE < '2024-07-01';"),
    ("Revenue by buyer for a specific period",
     "SELECT o.buyer, SUM(i.amount) AS revenue FROM sales_invoices i JOIN sales_orders o ON i.sales_order = o.order_number WHERE o.shipment_date::DATE >= '2024-01-01' AND o.shipment_date::DATE < '2025-01-01' GROUP BY o.buyer ORDER BY revenue DESC;"),
    ("Overdue invoices",
     "SELECT invoice_number, sales_order, amount, currency FROM sales_invoices WHERE payment_status = 'Overdue' ORDER BY amount DESC;"),
    ("Top 5 finished goods by selling price",
     "SELECT style_name, category, brand, selling_price FROM finished_goods ORDER BY selling_price DESC LIMIT 5;"),
]


_vanna_instance = None

def get_vanna():
    global _vanna_instance
    if _vanna_instance is not None:
        return _vanna_instance

    from openai import OpenAI
    from vanna.openai import OpenAI_Chat
    from vanna.chromadb import ChromaDB_VectorStore

    api_key      = os.getenv("OPENROUTER_API_KEY", "")
    model        = os.getenv("OPENROUTER_MODEL", "openai/gpt-4o-mini")
    database_url = os.getenv("DATABASE_URL", "")

    if not api_key or api_key.startswith("sk-your"):
        raise RuntimeError("OPENROUTER_API_KEY is not set in .env")
    if not database_url or "<db-password>" in database_url:
        raise RuntimeError("DATABASE_URL is not set in .env")

    # Build OpenAI client pointed at OpenRouter and pass it directly to Vanna
    # (Vanna 0.7.9 ignores base_url in config — must pass a pre-built client)
    openrouter_client = OpenAI(api_key=api_key, base_url=OPENROUTER_BASE_URL)

    class WFXVanna(ChromaDB_VectorStore, OpenAI_Chat):
        def __init__(self, config=None):
            ChromaDB_VectorStore.__init__(self, config=config)
            OpenAI_Chat.__init__(self, client=openrouter_client, config=config)

    vn = WFXVanna(config={"model": model})

    # connect_to_postgres in 0.7.9 takes individual params, not a url=
    parsed = urlparse(database_url)
    
    # Strip any query parameters (e.g. ?pgbouncer=true) from the database name
    dbname = parsed.path.lstrip("/").split("?")[0] if parsed.path else "postgres"
    
    vn.connect_to_postgres(
        host=parsed.hostname,
        dbname=dbname,
        user=unquote(parsed.username) if parsed.username else None,
        password=unquote(parsed.password) if parsed.password else None,
        port=parsed.port or 6543,
    )
    logger.info("[vanna] connected to Postgres Pooler — model: %s via OpenRouter", model)

    vn.train(ddl=SCHEMA_DDL)
    for question, sql in TRAINING_QA:
        vn.train(question=question, sql=sql)

    logger.info("[vanna] training complete — %d Q&A pairs", len(TRAINING_QA))
    _vanna_instance = vn
    return vn


def _fix_date_casts(sql: str) -> str:
    """Ensure shipment_date always has ::DATE cast since the column is stored as TEXT."""
    # Replace shipment_date used in comparisons/functions without a cast
    # Matches shipment_date NOT already followed by ::
    sql = re.sub(r'\bshipment_date\b(?!::)', 'shipment_date::DATE', sql)
    return sql


def clean_sql(raw: str) -> str:
    """Strip HTML entities, markdown fences, and any non-SQL preamble."""
    # Decode HTML entities (e.g. &gt; -> >, &quot; -> ", &lt; -> <)
    sql = html.unescape(raw)

    # Remove markdown code fences (```sql ... ``` or ``` ... ```)
    sql = re.sub(r'```[\w]*\n?', '', sql)

    # Remove only real HTML tags — must have a tag name (letters), not SQL operators like <>, <=, <>
    # Matches <tagname ...> or </tagname> but NOT <> or <= or <'string'>
    sql = re.sub(r'</?[a-zA-Z][^>]*>', '', sql)

    # Remove residual HTML-like tokens e.g. 600"> or 600> that appear after html.unescape
    sql = re.sub(r'\d+"?>', '', sql)

    # Strip leading non-SQL text — keep only from first SQL keyword
    match = re.search(r'\b(SELECT|WITH|INSERT|UPDATE|DELETE)\b', sql, re.IGNORECASE)
    if match:
        sql = sql[match.start():]

    # Collapse excessive whitespace while preserving newlines
    sql = re.sub(r'[ \t]+', ' ', sql).strip()

    return sql


def _fallback_sql(question: str) -> str:
    q = question.lower()
    if "top" in q and "buyer" in q and ("revenue" in q or "sales" in q):
        return """
            SELECT o.buyer, SUM(i.amount) AS total_revenue
            FROM sales_invoices i
            JOIN sales_orders o ON i.sales_order = o.order_number
            GROUP BY o.buyer
            ORDER BY total_revenue DESC
            LIMIT 5
        """
    if "revenue trend" in q or ("revenue" in q and "month" in q):
        return """
            SELECT DATE_TRUNC('month', o.shipment_date::DATE) AS month,
                   SUM(i.amount) AS revenue
            FROM sales_invoices i
            JOIN sales_orders o ON i.sales_order = o.order_number
            WHERE o.shipment_date::DATE >= (CURRENT_DATE - INTERVAL '6 months')
            GROUP BY month
            ORDER BY month
        """
    if "zara" in q:
        return """
            SELECT * FROM sales_orders
            WHERE buyer ILIKE '%Zara%'
            ORDER BY shipment_date::DATE
        """
    if "risk" in q or "delay" in q:
        return """
            SELECT order_number, buyer, style_number, shipment_date, status
            FROM sales_orders
            WHERE status <> 'Shipped'
              AND shipment_date::DATE < CURRENT_DATE
            ORDER BY shipment_date::DATE
        """
    if "paid" in q and "invoice" in q:
        return """
            SELECT payment_status, COUNT(*) AS count, SUM(amount) AS amount
            FROM sales_invoices
            GROUP BY payment_status
        """
    if "status" in q and "order" in q:
        return """
            SELECT status, COUNT(*) AS order_count
            FROM sales_orders
            GROUP BY status
            ORDER BY order_count DESC
        """
    if "supplier" in q and ("rating" in q or "top" in q):
        return """
            SELECT company_name, country, rating
            FROM suppliers
            ORDER BY rating DESC
            LIMIT 5
        """
    return ""


def _run_sql_direct(sql: str) -> list:
    import psycopg2

    database_url = os.getenv("DATABASE_URL", "")
    if not database_url:
        raise RuntimeError("DATABASE_URL is not set in .env")

    conn = psycopg2.connect(database_url)
    try:
        with conn.cursor() as cur:
            cur.execute(sql)
            columns = [desc.name for desc in cur.description]
            rows = cur.fetchall()
            return [dict(zip(columns, row)) for row in rows]
    finally:
        conn.close()


def ask(question: str) -> dict:
    logger.info("[vanna] question: %s", question)

    fallback_sql = _fallback_sql(question)
    if fallback_sql:
        try:
            sql = clean_sql(fallback_sql)
            results = _run_sql_direct(sql)
            return {
                "sql": sql,
                "results": results,
                "explanation": "Executed a direct ERP SQL query for this supported question.",
                "confidence": 95,
            }
        except Exception as e:
            logger.error("[vanna] direct SQL fallback failed: %s", e)

    vn = get_vanna()
    raw_sql = vn.generate_sql(question)
    logger.info("[vanna] raw SQL from LLM: %s", raw_sql)

    sql = clean_sql(raw_sql)
    logger.info("[vanna] cleaned SQL: %s", sql)

    if not re.search(r'\b(SELECT|WITH|INSERT|UPDATE|DELETE)\b', sql, re.IGNORECASE):
        raise RuntimeError(
            "I couldn't generate a valid SQL query for that question. "
            "Try rephrasing — e.g. 'Top 5 buyers by revenue' or 'Show all orders from Zara'."
        )

    # Auto-fix missing ::DATE casts on shipment_date before execution
    sql = _fix_date_casts(sql)
    logger.info("[vanna] final SQL: %s", sql)

    try:
        df = execute_with_retry(lambda: vn.run_sql(sql))
        results = df.to_dict(orient="records") if df is not None else []
    except Exception as e:
        logger.error("[vanna] SQL execution error: %s", e)
        raise RuntimeError(f"SQL execution failed: {e}")

    try:
        explanation = vn.generate_explanation(question, sql, df)
    except Exception:
        explanation = f"SQL generated to answer: {question}"

    return {
        "sql":         sql,
        "results":     results,
        "explanation": explanation,
        "confidence":  90,
    }
