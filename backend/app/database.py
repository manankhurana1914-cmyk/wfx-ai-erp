import os
from dotenv import load_dotenv
from pathlib import Path
from supabase import create_client, Client

# Ensure we load the `.env` from the backend/ folder regardless of CWD
here = Path(__file__).resolve().parent
project_root = here.parent
env_path = project_root / '.env'
if env_path.exists():
    load_dotenv(env_path)
else:
    # Fallback to default loader which searches the current working directory
    load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")

if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
    raise EnvironmentError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env")

# Service role client for backend operations (bypasses RLS)
supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)


def _fetch(table: str) -> list:
    response = supabase.table(table).select("*").execute()
    return response.data


def get_buyers() -> list:
    return _fetch("buyers")


def get_suppliers() -> list:
    return _fetch("suppliers")


def get_orders() -> list:
    return _fetch("orders")


def get_invoices() -> list:
    return _fetch("invoices")


def get_finished_goods() -> list:
    return _fetch("finished_goods")


def get_tech_packs() -> list:
    return _fetch("tech_packs")
