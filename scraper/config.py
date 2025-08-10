"""
Configuration settings for the scraper
"""

import os
from pydantic_settings import BaseSettings
from typing import List, Dict

class ScraperSettings(BaseSettings):
    # Database connection
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "postgresql://postgres:password123@localhost:5432/electthemnow"
    )
    
    # Redis for caching and rate limiting
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    
    # Logging
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")
    
    # Scraping settings
    MAX_POLL_AGE_DAYS: int = 90
    MIN_SAMPLE_SIZE: int = 100
    CONCURRENT_REQUESTS: int = 5
    REQUEST_DELAY_SECONDS: float = 1.0
    
    # Browser settings for Selenium
    HEADLESS_BROWSER: bool = True
    BROWSER_TIMEOUT: int = 30
    
    # Data source URLs and settings
    FIVETHIRTYEIGHT_BASE_URL: str = "https://projects.fivethirtyeight.com/polls/"
    REALCLEARPOLITICS_BASE_URL: str = "https://www.realclearpolitics.com"
    CNN_POLLS_URL: str = "https://www.cnn.com/election/2024/polls"
    
    # User agents for web scraping
    USER_AGENTS: List[str] = [
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.1 Safari/605.1.15",
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
    ]
    
    # Rate limiting settings per source
    RATE_LIMITS: Dict[str, Dict[str, int]] = {
        "fivethirtyeight": {
            "requests_per_minute": 30,
            "concurrent_requests": 3
        },
        "realclearpolitics": {
            "requests_per_minute": 20,
            "concurrent_requests": 2
        },
        "cnn": {
            "requests_per_minute": 40,
            "concurrent_requests": 4
        }
    }
    
    # Pollster quality ratings (used for weighting)
    POLLSTER_RATINGS: Dict[str, float] = {
        "CNN/SSRS": 4.5,
        "ABC News/Washington Post": 4.3,
        "NBC News/Wall Street Journal": 4.2,
        "CBS News/YouGov": 4.1,
        "Quinnipiac University": 4.0,
        "Fox News": 3.8,
        "Reuters/Ipsos": 3.7,
        "Associated Press-NORC": 4.4,
        "Pew Research Center": 4.6,
        "Gallup": 4.5,
        "Marist College": 4.2,
        "Monmouth University": 4.3,
        "Harvard CAPS/Harris": 3.5,
        "Emerson College": 3.6,
        "Rasmussen Reports": 3.2,
        "Suffolk University": 3.9,
        "SurveyUSA": 3.8,
        "Zogby Analytics": 3.1,
        "Morning Consult": 3.7,
        "The Hill/HarrisX": 3.4
    }
    
    # Methodology quality scores
    METHODOLOGY_SCORES: Dict[str, float] = {
        "live_phone": 1.0,
        "live_phone_online": 0.9,
        "online": 0.8,
        "automated_phone": 0.7,
        "text": 0.6,
        "mail": 0.5,
        "mixed": 0.8
    }
    
    # Population type weights (LV > RV > A)
    POPULATION_WEIGHTS: Dict[str, float] = {
        "LV": 1.0,  # Likely voters
        "RV": 0.9,  # Registered voters
        "A": 0.7,   # Adults
        "V": 1.0    # Voters (general)
    }
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = ScraperSettings()
