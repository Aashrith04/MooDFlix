import os
import json
import logging
from dotenv import load_dotenv
from sqlalchemy import text
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session


#.\.venv\Scripts\activate --> activate the virtual environment in the terminal  --> run this command in the terminal to activate the virtual environment
#uvicorn backend.main:app --reload --reload-dir backend --port 8000  -- backend terminal running 

# Load environment variables from .env
load_dotenv()
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env"))

from backend.database.database import engine, Base, SessionLocal
from backend.models.models import (
    Movie, Favorite, WatchedMovie, HiddenMovie, MoodHistory, RecommendationHistory
)
from backend.routes import mood, movies, favorites, history, interactions
from backend.services.tmdb_service import tmdb_service
from backend.services.emotion_service import emotion_service
from backend.services.intent_service import intent_service
from backend.services.recommendation_service import recommendation_engine
from backend.services.curated_service import curated_service

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("moodflix")

# Migration helper for SQLite table evolution
def ensure_schema_migrations():
    try:
        with engine.connect() as conn:
            table_info = conn.execute(text("PRAGMA table_info(movies);")).fetchall()
            if table_info:
                column_names = [row[1] for row in table_info]
                if "tmdb_id" not in column_names:
                    logger.info("Migrating SQLite schema: Adding tmdb_id column to movies table...")
                    conn.execute(text("ALTER TABLE movies ADD COLUMN tmdb_id INTEGER;"))
                    conn.commit()
                if "backdrop_url" not in column_names:
                    logger.info("Migrating SQLite schema: Adding backdrop_url column to movies table...")
                    conn.execute(text("ALTER TABLE movies ADD COLUMN backdrop_url TEXT;"))
                    conn.commit()
                if "vote_count" not in column_names:
                    logger.info("Migrating SQLite schema: Adding vote_count column to movies table...")
                    conn.execute(text("ALTER TABLE movies ADD COLUMN vote_count INTEGER DEFAULT 100;"))
                    conn.commit()

            # Ensure recommendation_history exists (also created via Base.metadata)
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS recommendation_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    movie_id INTEGER NOT NULL,
                    session_id VARCHAR NOT NULL DEFAULT 'default',
                    recommended_at DATETIME
                );
            """))
            conn.execute(text(
                "CREATE INDEX IF NOT EXISTS ix_recommendation_history_movie_id "
                "ON recommendation_history (movie_id);"
            ))
            conn.execute(text(
                "CREATE INDEX IF NOT EXISTS ix_recommendation_history_session_id "
                "ON recommendation_history (session_id);"
            ))
            conn.execute(text(
                "CREATE INDEX IF NOT EXISTS ix_recommendation_history_recommended_at "
                "ON recommendation_history (recommended_at);"
            ))
            conn.commit()
    except Exception as e:
        logger.warning(f"Schema migration note: {e}")

# Initialize schema
Base.metadata.create_all(bind=engine)
ensure_schema_migrations()

app = FastAPI(
    title="MoodFlix AI Engine API",
    description="AI-powered multilingual movie recommendation platform with NLP vector search & TMDB integration",
    version="2.3.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def seed_database():
    db: Session = SessionLocal()
    try:
        count = db.query(Movie).count()
        if count == 0:
            logger.info("Database is empty. Loading seed movie dataset...")
            json_path = os.path.join(os.path.dirname(__file__), "datasets", "movies_seed.json")
            if os.path.exists(json_path):
                with open(json_path, "r", encoding="utf-8") as f:
                    movie_data = json.load(f)

                for item in movie_data:
                    movie = Movie(
                        id=item["id"],
                        tmdb_id=item.get("tmdb_id", item["id"]),
                        title=item["title"],
                        overview=item["overview"],
                        genres=json.dumps(item["genres"]),
                        keywords=json.dumps(item["keywords"]),
                        mood_tags=json.dumps(item["mood_tags"]),
                        poster_url=item["poster_url"],
                        backdrop_url=item.get("backdrop_url", item["poster_url"]),
                        trailer_url=item["trailer_url"],
                        imdb_rating=item["imdb_rating"],
                        release_year=item["release_year"],
                        runtime=item["runtime"],
                        original_language=item.get("original_language", "en"),
                        language_name=item.get("language_name", "English"),
                        popularity=item.get("popularity", 10.0),
                        media_type=item.get("media_type", "Movie"),
                        streaming_platforms=json.dumps(item.get("streaming_platforms", ["Netflix"])),
                        cast=json.dumps(item.get("cast", [])),
                        director=item.get("director", "")
                    )
                    db.add(movie)
                db.commit()
                logger.info(f"Successfully seeded database with {len(movie_data)} multilingual movies!")
            else:
                logger.warning(f"Seed file not found at {json_path}")
    except Exception as e:
        logger.error(f"Error seeding database: {e}")
    finally:
        db.close()

@app.on_event("startup")
def startup_event():
    ensure_schema_migrations()
    seed_database()
    # Pre-warm NLP + curated KB on boot
    try:
        emotion_service._initialize()
        intent_service._initialize()
        recommendation_engine._initialize()
        curated_service.load()
    except Exception as e:
        logger.warning(f"NLP service startup warming note: {e}")

    # Check TMDB status at startup
    if tmdb_service.is_configured():
        logger.info("🔑 TMDB API Key detected & active! Live movie fetches enabled.")
    else:
        logger.warning("⚠️ TMDB_API_KEY is not configured in .env! Operating with local SQLite database.")

# Register API Routers
app.include_router(mood.router, prefix="/api")
app.include_router(movies.router, prefix="/api")
app.include_router(favorites.router, prefix="/api")
app.include_router(history.router, prefix="/api")
app.include_router(interactions.router, prefix="/api")

@app.get("/")
def root():
    return {
        "status": "online",
        "app": "MoodFlix AI",
        "version": "2.3.0",
        "tmdb_configured": tmdb_service.is_configured(),
        "docs": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)
