from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime
import psutil
import os

from ..database import get_db
from ..core.auth import verify_api_key

router = APIRouter()

@router.get("/health")
async def health_check():
    """
    Health check endpoint - no authentication required
    """
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "version": "1.0.0",
        "service": "ElectThemNOW! API"
    }

@router.get("/health/detailed")
async def detailed_health_check(
    db: Session = Depends(get_db),
    api_key_data: dict = Depends(verify_api_key)
):
    """
    Detailed health check with system metrics (requires authentication)
    """
    # Test database connection
    try:
        db.execute("SELECT 1")
        db_status = "healthy"
        db_error = None
    except Exception as e:
        db_status = "unhealthy"
        db_error = str(e)
    
    # System metrics
    memory = psutil.virtual_memory()
    disk = psutil.disk_usage('/')
    
    return {
        "status": "healthy" if db_status == "healthy" else "degraded",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "version": "1.0.0",
        "service": "ElectThemNOW! API",
        "components": {
            "database": {
                "status": db_status,
                "error": db_error
            },
            "system": {
                "cpu_percent": psutil.cpu_percent(interval=1),
                "memory_percent": memory.percent,
                "disk_percent": disk.percent,
                "load_average": os.getloadavg() if hasattr(os, 'getloadavg') else None
            }
        },
        "user_tier": api_key_data.get("tier", "unknown")
    }
