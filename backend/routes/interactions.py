from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.database.database import get_db
from backend.models.models import WatchedMovie, HiddenMovie, Movie
from backend.schemas.schemas import (
    WatchedCreate, WatchedResponse,
    HiddenCreate, HiddenResponse
)
from backend.routes.movies import format_movie_obj

router = APIRouter(tags=["Movie Interactions"])

# --- Watched Movies Endpoints ---

@router.get("/watched", response_model=List[WatchedResponse])
def get_watched_movies(db: Session = Depends(get_db)):
    entries = db.query(WatchedMovie).all()
    results = []
    for entry in entries:
        movie = db.query(Movie).filter(Movie.id == entry.movie_id).first()
        results.append({
            "id": entry.id,
            "movie_id": entry.movie_id,
            "movie": format_movie_obj(movie) if movie else None,
            "created_at": entry.created_at
        })
    return results

@router.post("/watched", response_model=WatchedResponse, status_code=status.HTTP_201_CREATED)
def add_watched_movie(payload: WatchedCreate, db: Session = Depends(get_db)):
    existing = db.query(WatchedMovie).filter(WatchedMovie.movie_id == payload.movie_id).first()
    movie = db.query(Movie).filter(Movie.id == payload.movie_id).first()

    if existing:
        return {
            "id": existing.id,
            "movie_id": existing.movie_id,
            "movie": format_movie_obj(movie) if movie else None,
            "created_at": existing.created_at
        }

    new_entry = WatchedMovie(movie_id=payload.movie_id)
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)

    return {
        "id": new_entry.id,
        "movie_id": new_entry.movie_id,
        "movie": format_movie_obj(movie) if movie else None,
        "created_at": new_entry.created_at
    }

@router.delete("/watched/{movie_id}", status_code=status.HTTP_200_OK)
def remove_watched_movie(movie_id: int, db: Session = Depends(get_db)):
    entry = db.query(WatchedMovie).filter(WatchedMovie.movie_id == movie_id).first()
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Watched entry not found."
        )
    db.delete(entry)
    db.commit()
    return {"message": "Watched entry successfully removed.", "movie_id": movie_id}


# --- Hidden Movies Endpoints ---

@router.get("/hidden", response_model=List[HiddenResponse])
def get_hidden_movies(db: Session = Depends(get_db)):
    entries = db.query(HiddenMovie).all()
    results = []
    for entry in entries:
        movie = db.query(Movie).filter(Movie.id == entry.movie_id).first()
        results.append({
            "id": entry.id,
            "movie_id": entry.movie_id,
            "movie": format_movie_obj(movie) if movie else None,
            "created_at": entry.created_at
        })
    return results

@router.post("/hidden", response_model=HiddenResponse, status_code=status.HTTP_201_CREATED)
def add_hidden_movie(payload: HiddenCreate, db: Session = Depends(get_db)):
    existing = db.query(HiddenMovie).filter(HiddenMovie.movie_id == payload.movie_id).first()
    movie = db.query(Movie).filter(Movie.id == payload.movie_id).first()

    if existing:
        return {
            "id": existing.id,
            "movie_id": existing.movie_id,
            "movie": format_movie_obj(movie) if movie else None,
            "created_at": existing.created_at
        }

    new_entry = HiddenMovie(movie_id=payload.movie_id)
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)

    return {
        "id": new_entry.id,
        "movie_id": new_entry.movie_id,
        "movie": format_movie_obj(movie) if movie else None,
        "created_at": new_entry.created_at
    }

@router.delete("/hidden/{movie_id}", status_code=status.HTTP_200_OK)
def remove_hidden_movie(movie_id: int, db: Session = Depends(get_db)):
    entry = db.query(HiddenMovie).filter(HiddenMovie.movie_id == movie_id).first()
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hidden entry not found."
        )
    db.delete(entry)
    db.commit()
    return {"message": "Hidden entry successfully removed.", "movie_id": movie_id}
