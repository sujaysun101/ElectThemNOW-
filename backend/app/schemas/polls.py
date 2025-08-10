from pydantic import BaseModel
from typing import Dict, Optional
from datetime import datetime

class PollsterInfo(BaseModel):
    name: str
    rating: Optional[float] = None
    bias: Optional[float] = None
    methodology_score: Optional[float] = None

class PollBase(BaseModel):
    id: int
    race_id: str
    pollster: str
    date_conducted_start: str
    date_conducted_end: str
    date_published: str
    sample_size: int
    margin_of_error: Optional[float] = None
    methodology: Optional[str] = None
    population: Optional[str] = None
    results: Dict[str, float]
    weight: Optional[float] = None
    url: Optional[str] = None

class PollResponse(PollBase):
    pass

class PollDetailResponse(PollBase):
    race_name: str
    pollster: PollsterInfo
    notes: Optional[str] = None

class Config:
    from_attributes = True
