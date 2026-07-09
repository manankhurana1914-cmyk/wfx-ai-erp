import math
from fastapi import APIRouter, Query, UploadFile, File, HTTPException
from app.database import supabase

router = APIRouter(prefix="/products", tags=["Products"])

SEARCH_FIELDS = ["style_number", "style_name", "category", "fabric", "color", "season", "brand", "supplier"]


def _ai_trend_score(product: dict) -> int:
    """Deterministic trend score based on product attributes."""
    score = 50
    high_trend_categories = {"T-Shirt", "Hoodie", "Dress", "Shorts"}
    high_trend_fabrics = {"Cotton", "Jersey", "Linen"}
    if product.get("category") in high_trend_categories:
        score += 20
    if any(f in (product.get("fabric") or "") for f in high_trend_fabrics):
        score += 15
    season = product.get("season", "")
    if "SS" in season or "AW" in season:
        score += 10
    margin = (product.get("selling_price", 0) or 0) - (product.get("cost", 0) or 0)
    if margin > 500:
        score += 5
    return min(score, 99)


def _demand_signal(trend_score: int) -> str:
    if trend_score >= 80:
        return "High"
    if trend_score >= 60:
        return "Medium"
    return "Low"


@router.get("/search")
def search_products(q: str = Query("", min_length=1)):
    """Multi-keyword, multi-field, case-insensitive product search."""
    keywords = [kw.strip() for kw in q.split() if kw.strip()]
    if not keywords:
        return {"items": [], "total": 0}

    # Build OR filter across all search fields for each keyword
    # All keywords must match (AND between keywords, OR across fields)
    query = supabase.table("finished_goods").select("*", count="exact")
    for kw in keywords:
        or_clause = ",".join(f"{field}.ilike.%{kw}%" for field in SEARCH_FIELDS)
        query = query.or_(or_clause)

    res = query.limit(50).execute()
    items = res.data or []

    for item in items:
        ts = _ai_trend_score(item)
        item["trend_score"] = ts
        item["ai_demand"] = _demand_signal(ts)

    return {"items": items, "total": res.count or len(items)}


@router.get("")
def list_products(
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=100),
    search: str = Query(""),
    category: str = Query(""),
):
    start = (page - 1) * page_size
    end = start + page_size - 1

    base = supabase.table("finished_goods").select("*", count="exact")
    if category and category != "All":
        base = base.eq("category", category)
    if search:
        or_clause = ",".join(f"{f}.ilike.%{search}%" for f in SEARCH_FIELDS)
        base = base.or_(or_clause)

    count_res = base.execute()
    total = count_res.count or 0

    data_res = base.range(start, end).execute()
    items = data_res.data or []

    for item in items:
        ts = _ai_trend_score(item)
        item["trend_score"] = ts
        item["ai_demand"] = _demand_signal(ts)

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, math.ceil(total / page_size)),
    }


@router.get("/insights")
def product_insights():
    res = supabase.table("finished_goods").select("category,selling_price,cost").execute()
    data = res.data or []
    if not data:
        return []
    categories = {}
    for r in data:
        cat = r.get("category", "Other")
        categories[cat] = categories.get(cat, 0) + 1
    top_cat = max(categories, key=categories.get)
    total = len(data)
    avg_margin = sum((r.get("selling_price", 0) or 0) - (r.get("cost", 0) or 0) for r in data) / total
    return [
        {"intent": "insight", "text": f"{top_cat} is your largest category with {categories[top_cat]} styles", "confidence": 92},
        {"intent": "opportunity", "text": f"Average margin across {total} products is ${avg_margin:,.0f}", "confidence": 88},
        {"intent": "action", "text": "Upload images to enable visual similarity search across your catalog", "confidence": 85},
    ]


@router.post("/image-search")
async def image_search(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    image_bytes = await file.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image must be under 10MB")
    from app.services.image_search_service import search_by_image
    results = search_by_image(image_bytes, top_k=5)
    return {"results": results, "total": len(results)}
