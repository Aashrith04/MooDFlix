import os
import json
import logging
import urllib.request
import urllib.parse
from typing import List, Dict, Optional
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from backend.models.models import Movie

# Load environment variables
load_dotenv()

logger = logging.getLogger(__name__)

TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500"
TMDB_BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/w1280"

# ISO-639-1 language code mapping
LANGUAGE_MAP = {
    "English": "en",
    "Hindi": "hi",
    "Telugu": "te",
    "Tamil": "ta",
    "Malayalam": "ml",
    "Kannada": "kn",
    "Marathi": "mr",
    "Bengali": "bn",
    "Punjabi": "pa",
    "Korean": "ko",
    "Japanese": "ja",
    "Spanish": "es",
    "French": "fr",
    "German": "de",
    "Italian": "it"
}

REVERSE_LANGUAGE_MAP = {v: k for k, v in LANGUAGE_MAP.items()}

GENRE_ID_MAP = {
    28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy",
    80: "Crime", 99: "Documentary", 18: "Drama", 10751: "Family",
    14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music",
    9648: "Mystery", 10749: "Romance", 878: "Science Fiction",
    10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western"
}

class TMDBService:
    @property
    def api_key(self) -> str:
        load_dotenv()
        load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"))
        return os.getenv("TMDB_API_KEY", "").strip()

    def is_configured(self) -> bool:
        key = self.api_key
        configured = bool(key and key != "YOUR_TMDB_API_KEY_HERE")
        if not configured:
            logger.warning("⚠️ TMDB_API_KEY is not configured in .env! Live TMDB fetches are disabled. Utilizing local SQLite database.")
        return configured


    def fetch_and_cache_movies_for_language(self, db: Session, language_name: str, target_count: int = 300) -> List[Movie]:
        """
        Fetch and cache movies from TMDB API for a specific language into SQLite DB.
        Prevents duplicate entries by checking tmdb_id and title.
        """
        lang_code = LANGUAGE_MAP.get(language_name, "en") if language_name != "Any Language" else ""
        
        # Check existing cached movies in SQLite DB
        query = db.query(Movie)
        if lang_code:
            query = query.filter((Movie.language_name == language_name) | (Movie.original_language == lang_code))
        
        existing_count = query.count()
        logger.info(f"SQLite Cache Check for '{language_name}': {existing_count} movies found in local DB.")

        if existing_count >= target_count or not self.is_configured():
            return query.all()

        # Calculate pages needed (20 movies per TMDB page)
        needed = target_count - existing_count
        pages_to_fetch = min(25, max(5, (needed // 20) + 2))

        logger.info(f"🚀 TMDB Fetch Triggered: Requesting {pages_to_fetch} pages of metadata for '{language_name}' (ISO: '{lang_code}')...")
        
        added_count = 0
        updated_count = 0
        api_key = os.getenv("TMDB_API_KEY", "").strip()

        for page in range(1, pages_to_fetch + 1):
            try:
                url = f"https://api.themoviedb.org/3/discover/movie?api_key={api_key}&sort_by=popularity.desc&page={page}"
                if lang_code:
                    url += f"&with_original_language={lang_code}"

                req = urllib.request.Request(url, headers={"User-Agent": "MoodFlix-AI/2.0"})
                with urllib.request.urlopen(req, timeout=5) as response:
                    data = json.loads(response.read().decode())
                    results = data.get("results", [])

                for item in results:
                    tmdb_id = item.get("id")
                    title = item.get("title")
                    overview = item.get("overview", "")
                    poster_path = item.get("poster_path")
                    backdrop_path = item.get("backdrop_path")
                    vote_avg = float(item.get("vote_average", 7.0))
                    rel_date = item.get("release_date", "2022-01-01")
                    rel_year = int(rel_date.split("-")[0]) if rel_date and "-" in rel_date else 2022
                    orig_lang = item.get("original_language", "en")
                    popularity = float(item.get("popularity", 10.0))
                    genre_ids = item.get("genre_ids", [])

                    if not poster_path or not title or not overview:
                        continue

                    poster_url = f"{TMDB_IMAGE_BASE_URL}{poster_path}"
                    backdrop_url = f"{TMDB_BACKDROP_BASE_URL}{backdrop_path}" if backdrop_path else poster_url
                    detected_lang_name = REVERSE_LANGUAGE_MAP.get(orig_lang, language_name if language_name != "Any Language" else "English")

                    # Map TMDB genres
                    genre_names = [GENRE_ID_MAP[gid] for gid in genre_ids if gid in GENRE_ID_MAP]
                    if not genre_names:
                        genre_names = ["Drama", "Popular"]

                    # Map mood tags based on genres
                    mood_tags = ["Surprise Me", "Match My Mood"]
                    if any(g in genre_names for g in ["Comedy", "Animation", "Family"]):
                        mood_tags.extend(["Make Me Laugh", "Cheer Me Up"])
                    if any(g in genre_names for g in ["Action", "Adventure", "Thriller"]):
                        mood_tags.extend(["Excited", "Inspire Me"])
                    if any(g in genre_names for g in ["Drama", "Romance"]):
                        mood_tags.extend(["Match My Mood", "Sad", "Heartbroken"])

                    # Check DB for duplicate prevention using tmdb_id or title
                    existing_movie = None
                    if tmdb_id:
                        existing_movie = db.query(Movie).filter(Movie.tmdb_id == tmdb_id).first()
                    if not existing_movie:
                        existing_movie = db.query(Movie).filter(Movie.title == title).first()

                    if existing_movie:
                        # Update existing record metadata
                        existing_movie.popularity = popularity
                        existing_movie.imdb_rating = round(vote_avg, 1)
                        existing_movie.poster_url = poster_url
                        existing_movie.backdrop_url = backdrop_url
                        updated_count += 1
                    else:
                        # Create new record
                        new_movie = Movie(
                            tmdb_id=tmdb_id,
                            title=title,
                            overview=overview,
                            genres=json.dumps(genre_names),
                            keywords=json.dumps([orig_lang, "cinema", title.lower()]),
                            mood_tags=json.dumps(mood_tags),
                            poster_url=poster_url,
                            backdrop_url=backdrop_url,
                            trailer_url=f"https://www.youtube.com/embed?search_query={urllib.parse.quote(title + ' official trailer')}",
                            imdb_rating=round(vote_avg, 1),
                            release_year=rel_year,
                            runtime=120,
                            original_language=orig_lang,
                            language_name=detected_lang_name,
                            popularity=popularity,
                            media_type="Movie",
                            streaming_platforms=json.dumps(["Netflix", "Prime Video", "Disney+ Hotstar"]),
                            cast=json.dumps(["TMDB Lead", "Supporting Cast"]),
                            director="TMDB Director"
                        )
                        db.add(new_movie)
                        added_count += 1

                db.commit()

            except Exception as e:
                logger.warning(f"Error fetching page {page} from TMDB for {language_name}: {e}")
                break

        logger.info(f"✅ TMDB Sync Complete for '{language_name}': {added_count} newly inserted, {updated_count} updated in SQLite DB.")
        return query.all()

tmdb_service = TMDBService()
