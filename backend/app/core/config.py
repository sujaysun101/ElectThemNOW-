from typing import Any, Dict, List
import json
import os

from pydantic_settings import BaseSettings

INSECURE_PLACEHOLDERS = frozenset({
    "",
    "your-super-secret-key-change-in-production",
    "changeme",
    "secret",
})


def _load_api_keys(environment: str) -> Dict[str, Any]:
    raw = os.getenv("API_KEYS_JSON", "").strip()
    if raw:
        parsed = json.loads(raw)
        if isinstance(parsed, dict):
            return parsed
    if environment in ("prod", "production"):
        return {}
    return {
        "demo-key-12345": {
            "tier": "free",
            "daily_limit": 10000,
            "hourly_limit": 1000,
            "user_id": "demo-user",
        },
    }


def _resolve_secret_key(environment: str) -> str:
    val = os.getenv("SECRET_KEY", "").strip()
    if environment in ("prod", "production") and (val in INSECURE_PLACEHOLDERS or len(val) < 32):
        raise RuntimeError(
            "SECRET_KEY must be set to a random secret of at least 32 characters in production"
        )
    return val or "dev-only-local-secret-do-not-use-in-prod"


class Settings(BaseSettings):
    # App Settings
    APP_NAME: str = "ElectThemNOW! API"
    VERSION: str = "1.0.0"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development").strip().lower()
    DEBUG: bool = os.getenv("ENVIRONMENT", "development").strip().lower() == "development"

    # Database (set DATABASE_URL via env in production; no embedded password defaults)
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./electthemnow_dev.db")

    # Redis
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")

    # Security
    SECRET_KEY: str = _resolve_secret_key(os.getenv("ENVIRONMENT", "development").strip().lower())
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # API Keys (override via API_KEYS_JSON env var; disabled by default in production)
    API_KEYS: dict = _load_api_keys(os.getenv("ENVIRONMENT", "development").strip().lower())

    # CORS
    ALLOWED_ORIGINS: List[str] = [
        origin.strip()
        for origin in os.getenv(
            "ALLOWED_ORIGINS",
            "http://localhost:3000,http://localhost:3001,https://electthemnow.com,https://www.electthemnow.com",
        ).split(",")
        if origin.strip()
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
