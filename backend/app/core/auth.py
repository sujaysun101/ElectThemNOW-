from fastapi import HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Dict, Any
from datetime import datetime, timezone
import hmac
import json
import logging

import redis

from .config import settings

logger = logging.getLogger(__name__)

# Redis connection for rate limiting
redis_client = redis.from_url(settings.REDIS_URL)
security = HTTPBearer()

async def verify_api_key(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> Dict[str, Any]:
    """
    Verify API key and return user information with rate limiting
    """
    token = credentials.credentials

    # Timing-safe API key lookup
    matched_data = None
    for configured_key, meta in settings.API_KEYS.items():
        if hmac.compare_digest(token, configured_key):
            matched_data = meta
            break
    if matched_data is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid API key"
        )

    api_key_data = matched_data.copy()
    user_id = api_key_data["user_id"]

    # Check rate limits
    now = datetime.now(timezone.utc)
    hour_key = f"{settings.RATE_LIMIT_REDIS_PREFIX}hour:{user_id}:{now.strftime('%Y%m%d%H')}"
    day_key = f"{settings.RATE_LIMIT_REDIS_PREFIX}day:{user_id}:{now.strftime('%Y%m%d')}"
    
    try:
        # Get current usage
        hourly_requests = redis_client.get(hour_key)
        daily_requests = redis_client.get(day_key)
        
        hourly_count = int(hourly_requests) if hourly_requests else 0
        daily_count = int(daily_requests) if daily_requests else 0
        
        # Check limits
        if hourly_count >= api_key_data["hourly_limit"]:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Hourly rate limit exceeded ({api_key_data['hourly_limit']} requests/hour)"
            )
            
        if daily_count >= api_key_data["daily_limit"]:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Daily rate limit exceeded ({api_key_data['daily_limit']} requests/day)"
            )
        
        # Increment counters
        pipe = redis_client.pipeline()
        pipe.incr(hour_key)
        pipe.expire(hour_key, 3600)  # 1 hour
        pipe.incr(day_key) 
        pipe.expire(day_key, 86400)  # 24 hours
        pipe.execute()
        
        # Add usage info to return data
        api_key_data["requests_this_hour"] = hourly_count + 1
        api_key_data["requests_today"] = daily_count + 1
        
    except redis.RedisError as exc:
        logger.warning("Redis rate-limiter unavailable for user %s: %s", user_id, exc)
        api_key_data["rate_limit_status"] = "degraded"
    
    return api_key_data

def create_api_key(user_id: str, tier: str = "free") -> str:
    """
    Create a new API key (utility function for user registration)
    """
    import secrets
    import string
    
    # Generate secure random API key
    alphabet = string.ascii_letters + string.digits
    api_key = ''.join(secrets.choice(alphabet) for _ in range(32))
    
    # In production, this would be stored in database
    limits = {
        "free": {"daily_limit": 10000, "hourly_limit": 1000},
        "pro": {"daily_limit": 100000, "hourly_limit": 10000}
    }
    
    key_data = {
        "tier": tier,
        "user_id": user_id,
        **limits.get(tier, limits["free"])
    }
    
    # This would normally be saved to database
    settings.API_KEYS[api_key] = key_data
    
    return api_key

async def get_current_user(api_key_data: Dict[str, Any] = Depends(verify_api_key)) -> Dict[str, Any]:
    """
    Get current user information from API key
    """
    return {
        "user_id": api_key_data["user_id"],
        "tier": api_key_data["tier"],
        "daily_limit": api_key_data["daily_limit"],
        "hourly_limit": api_key_data["hourly_limit"]
    }
