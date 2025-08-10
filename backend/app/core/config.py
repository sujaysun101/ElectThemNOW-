from pydantic_settings import BaseSettings
from typing import List
import os

class Settings(BaseSettings):
    # App Settings
    APP_NAME: str = "ElectThemNOW! API"
    VERSION: str = "1.0.0"
    DEBUG: bool = os.getenv("ENVIRONMENT", "development") == "development"
    
    # Database
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "postgresql://postgres:password123@localhost:5432/electthemnow"
    )
    
    # Redis
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    
    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "your-super-secret-key-change-in-production")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # API Keys (in production, these would be stored in database)
    API_KEYS: dict = {
        "demo-key-12345": {
            "tier": "free",
            "daily_limit": 10000,
            "hourly_limit": 1000,
            "user_id": "demo-user"
        },
        "pro-key-67890": {
            "tier": "pro", 
            "daily_limit": 100000,
            "hourly_limit": 10000,
            "user_id": "pro-user"
        }
    }
    
    # CORS
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:3001", 
        "https://electthemnow.com",
        "https://www.electthemnow.com"
    ]
    
    # External APIs (for scraping)
    FIVETHIRTYEIGHT_API_KEY: str = os.getenv("FIVETHIRTYEIGHT_API_KEY", "")
    REALCLEARPOLITICS_URL: str = "https://www.realclearpolitics.com"
    
    # Scraping Settings
    SCRAPE_INTERVAL_HOURS: int = 24
    SCRAPE_TIME_UTC: str = "14:00"  # 9 AM EST
    MAX_POLL_AGE_DAYS: int = 90
    MIN_SAMPLE_SIZE: int = 100
    
    # Aggregation Settings
    RECENCY_DECAY_LAMBDA: float = 0.05  # Exponential decay for poll age
    TOSSUP_THRESHOLD: float = 3.0  # Percentage points for toss-up classification
    CONFIDENCE_LEVEL: float = 0.95  # For confidence intervals
    
    # Rate Limiting
    RATE_LIMIT_REDIS_PREFIX: str = "rate_limit:"
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
