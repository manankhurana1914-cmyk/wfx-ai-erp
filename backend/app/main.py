from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from app.routers import buyers, suppliers, orders, invoices, finished_goods, tech_packs, dashboard, query, products

load_dotenv()

app = FastAPI(title="WFX AI ERP")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://wfx-ai-erp.vercel.app",
        "https://wfx-ai-erp-git-main.vercel.app",
        "https://wfx-ai-erp.onrender.com",
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for router in [buyers.router, suppliers.router, orders.router, invoices.router, finished_goods.router, tech_packs.router, dashboard.router, query.router, products.router]:
    app.include_router(router)


@app.get("/")
def root():
    return {"message": "WFX AI ERP Backend Running"}


@app.get("/health")
def health():
    return {"status": "healthy"}
