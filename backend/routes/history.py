import json
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.database.database import get_db
from backend.models.models import MoodHistory, Movie
from backend.schemas.schemas import HistoryResponse
from backend.routes.movies import format_movie_obj

router = APIRouter(prefix="/history", tags=["Mood History"])

@router.get("", response_model=List[HistoryResponse])
def get_mood_history(db: Session = Depends(get_db)):
    entries = db.query(MoodHistory).order_by(MoodHistory.created_at.desc()).all()
    results = []
    
    for entry in entries:
        try:
            m_ids = json.loads(entry.recommended_movie_ids)
        except Exception:
            m_ids = []

        movies = db.query(Movie).filter(Movie.id.in_(m_ids)).all() if m_ids else []
        formatted_movies = [format_movie_obj(m) for m in movies]

        results.append({
            "id": entry.id,
            "text_input": entry.text_input,
            "detected_emotion": entry.detected_emotion,
            "confidence": entry.confidence,
            "recommendation_mode": entry.recommendation_mode,
            "recommended_movies": formatted_movies,
            "created_at": entry.created_at
        })
        
    return results
