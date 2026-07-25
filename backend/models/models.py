from sqlalchemy import Column, Integer, String, Float, Text, DateTime
from datetime import datetime
from backend.database.database import Base

class Movie(Base):
    __tablename__ = "movies"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    tmdb_id = Column(Integer, unique=True, nullable=True, index=True)

    title = Column(String, nullable=False, index=True)
    overview = Column(Text, nullable=False)
    genres = Column(String, nullable=False) # JSON or comma-separated string
    keywords = Column(String, nullable=False) # JSON or comma-separated string
    mood_tags = Column(String, nullable=False) # JSON or comma-separated string
    poster_url = Column(String, nullable=False)
    backdrop_url = Column(String, nullable=True)
    trailer_url = Column(String, nullable=False)
    imdb_rating = Column(Float, nullable=False, default=7.0)
    vote_count = Column(Integer, nullable=False, default=100)  # TMDB vote_count for quality ranking
    release_year = Column(Integer, nullable=False)
    runtime = Column(Integer, nullable=False)
    original_language = Column(String, nullable=False, default="en", index=True)
    language_name = Column(String, nullable=False, default="English", index=True)
    popularity = Column(Float, nullable=False, default=10.0)
    media_type = Column(String, nullable=False, default="Movie", index=True) # Movie, TV Series, Anime, etc.
    streaming_platforms = Column(String, nullable=False, default='["Netflix", "Prime Video"]')
    cast = Column(String, nullable=True, default='[]')
    director = Column(String, nullable=True, default="")


class Favorite(Base):
    __tablename__ = "favorites"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    movie_id = Column(Integer, nullable=False, unique=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class WatchedMovie(Base):
    __tablename__ = "watched_movies"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    movie_id = Column(Integer, nullable=False, unique=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class HiddenMovie(Base):
    __tablename__ = "hidden_movies"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    movie_id = Column(Integer, nullable=False, unique=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class MoodHistory(Base):
    __tablename__ = "mood_history"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    text_input = Column(Text, nullable=False)
    detected_emotion = Column(String, nullable=False)
    confidence = Column(Float, nullable=False)
    recommendation_mode = Column(String, nullable=False)
    recommended_movie_ids = Column(String, nullable=False) # JSON list string of ids e.g. "[1, 4, 7]"
    created_at = Column(DateTime, default=datetime.utcnow)


class RecommendationHistory(Base):
    """Tracks previously recommended movies to reduce repetition across sessions."""
    __tablename__ = "recommendation_history"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    movie_id = Column(Integer, nullable=False, index=True)
    session_id = Column(String, nullable=False, default="default", index=True)
    recommended_at = Column(DateTime, default=datetime.utcnow, index=True)

