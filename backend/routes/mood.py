import json
import logging
import traceback
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.database.database import get_db
from backend.schemas.schemas import (
    MoodDetectRequest, MoodDetectResponse,
    RecommendRequest, RecommendResponse
)
from backend.services.emotion_service import emotion_service
from backend.services.recommendation_service import recommendation_engine
from backend.models.models import MoodHistory

logger = logging.getLogger("moodflix")
router = APIRouter(tags=["Mood & Recommendation"])

@router.post("/detect-mood", response_model=MoodDetectResponse)
def detect_mood(payload: MoodDetectRequest):
    """
    Detect emotion from text input using HuggingFace NLP and semantic transformers.
    """
    if not payload.text or not payload.text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Input text cannot be empty."
        )
    try:
        result = emotion_service.detect_emotion(payload.text)
        return result
    except Exception as e:
        logger.error(f"❌ Error in /detect-mood: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Emotion detection failed: {str(e)}"
        )

@router.post("/recommend", response_model=RecommendResponse)
def recommend_movies(payload: RecommendRequest, db: Session = Depends(get_db)):
    """
    Generate semantic movie recommendations based on detected user emotion, strategy mode, and optional filters.
    Saves recommendation query to MoodHistory timeline.
    """
    if not payload.text or not payload.text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Input text cannot be empty."
        )

    try:
        res = recommendation_engine.recommend(
            db=db,
            user_text=payload.text,
            recommendation_mode=payload.recommendation_mode or "Match My Mood",
            top_k=payload.top_k or 10,
            language=payload.language or "Any Language",
            streaming_platform=payload.streaming_platform or "Any Platform",
            media_type=payload.media_type or "All Types",
            min_year=payload.min_year,
            max_year=payload.max_year,
            session_id=payload.session_id or "default",
        )
    except Exception as e:
        logger.error(f"❌ Error executing recommendation_engine.recommend(): {e}\n{traceback.format_exc()}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Recommendation engine error: {str(e)}"
        )

    # Persist in MoodHistory safely without blocking recommendation output on DB write errors
    try:
        rec_ids = [m["id"] for m in res.get("recommendations", []) if isinstance(m, dict) and "id" in m and m["id"]]
        history_entry = MoodHistory(
            text_input=payload.text,
            detected_emotion=res.get("detected_emotion", "Neutral"),
            confidence=float(res.get("confidence", 0.9)),
            recommendation_mode=payload.recommendation_mode or "Match My Mood",
            recommended_movie_ids=json.dumps(rec_ids)
        )
        db.add(history_entry)
        db.commit()
    except Exception as e:
        logger.warning(f"⚠️ Non-fatal: Could not persist MoodHistory entry: {e}")
        db.rollback()

    return res


