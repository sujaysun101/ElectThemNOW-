from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from ..database import get_db
from ..core.auth import verify_api_key
from ..models import Race, Aggregation
from ..schemas.states import StateResponse

router = APIRouter()

# US States mapping
US_STATES = {
    'AL': 'Alabama', 'AK': 'Alaska', 'AZ': 'Arizona', 'AR': 'Arkansas',
    'CA': 'California', 'CO': 'Colorado', 'CT': 'Connecticut', 'DE': 'Delaware',
    'FL': 'Florida', 'GA': 'Georgia', 'HI': 'Hawaii', 'ID': 'Idaho',
    'IL': 'Illinois', 'IN': 'Indiana', 'IA': 'Iowa', 'KS': 'Kansas',
    'KY': 'Kentucky', 'LA': 'Louisiana', 'ME': 'Maine', 'MD': 'Maryland',
    'MA': 'Massachusetts', 'MI': 'Michigan', 'MN': 'Minnesota', 'MS': 'Mississippi',
    'MO': 'Missouri', 'MT': 'Montana', 'NE': 'Nebraska', 'NV': 'Nevada',
    'NH': 'New Hampshire', 'NJ': 'New Jersey', 'NM': 'New Mexico', 'NY': 'New York',
    'NC': 'North Carolina', 'ND': 'North Dakota', 'OH': 'Ohio', 'OK': 'Oklahoma',
    'OR': 'Oregon', 'PA': 'Pennsylvania', 'RI': 'Rhode Island', 'SC': 'South Carolina',
    'SD': 'South Dakota', 'TN': 'Tennessee', 'TX': 'Texas', 'UT': 'Utah',
    'VT': 'Vermont', 'VA': 'Virginia', 'WA': 'Washington', 'WV': 'West Virginia',
    'WI': 'Wisconsin', 'WY': 'Wyoming', 'DC': 'District of Columbia'
}

@router.get("/states", response_model=List[StateResponse])
async def get_states(
    race_type: Optional[str] = Query(None, description="Filter by race type: presidential, senate, house, local"),
    db: Session = Depends(get_db),
    api_key_data: dict = Depends(verify_api_key)
):
    """
    Get aggregated data for all states
    """
    # Validate race_type
    if race_type:
        valid_types = ["presidential", "senate", "house", "local"]
        if race_type.lower() not in valid_types:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid race_type. Must be one of: {', '.join(valid_types)}"
            )
    
    result = []
    
    for state_code, state_name in US_STATES.items():
        # Get races for this state
        query = db.query(Race).filter(
            Race.state == state_code,
            Race.is_active == True
        )
        
        if race_type:
            query = query.filter(Race.race_type == race_type.lower())
        
        races = query.all()
        
        # Calculate state-level aggregation
        total_races = len(races)
        if total_races == 0:
            continue
        
        # Mock aggregation data (in production, this would be calculated from real data)
        dem_total = 0
        rep_total = 0
        tossup_count = 0
        
        for race in races:
            # Get latest aggregation for this race
            latest_agg = db.query(Aggregation).filter(
                Aggregation.race_id == race.id
            ).order_by(Aggregation.date_calculated.desc()).first()
            
            if latest_agg and latest_agg.aggregation_data:
                agg_data = latest_agg.aggregation_data
                if agg_data.get("tossup"):
                    tossup_count += 1
                else:
                    # Determine leader based on aggregation data
                    candidates = agg_data.get("candidates", [])
                    if candidates:
                        dem_candidate = next((c for c in candidates if c.get("party") == "Democrat"), None)
                        rep_candidate = next((c for c in candidates if c.get("party") == "Republican"), None)
                        
                        if dem_candidate and rep_candidate:
                            dem_avg = dem_candidate.get("polling_average", 0)
                            rep_avg = rep_candidate.get("polling_average", 0)
                            
                            if dem_avg > rep_avg:
                                dem_total += 1
                            else:
                                rep_total += 1
                        else:
                            tossup_count += 1
                    else:
                        tossup_count += 1
            else:
                # Use mock data
                import random
                random.seed(hash(race.id))  # Deterministic randomness
                if random.random() < 0.2:  # 20% chance of tossup
                    tossup_count += 1
                elif random.random() < 0.5:  # 50/50 for remaining
                    dem_total += 1
                else:
                    rep_total += 1
        
        # Determine overall state lean
        if tossup_count > total_races * 0.3:  # More than 30% tossups
            lean = "tossup"
            confidence = "low"
        elif dem_total > rep_total:
            lean = "democrat"
            confidence = "high" if dem_total > rep_total * 1.5 else "medium"
        elif rep_total > dem_total:
            lean = "republican" 
            confidence = "high" if rep_total > dem_total * 1.5 else "medium"
        else:
            lean = "tossup"
            confidence = "low"
        
        # Calculate mock polling averages
        dem_avg = 45 + (dem_total / total_races) * 15  # 45-60% range
        rep_avg = 100 - dem_avg - 5  # Remainder minus other
        
        result.append({
            "state_code": state_code,
            "state_name": state_name,
            "race_type": race_type or "all",
            "total_races": total_races,
            "polling_average": {
                "democrat": round(dem_avg, 1),
                "republican": round(rep_avg, 1),
                "other": 5.0
            },
            "lean": lean,
            "confidence": confidence,
            "margin": abs(dem_avg - rep_avg),
            "tossup_races": tossup_count,
            "last_updated": datetime.utcnow().isoformat() + "Z"
        })
    
    # Sort by state name
    result.sort(key=lambda x: x["state_name"])
    
    return result

