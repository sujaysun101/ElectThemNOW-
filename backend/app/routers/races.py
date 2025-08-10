from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, date

from ..database import get_db
from ..core.auth import verify_api_key
from ..models import Race, Candidate, Aggregation, Poll
from ..schemas.races import RaceResponse, RaceDetailResponse, RaceCreate, RaceUpdate

router = APIRouter()

@router.get("/races", response_model=List[RaceResponse])
async def get_races(
    state: Optional[str] = Query(None, description="Filter by state code (e.g., 'CA')"),
    race_type: Optional[str] = Query(None, description="Filter by race type: presidential, senate, house, local"),
    limit: int = Query(50, ge=1, le=500, description="Number of results to return"),
    offset: int = Query(0, ge=0, description="Number of results to skip"),
    db: Session = Depends(get_db),
    api_key_data: dict = Depends(verify_api_key)
):
    """
    Get all current race data with polling aggregations
    """
    query = db.query(Race).filter(Race.is_active == True)
    
    if state:
        query = query.filter(Race.state == state.upper())
    
    if race_type:
        valid_types = ["presidential", "senate", "house", "local"]
        if race_type.lower() not in valid_types:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid race_type. Must be one of: {', '.join(valid_types)}"
            )
        query = query.filter(Race.race_type == race_type.lower())
    
    races = query.offset(offset).limit(limit).all()
    
    # Mock aggregation data for now (in production, this would come from the aggregations table)
    result = []
    for race in races:
        # Get latest aggregation
        latest_agg = db.query(Aggregation).filter(
            Aggregation.race_id == race.id
        ).order_by(Aggregation.date_calculated.desc()).first()
        
        # Mock data if no aggregation exists
        if not latest_agg:
            mock_candidates = [
                {
                    "name": "Democratic Candidate",
                    "party": "Democrat", 
                    "polling_average": 48.5,
                    "trend": "+1.2"
                },
                {
                    "name": "Republican Candidate",
                    "party": "Republican",
                    "polling_average": 46.8, 
                    "trend": "-0.8"
                }
            ]
            mock_aggregation = {
                "total_polls": 15,
                "last_updated": datetime.utcnow().isoformat() + "Z",
                "confidence_interval": "±2.1%",
                "tossup": abs(48.5 - 46.8) <= 3.0
            }
        else:
            mock_candidates = latest_agg.aggregation_data.get("candidates", [])
            mock_aggregation = {
                "total_polls": latest_agg.total_polls,
                "last_updated": latest_agg.date_calculated.isoformat() + "Z",
                "confidence_interval": latest_agg.aggregation_data.get("confidence_interval", "±2.5%"),
                "tossup": latest_agg.aggregation_data.get("tossup", False)
            }
        
        result.append({
            "id": race.id,
            "name": race.name,
            "race_type": race.race_type,
            "state": race.state,
            "district": race.district,
            "candidates": mock_candidates,
            "aggregation": mock_aggregation
        })
    
    return result

@router.get("/races/{race_id}", response_model=RaceDetailResponse)
async def get_race(
    race_id: str,
    db: Session = Depends(get_db),
    api_key_data: dict = Depends(verify_api_key)
):
    """
    Get detailed information for a specific race
    """
    race = db.query(Race).filter(Race.id == race_id, Race.is_active == True).first()
    
    if not race:
        raise HTTPException(status_code=404, detail="Race not found")
    
    # Get candidates
    candidates = db.query(Candidate).filter(Candidate.race_id == race_id).all()
    
    # Get recent polls
    recent_polls = db.query(Poll).filter(
        Poll.race_id == race_id,
        Poll.is_active == True
    ).order_by(Poll.date_published.desc()).limit(10).all()
    
    # Get latest aggregation
    latest_agg = db.query(Aggregation).filter(
        Aggregation.race_id == race_id
    ).order_by(Aggregation.date_calculated.desc()).first()
    
    # Format response (with mock data for demo)
    return {
        "id": race.id,
        "name": race.name,
        "race_type": race.race_type,
        "state": race.state,
        "district": race.district,
        "candidates": [
            {
                "name": candidate.name,
                "party": candidate.party,
                "polling_average": 48.5 if candidate.party == "Democrat" else 46.8,
                "trend": "+1.2" if candidate.party == "Democrat" else "-0.8",
                "historical_data": [
                    {"date": "2024-08-01", "average": 47.3},
                    {"date": "2024-07-31", "average": 47.8}
                ]
            }
            for candidate in candidates
        ] if candidates else [
            {
                "name": "Democratic Candidate",
                "party": "Democrat",
                "polling_average": 48.5,
                "trend": "+1.2",
                "historical_data": [
                    {"date": "2024-08-01", "average": 47.3},
                    {"date": "2024-07-31", "average": 47.8}
                ]
            }
        ],
        "recent_polls": [
            {
                "id": f"poll-{poll.id}",
                "pollster": poll.pollster.name if poll.pollster else "Mock Pollster",
                "date": poll.date_published.isoformat(),
                "sample_size": poll.sample_size,
                "methodology": poll.methodology or "Live Phone",
                "results": {
                    "Democratic Candidate": 49,
                    "Republican Candidate": 45
                }
            }
            for poll in recent_polls
        ] if recent_polls else [
            {
                "id": "poll-123",
                "pollster": "CNN/SSRS",
                "date": "2024-08-01T00:00:00",
                "sample_size": 1004,
                "methodology": "Live Phone",
                "results": {
                    "Democratic Candidate": 49,
                    "Republican Candidate": 45
                }
            }
        ]
    }

@router.post("/races", response_model=RaceResponse)
async def create_race(
    race: RaceCreate,
    db: Session = Depends(get_db),
    api_key_data: dict = Depends(verify_api_key)
):
    """
    Create a new race (admin only)
    """
    # Check if user has admin permissions
    if api_key_data.get("tier") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Check if race already exists
    existing_race = db.query(Race).filter(Race.id == race.id).first()
    if existing_race:
        raise HTTPException(status_code=400, detail="Race already exists")
    
    db_race = Race(**race.dict())
    db.add(db_race)
    db.commit()
    db.refresh(db_race)
    
    return db_race
