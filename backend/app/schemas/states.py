from pydantic import BaseModel
from typing import Dict, List

class PollingAverage(BaseModel):
    democrat: float
    republican: float
    other: float

class StateBase(BaseModel):
    state_code: str
    state_name: str
    race_type: str
    total_races: int
    polling_average: PollingAverage
    lean: str  # "democrat", "republican", "tossup"
    confidence: str  # "high", "medium", "low"
    margin: float
    tossup_races: int
    last_updated: str

class StateResponse(StateBase):
    pass

class RaceDetail(BaseModel):
    id: str
    name: str
    race_type: str
    district: str = None
    polling_average: PollingAverage
    lean: str
    margin: float
    tossup: bool
    total_polls: int
    last_updated: str

class StateSummary(BaseModel):
    democrat_leading: int
    republican_leading: int
    tossups: int

class StateDetailResponse(BaseModel):
    state_code: str
    state_name: str
    total_races: int
    races: List[RaceDetail]
    summary: StateSummary

class Config:
    from_attributes = True