@router.get("/states/{state_code}")
async def get_state_detail(
    state_code: str,
    race_type: Optional[str] = Query(None, description="Filter by race type"),
    db: Session = Depends(get_db),
    api_key_data: dict = Depends(verify_api_key)
):
    """
    Get detailed information for a specific state
    """
    state_code = state_code.upper()
    
    if state_code not in US_STATES:
        raise HTTPException(status_code=404, detail="State not found")
    
    state_name = US_STATES[state_code]
    
    # Get races for this state
    query = db.query(Race).filter(
        Race.state == state_code,
        Race.is_active == True
    )
    
    if race_type:
        valid_types = ["presidential", "senate", "house", "local"]
        if race_type.lower() not in valid_types:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid race_type. Must be one of: {', '.join(valid_types)}"
            )
        query = query.filter(Race.race_type == race_type.lower())
    
    races = query.all()
    
    if not races:
        raise HTTPException(
            status_code=404, 
            detail=f"No races found for {state_name}" + (f" in {race_type} category" if race_type else "")
        )
    
    # Format race details
    race_details = []
    for race in races:
        # Get latest aggregation
        latest_agg = db.query(Aggregation).filter(
            Aggregation.race_id == race.id
        ).order_by(Aggregation.date_calculated.desc()).first()
        
        # Mock aggregation data
        race_details.append({
            "id": race.id,
            "name": race.name,
            "race_type": race.race_type,
            "district": race.district,
            "polling_average": {
                "democrat": 48.5,
                "republican": 46.8,
                "other": 4.7
            },
            "lean": "democrat",
            "margin": 1.7,
            "tossup": False,
            "total_polls": latest_agg.total_polls if latest_agg else 12,
            "last_updated": latest_agg.date_calculated.isoformat() + "Z" if latest_agg else datetime.utcnow().isoformat() + "Z"
        })
    
    return {
        "state_code": state_code,
        "state_name": state_name,
        "total_races": len(races),
        "races": race_details,
        "summary": {
            "democrat_leading": len([r for r in race_details if r["lean"] == "democrat"]),
            "republican_leading": len([r for r in race_details if r["lean"] == "republican"]),
            "tossups": len([r for r in race_details if r["tossup"]])
        }
    }
