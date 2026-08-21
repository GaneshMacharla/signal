import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.models.signal import RootResponse
from app.routes.health import router as health_router
from app.routes.signals import router as signals_router
from app.routes.overview import router as overview_router
from app.routes.jobs import router as jobs_router
from app.routes.bills import router as bills_router
from app.routes.timeline import router as timeline_router

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s - %(message)s"
)
logger = logging.getLogger("signal.main")

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Backend API for SIGNAL — AI Executive Email Assistant querying Microsoft Fabric OneLake Lakehouse",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["GET", "OPTIONS"],
    allow_headers=["*"],
)

# Root endpoint
@app.get("/", response_model=RootResponse)
def root():
    return {
        "service": "Signal API",
        "status": "running",
        "version": settings.APP_VERSION
    }

# Mount API Routers under /api
app.include_router(health_router, prefix="/api")
app.include_router(signals_router, prefix="/api")
app.include_router(overview_router, prefix="/api")
app.include_router(jobs_router, prefix="/api")
app.include_router(bills_router, prefix="/api")
app.include_router(timeline_router, prefix="/api")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
