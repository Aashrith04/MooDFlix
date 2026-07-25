import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.database.database import get_db
from backend.models.models import Movie
from backend.schemas.schemas import MovieSchema

router = APIRouter(prefix="/movies", tags=["Movies"])

def format_movie_obj(movie: Movie) -> dict:
    return {
        "id": movie.id,
        "title": movie.title,
        "overview": movie.overview,
        "genres": json.loads(movie.genres) if movie.genres and movie.genres.startswith("[") else [g.strip() for g in movie.genres.split(",")],
        "keywords": json.loads(movie.keywords) if movie.keywords and movie.keywords.startswith("[") else [k.strip() for k in movie.keywords.split(",")],
        "mood_tags": json.loads(movie.mood_tags) if movie.mood_tags and movie.mood_tags.startswith("[") else [m.strip() for m in movie.mood_tags.split(",")],
        "poster_url": movie.poster_url,
        "backdrop_url": movie.backdrop_url or movie.poster_url,
        "trailer_url": movie.trailer_url if movie.trailer_url and "search_query" not in movie.trailer_url and "/results?" not in movie.trailer_url else "",
        "imdb_rating": movie.imdb_rating,
        "release_year": movie.release_year,
        "runtime": movie.runtime,
        "original_language": getattr(movie, "original_language", "en"),
        "language_name": getattr(movie, "language_name", "English"),
        "popularity": getattr(movie, "popularity", 10.0),
        "media_type": getattr(movie, "media_type", "Movie"),
        "streaming_platforms": json.loads(movie.streaming_platforms) if movie.streaming_platforms and movie.streaming_platforms.startswith("[") else [movie.streaming_platforms],
        "cast": json.loads(movie.cast) if movie.cast and movie.cast.startswith("[") else [],
        "director": getattr(movie, "director", "")
    }

@router.get("", response_model=List[MovieSchema])
def get_all_movies(
    search: Optional[str] = None,
    genre: Optional[str] = None,
    language: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Movie)
    if search:
        s_term = f"%{search}%"
        query = query.filter(
            Movie.title.ilike(s_term) | 
            Movie.overview.ilike(s_term) |
            Movie.keywords.ilike(s_term) |
            Movie.genres.ilike(s_term) |
            Movie.director.ilike(s_term) |
            Movie.cast.ilike(s_term)
        )
    
    movies = query.all()
    formatted = [format_movie_obj(m) for m in movies]
    
    if genre:
        formatted = [m for m in formatted if genre.lower() in [g.lower() for g in m["genres"]]]

    if language and language != "Any Language":
        formatted = [m for m in formatted if m["language_name"].lower() == language.lower() or m["original_language"].lower() == language.lower()]
        
    return formatted


@router.get("/{movie_id}", response_model=MovieSchema)
def get_movie_by_id(movie_id: int, db: Session = Depends(get_db)):
    movie = db.query(Movie).filter(Movie.id == movie_id).first()
    if not movie:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Movie with ID {movie_id} not found."
        )
    return format_movie_obj(movie)
