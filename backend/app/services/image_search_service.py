import io
import pickle
import logging
import requests
from pathlib import Path
import numpy as np
from PIL import Image
from typing import Optional, List, Dict
from app.database import supabase

logger = logging.getLogger(__name__)

_model = None
_model_available = True


def get_model():
    """Lazy-load the SentenceTransformer model. If loading fails, mark the
    model as unavailable so callers can degrade gracefully.
    """
    global _model, _model_available
    if not _model_available:
        return None
    if _model is None:
        try:
            from sentence_transformers import SentenceTransformer
            logger.info("[image_search] loading CLIP model...")
            _model = SentenceTransformer("clip-ViT-B-32")
            logger.info("[image_search] CLIP model ready")
        except Exception as e:
            logger.exception("[image_search] failed to load model: %s", e)
            _model_available = False
            return None
    return _model


def _embed_image(img: Image.Image) -> Optional[np.ndarray]:
    model = get_model()
    if model is None:
        return None
    try:
        vec = model.encode(img, convert_to_numpy=True)
        return vec / np.linalg.norm(vec)
    except Exception as e:
        logger.exception("[image_search] model encoding failed: %s", e)
        return None


def _embed_url(url: str) -> Optional[np.ndarray]:
    try:
        resp = requests.get(url, timeout=8)
        resp.raise_for_status()
        img = Image.open(io.BytesIO(resp.content)).convert("RGB")
        return _embed_image(img)
    except Exception as e:
        logger.warning("[image_search] failed to embed %s: %s", url, e)
        return None


def cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))


_embeddings_cache = None

def get_embeddings_cache():
    global _embeddings_cache
    if _embeddings_cache is None:
        cache_path = Path(__file__).resolve().parent / "catalog_embeddings.pkl"
        if cache_path.exists():
            try:
                with open(cache_path, "rb") as f:
                    _embeddings_cache = pickle.load(f)
                logger.info("[image_search] Loaded %d embeddings from cache", len(_embeddings_cache))
            except Exception as e:
                logger.exception("[image_search] Failed to load embeddings cache: %s", e)
                _embeddings_cache = {}
        else:
            logger.warning("[image_search] Embeddings cache file not found at %s", cache_path)
            _embeddings_cache = {}
    return _embeddings_cache


def search_by_image(image_bytes: bytes, top_k: int = 5) -> List[Dict]:
    # If ML model isn't available, return empty results so the API remains
    # responsive in development environments without the full ML stack.
    if not _model_available and get_model() is None:
        logger.warning("[image_search] model unavailable, returning empty results")
        return []

    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except Exception as e:
        logger.exception("[image_search] invalid image bytes: %s", e)
        return []

    query_vec = _embed_image(img)
    if query_vec is None:
        logger.warning("[image_search] embedding failed, returning empty results")
        return []

    # Fetch all products with image_url
    res = supabase.table("finished_goods").select(
        "style_number,style_name,category,fabric,color,season,brand,supplier,cost,selling_price,image_url"
    ).not_.is_("image_url", "null").execute()

    products = res.data or []
    
    # 1. Log: Number of catalog products indexed
    logger.info("[image_search] Number of catalog products indexed: %d", len(products))

    # Load/Get cache
    embeddings_cache = get_embeddings_cache()
    
    # 2. Log: Number of embeddings loaded
    logger.info("[image_search] Number of embeddings loaded: %d", len(embeddings_cache))

    scored = []
    for p in products:
        url = p.get("image_url")
        if not url:
            continue
            
        # Get from cache
        vec = embeddings_cache.get(url)
        
        # Fall back to embedding dynamically if not in cache
        if vec is None:
            logger.info("[image_search] URL %s not in cache, embedding dynamically", url)
            vec = _embed_url(url)
            if vec is not None:
                embeddings_cache[url] = vec
                
        if vec is None:
            continue
            
        sim = cosine_similarity(query_vec, vec)
        scored.append({**p, "similarity": round(sim * 100, 1)})

    scored.sort(key=lambda x: x["similarity"], reverse=True)
    
    # 3. Log: Top 10 similarity scores
    top_scores = [f"{item['style_number']} ({item['similarity']}%)" for item in scored[:10]]
    logger.info("[image_search] Top 10 similarity scores: %s", ", ".join(top_scores))

    results = scored[:top_k]

    # Generate match reason for each result
    for r in results:
        reasons = []
        if r["similarity"] >= 85:
            reasons.append("Very high visual similarity")
        elif r["similarity"] >= 70:
            reasons.append("Strong visual match")
        else:
            reasons.append("Moderate visual similarity")
        reasons.append(f"{r.get('category', '')} · {r.get('color', '')} · {r.get('fabric', '')}")
        r["match_reason"] = " — ".join(reasons)

    return results
