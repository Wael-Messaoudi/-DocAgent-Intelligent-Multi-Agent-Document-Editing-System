from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api import routes_analysis, routes_changes, routes_chat, routes_documents
from app.config import get_settings
from app.services.llm_client import LLMError

settings = get_settings()

app = FastAPI(
    title="DocAgent API",
    description="Assistant documentaire multi-agents (analyse, correction, cohérence, synthèse).",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(routes_documents.router)
app.include_router(routes_analysis.router)
app.include_router(routes_chat.router)
app.include_router(routes_changes.router)


@app.exception_handler(LLMError)
async def llm_error_handler(_: Request, exc: LLMError):
    return JSONResponse(status_code=502, content={"detail": str(exc)})


@app.get("/api/health", tags=["system"])
def health():
    return {"status": "ok", "provider": settings.llm_provider, "model": settings.llm_model}
