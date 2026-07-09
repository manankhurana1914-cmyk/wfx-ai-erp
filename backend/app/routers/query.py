import logging
import time
from fastapi import APIRouter
from pydantic import BaseModel

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/query", tags=["AI Query"])


class QueryRequest(BaseModel):
    question: str


@router.post("/")
def run_query(body: QueryRequest):
    logger.info("[query] received: %s", body.question)
    t0 = time.time()

    try:
        from app.services.vanna_service import ask
        result = ask(body.question)
    except RuntimeError as e:
        # Config errors (missing keys, bad DB URL)
        logger.error("[query] config error: %s", e)
        return {
            "question":    body.question,
            "sql":         "",
            "results":     [],
            "explanation": str(e),
            "confidence":  0,
            "error":       str(e),
        }
    except Exception as e:
        logger.error("[query] unexpected error: %s", e)
        return {
            "question":    body.question,
            "sql":         "",
            "results":     [],
            "explanation": f"Query failed: {e}",
            "confidence":  0,
            "error":       str(e),
        }

    ms = round((time.time() - t0) * 1000)
    logger.info("[query] completed in %dms", ms)

    return {
        "question":    body.question,
        "sql":         result["sql"],
        "results":     result["results"],
        "explanation": result["explanation"],
        "confidence":  result["confidence"],
        "exec_time_ms": ms,
    }
