from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from contextlib import asynccontextmanager
import logging
from typing import List, Optional, Dict, Any
from datetime import datetime, date, timezone

from .database import engine, get_db
from .models import Base
from .routers import races, polls, states, health
from .core.config import settings
from .core.auth import verify_api_key

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create database tables
Base.metadata.create_all(bind=engine)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan events for FastAPI app"""
    logger.info("🚀 ElectThemNOW! API starting up...")
    yield
    logger.info("👋 ElectThemNOW! API shutting down...")

# Initialize FastAPI app
app = FastAPI(
    title="ElectThemNOW! API",
    description="""
    ## Real-time Polling Data API
    
    Access comprehensive U.S. electoral polling data with:
    
    * **Real-time aggregations** from 50+ polling organizations
    * **Multi-level coverage** from presidential to local races  
    * **Historical trends** and comparative analysis
    * **Transparent methodology** with full poll metadata
    * **Daily updates** at 9 AM EST
    
    ### Authentication
    All endpoints require an API key passed in the Authorization header:
    ```
    Authorization: Bearer your-api-key-here
    ```
    
    ### Rate Limits
    - **Free Tier**: 1,000 requests/hour, 10,000/day
    - **Pro Tier**: 10,000 requests/hour, 100,000/day
    
    ### Data Sources
    - FiveThirtyEight polling database
    - RealClearPolitics race pages  
    - CNN/SSRS poll releases
    - Local news outlet polling
    - University research centers
    """,
    version="1.0.0",
    contact={
        "name": "ElectThemNOW! API Support",
        "url": "https://electthemnow.com/support",
        "email": "api@electthemnow.com",
    },
    license_info={
        "name": "MIT License",
        "url": "https://opensource.org/licenses/MIT",
    },
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.middleware("http")
async def add_security_headers(request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response

# Security scheme
security = HTTPBearer()

# Include routers
app.include_router(health.router, prefix="/api/v1", tags=["Health"])
app.include_router(races.router, prefix="/api/v1", tags=["Races"])
app.include_router(polls.router, prefix="/api/v1", tags=["Polls"])
app.include_router(states.router, prefix="/api/v1", tags=["States"])

@app.get("/", tags=["Root"])
async def root():
    """API root endpoint with basic information"""
    return {
        "message": "🗳️ Welcome to ElectThemNOW! API",
        "description": "Real-time U.S. electoral polling data aggregation",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/api/v1/health",
        "last_updated": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "features": [
            "Real-time polling aggregation",
            "Multi-level electoral coverage", 
            "Historical trend analysis",
            "Open source methodology",
            "Daily automated updates"
        ]
    }

@app.get("/api/v1/info", tags=["Info"])
async def api_info(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    api_key_data: Dict[str, Any] = Depends(verify_api_key)
):
    """Get API information and your usage statistics"""
    return {
        "api_version": "1.0.0",
        "your_tier": api_key_data.get("tier", "free"),
        "requests_today": api_key_data.get("requests_today", 0),
        "requests_this_hour": api_key_data.get("requests_this_hour", 0),
        "rate_limits": {
            "free": {
                "hourly": 1000,
                "daily": 10000
            },
            "pro": {
                "hourly": 10000,
                "daily": 100000
            }
        },
        "data_freshness": {
            "last_scrape": None,
            "next_scrape": None,
            "status": "unknown",
            "note": "Live scraper metadata not attached in this instance",
        }
    }

# Custom exception handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": exc.detail,
            "status_code": exc.status_code,
            "timestamp": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        },
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG
    )
