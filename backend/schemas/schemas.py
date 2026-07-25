from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from datetime import datetime

class MovieSchema(BaseModel):
    id: int
    tmdb_id: Optional[int] = None
    title: str
    overview: str
    genres: List[str]
    keywords: List[str]
    mood_tags: List[str]
    poster_url: str
    backdrop_url: Optional[str] = None
    trailer_url: str
    imdb_rating: float
    vote_count: Optional[int] = 0
    release_year: int
    runtime: int
    original_language: Optional[str] = "en"
    language_name: Optional[str] = "English"
    popularity: Optional[float] = 10.0
    media_type: Optional[str] = "Movie"
    streaming_platforms: Optional[List[str]] = []
    cast: Optional[List[str]] = []
    director: Optional[str] = ""
    recommendation_reason: Optional[str] = None
    similarity_score: Optional[float] = None
    section: Optional[str] = None
    recommendation_source: Optional[str] = None

    class Config:
        from_attributes = True


class MoodDetectRequest(BaseModel):
    text: str = Field(..., example="I feel lonely today.")

class EmotionScore(BaseModel):
    emotion: str
    score: float

class MoodDetectResponse(BaseModel):
    text: str
    primary_emotion: str
    confidence: float
    emotions: List[EmotionScore]

class RecommendRequest(BaseModel):
    text: str = Field(..., example="I feel lonely today.")
    recommendation_mode: str = Field("Match My Mood")
    top_k: int = Field(10, ge=1, le=20)
    language: Optional[str] = "Any Language"
    streaming_platform: Optional[str] = "Any Platform"
    media_type: Optional[str] = "All Types"
    min_year: Optional[int] = None
    max_year: Optional[int] = None
    session_id: Optional[str] = "default"

class RecommendResponse(BaseModel):
    input_text: str
    detected_emotion: str
    confidence: float
    recommendation_mode: str
    language_filter: Optional[str] = "Any Language"
    platform_filter: Optional[str] = "Any Platform"
    detected_intent: Optional[str] = None
    detected_genres: Optional[List[str]] = None
    detected_subgenre: Optional[str] = None
    detected_context: Optional[str] = None
    detected_entity: Optional[str] = None
    recommendations: List[MovieSchema]
    sections: Optional[Dict[str, List[MovieSchema]]] = None
    ranking_method: Optional[str] = None
    primary_source: Optional[str] = None

class FavoriteCreate(BaseModel):
    movie_id: int

class FavoriteResponse(BaseModel):
    id: int
    movie_id: int
    movie: Optional[MovieSchema] = None
    created_at: datetime

    class Config:
        from_attributes = True

class WatchedCreate(BaseModel):
    movie_id: int

class WatchedResponse(BaseModel):
    id: int
    movie_id: int
    movie: Optional[MovieSchema] = None
    created_at: datetime

    class Config:
        from_attributes = True

class HiddenCreate(BaseModel):
    movie_id: int

class HiddenResponse(BaseModel):
    id: int
    movie_id: int
    movie: Optional[MovieSchema] = None
    created_at: datetime

    class Config:
        from_attributes = True


class HistoryResponse(BaseModel):
    id: int
    text_input: str
    detected_emotion: str
    confidence: float
    recommendation_mode: str
    recommended_movies: List[MovieSchema]
    created_at: datetime

    class Config:
        from_attributes = True
