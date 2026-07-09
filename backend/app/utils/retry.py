import time
import logging

logger = logging.getLogger(__name__)

def execute_with_retry(query_func, max_retries=3, initial_delay=0.1):
    delay = initial_delay
    for attempt in range(1, max_retries + 1):
        try:
            return query_func()
        except Exception as e:
            err_str = str(e)
            is_transient = any(msg in err_str for msg in [
                "Resource temporarily unavailable",
                "Errno 11",
                "Network is unreachable",
                "connection to server",
                "Timeout",
                "ConnectError",
                "socket",
                "descriptor"
            ])
            if is_transient and attempt < max_retries:
                logger.warning(
                    "Database query failed (attempt %d/%d) due to transient error: %s. Retrying in %.2fs...",
                    attempt, max_retries, err_str, delay
                )
                time.sleep(delay)
                delay *= 2
            else:
                logger.error("Database query failed permanently on attempt %d: %s", attempt, err_str)
                raise e
