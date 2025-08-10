from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class CandidateBase(BaseModel):
    name: str
    party: str
    polling_average: float
    trend: str

class CandidateDetail(CandidateBase):
    historical_data: List[Dict[str, Any]]

class AggregationBase(BaseModel):
    total_polls: int
    last_updated: str
    confidence_interval: str
    tossup: bool

class RaceBase(BaseModel):
    id: str
    name: str
    race_type: str
    state: Optional[str] = None
    district: Optional[str] = None

class RaceCreate(RaceBase):
    county: Optional[str] = None
    city: Optional[str] = None
    election_date: datetime

class RaceUpdate(BaseModel):
    name: Optional[str] = None
    is_active: Optional[bool] = None

class RaceResponse(RaceBase):
    candidates: List[CandidateBase]
    aggregation: AggregationBase

class PollResultBase(BaseModel):
    id: str
    pollster: str
    date: str
    sample_size: int
    methodology: str
    results: Dict[str, float]

class RaceDetailResponse(RaceBase):
    candidates: List[CandidateDetail]
    recent_polls: List[PollResultBase]

class Config:
    from_attributes = True
