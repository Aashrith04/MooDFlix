from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.database.database import get_db
from backend.models.models import Favorite, Movie
from backend.schemas.schemas import FavoriteCreate, FavoriteResponse
from backend.routes.movies import format_movie_obj

router = APIRouter(prefix="/favorites", tags=["Favorites"])

@router.get("", response_model=List[FavoriteResponse])
def get_favorites(db: Session = Depends(get_db)):
    favs = db.query(Favorite).all()
    results = []
    for f in favs:
        movie = db.query(Movie).filter(Movie.id == f.movie_id).first()
        movie_dict = format_movie_obj(movie) if movie else None
        results.append({
            "id": f.id,
            "movie_id": f.movie_id,
            "movie": movie_dict,
            "created_at": f.created_at
        })
    return results

@router.post("", response_model=FavoriteResponse, status_code=status.HTTP_201_CREATED)
def add_favorite(payload: FavoriteCreate, db: Session = Depends(get_db)):
    movie = db.query(Movie).filter(Movie.id == payload.movie_id).first()
    if not movie:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Movie with ID {payload.movie_id} does not exist."
        )

    existing = db.query(Favorite).filter(Favorite.movie_id == payload.movie_id).first()
    if existing:
        return {
            "id": existing.id,
            "movie_id": existing.movie_id,
            "movie": format_movie_obj(movie),
            "created_at": existing.created_at
        }

    new_fav = Favorite(movie_id=payload.movie_id)
    db.add(new_fav)
    db.commit()
    db.refresh(new_fav)

    return {
        "id": new_fav.id,
        "movie_id": new_fav.movie_id,
        "movie": format_movie_obj(movie),
        "created_at": new_fav.created_at
    }

@router.delete("/{movie_id}", status_code=status.HTTP_200_OK)
def remove_favorite(movie_id: int, db: Session = Depends(get_db)):
    fav = db.query(Favorite).filter(Favorite.movie_id == movie_id).first()
    if not fav:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Favorite entry not found."
        )
    db.delete(fav)
    db.commit()
    return {"message": "Favorite successfully removed.", "movie_id": movie_id}
