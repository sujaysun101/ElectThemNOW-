from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base

class Race(Base):
    """Electoral race model"""
    __tablename__ = "races"
    
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    race_type = Column(String, nullable=False)  # presidential, senate, house, local
    state = Column(String, nullable=True)  # Two-letter state code
    district = Column(String, nullable=True)  # District number for house races
    county = Column(String, nullable=True)  # County for local races
    city = Column(String, nullable=True)  # City for local races
    election_date = Column(DateTime, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    polls = relationship("Poll", back_populates="race")
    candidates = relationship("Candidate", back_populates="race")
    aggregations = relationship("Aggregation", back_populates="race")

class Candidate(Base):
    """Candidate model"""
    __tablename__ = "candidates"
    
    id = Column(Integer, primary_key=True, index=True)
    race_id = Column(String, ForeignKey("races.id"), nullable=False)
    name = Column(String, nullable=False)
    party = Column(String, nullable=False)  # Democrat, Republican, Independent, etc.
    incumbent = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    race = relationship("Race", back_populates="candidates")
    poll_results = relationship("PollResult", back_populates="candidate")

class Pollster(Base):
    """Pollster organization model"""
    __tablename__ = "pollsters"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    url = Column(String, nullable=True)
    rating = Column(Float, nullable=True)  # 538-style rating (A+, A, B+, etc. converted to numeric)
    bias = Column(Float, nullable=True)  # Lean (positive = Republican, negative = Democrat)
    methodology_score = Column(Float, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    polls = relationship("Poll", back_populates="pollster")

class Poll(Base):
    """Individual poll model"""
    __tablename__ = "polls"
    
    id = Column(Integer, primary_key=True, index=True)
    race_id = Column(String, ForeignKey("races.id"), nullable=False)
    pollster_id = Column(Integer, ForeignKey("pollsters.id"), nullable=False)
    date_conducted_start = Column(DateTime, nullable=False)
    date_conducted_end = Column(DateTime, nullable=False)
    date_published = Column(DateTime, nullable=False)
    sample_size = Column(Integer, nullable=False)
    margin_of_error = Column(Float, nullable=True)
    methodology = Column(String, nullable=True)  # Live phone, online, automated, etc.
    population = Column(String, nullable=True)  # RV (registered voters), LV (likely voters), A (adults)
    url = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    weight = Column(Float, nullable=True)  # Calculated weight for aggregation
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    race = relationship("Race", back_populates="polls")
    pollster = relationship("Pollster", back_populates="polls")
    results = relationship("PollResult", back_populates="poll")

class PollResult(Base):
    """Individual poll results for each candidate"""
    __tablename__ = "poll_results"
    
    id = Column(Integer, primary_key=True, index=True)
    poll_id = Column(Integer, ForeignKey("polls.id"), nullable=False)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    percentage = Column(Float, nullable=False)
    
    # Relationships
    poll = relationship("Poll", back_populates="results")
    candidate = relationship("Candidate", back_populates="poll_results")

class Aggregation(Base):
    """Aggregated polling results for races"""
    __tablename__ = "aggregations"
    
    id = Column(Integer, primary_key=True, index=True)
    race_id = Column(String, ForeignKey("races.id"), nullable=False)
    date_calculated = Column(DateTime, nullable=False)
    total_polls = Column(Integer, nullable=False)
    aggregation_data = Column(JSON, nullable=False)  # Stores candidate averages, CI, etc.
    methodology_version = Column(String, nullable=False)  # Track methodology changes
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    race = relationship("Race", back_populates="aggregations")

class ScrapingLog(Base):
    """Log of scraping activities"""
    __tablename__ = "scraping_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    source = Column(String, nullable=False)  # fivethirtyeight, realclearpolitics, etc.
    start_time = Column(DateTime, nullable=False)
    end_time = Column(DateTime, nullable=True)
    status = Column(String, nullable=False)  # success, error, in_progress
    polls_found = Column(Integer, default=0)
    polls_added = Column(Integer, default=0)
    polls_updated = Column(Integer, default=0)  
    error_message = Column(Text, nullable=True)
    metadata = Column(JSON, nullable=True)  # Additional scraping metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
