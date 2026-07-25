"""
TMDB integration: multi-source candidate generation, SQLite cache, and trailer resolution.
"""
import os
import json
import logging
import time
import urllib.request
import urllib.parse
import urllib.error
from typing import List, Dict, Optional, Tuple
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from backend.models.models import Movie

load_dotenv()

logger = logging.getLogger(__name__)

TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500"
TMDB_BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/w1280"
TMDB_API_BASE = "https://api.themoviedb.org/3"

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
    "Italian": "it",
}

REVERSE_LANGUAGE_MAP = {v: k for k, v in LANGUAGE_MAP.items()}

GENRE_ID_MAP = {
    28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy",
    80: "Crime", 99: "Documentary", 18: "Drama", 10751: "Family",
    14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music",
    9648: "Mystery", 10749: "Romance", 878: "Science Fiction",
    10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western",
}

GENRE_NAME_TO_ID = {v: k for k, v in GENRE_ID_MAP.items()}
# Aliases for intent genre names
GENRE_NAME_TO_ID["Sci-Fi"] = 878
GENRE_NAME_TO_ID["Science Fiction"] = 878
GENRE_NAME_TO_ID["Biography"] = 36


class TMDBService:
    def __init__(self):
        # Simple in-memory HTTP response cache: url -> (expires_at, data)
        self._http_cache: Dict[str, Tuple[float, dict]] = {}
        self._trailer_cache: Dict[int, Optional[str]] = {}
        self._cache_ttl_seconds = 3600  # 1 hour

    @property
    def api_key(self) -> str:
        load_dotenv()
        load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"))
        return os.getenv("TMDB_API_KEY", "").strip()

    def is_configured(self) -> bool:
        key = self.api_key
        configured = bool(key and key != "YOUR_TMDB_API_KEY_HERE")
        if not configured:
            logger.warning(
                "⚠️ TMDB_API_KEY is not configured in .env! Live TMDB fetches are disabled. "
                "Utilizing local SQLite database."
            )
        return configured

    def _get_json(self, url: str, timeout: int = 8, retries: int = 3) -> Optional[dict]:
        """Cached TMDB GET helper with light retries for flaky connections."""
        now = time.time()
        cached = self._http_cache.get(url)
        if cached and cached[0] > now:
            return cached[1]

        last_err = None
        for attempt in range(retries):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "MoodFlix-AI/2.1"})
                with urllib.request.urlopen(req, timeout=timeout) as response:
                    data = json.loads(response.read().decode())
                self._http_cache[url] = (now + self._cache_ttl_seconds, data)
                return data
            except Exception as e:
                last_err = e
                time.sleep(0.35 * (attempt + 1))
        logger.warning(f"TMDB request failed after {retries} tries: {last_err}")
        return None

    def _build_mood_tags(self, genre_names: List[str]) -> List[str]:
        mood_tags = ["Surprise Me", "Match My Mood"]
        if any(g in genre_names for g in ["Comedy", "Animation", "Family"]):
            mood_tags.extend(["Make Me Laugh", "Cheer Me Up", "Happy", "Feel Good"])
        if any(g in genre_names for g in ["Action", "Adventure", "Thriller"]):
            mood_tags.extend(["Excited", "Inspire Me"])
        if any(g in genre_names for g in ["Drama", "Romance"]):
            mood_tags.extend(["Match My Mood", "Sad", "Heartbroken"])
        if any(g in genre_names for g in ["Science Fiction", "Mystery"]):
            mood_tags.extend(["Surprise Me", "Confused"])
        if any(g in genre_names for g in ["Horror"]):
            mood_tags.extend(["Fear", "Anxious"])
        return list(dict.fromkeys(mood_tags))

    def _upsert_movie_item(
        self,
        db: Session,
        item: dict,
        language_name: str,
        trailer_url: Optional[str] = None,
    ) -> Tuple[Optional[Movie], str]:
        """Insert or update a TMDB result. Returns (movie, 'added'|'updated'|'skipped')."""
        tmdb_id = item.get("id")
        title = item.get("title") or item.get("name")
        overview = item.get("overview", "") or ""
        poster_path = item.get("poster_path")
        backdrop_path = item.get("backdrop_path")
        vote_avg = float(item.get("vote_average", 7.0) or 7.0)
        vote_count = int(item.get("vote_count", 0) or 0)
        rel_date = item.get("release_date") or item.get("first_air_date") or ""
        rel_year = int(rel_date.split("-")[0]) if rel_date and "-" in rel_date else 2022
        orig_lang = item.get("original_language", "en") or "en"
        popularity = float(item.get("popularity", 10.0) or 10.0)
        genre_ids = item.get("genre_ids", []) or []

        if not poster_path or not title:
            return None, "skipped"
        # Allow short overviews but skip empty titles/posters
        if not overview:
            overview = f"{title} — a popular title from TMDB."

        poster_url = f"{TMDB_IMAGE_BASE_URL}{poster_path}"
        backdrop_url = f"{TMDB_BACKDROP_BASE_URL}{backdrop_path}" if backdrop_path else poster_url
        detected_lang_name = REVERSE_LANGUAGE_MAP.get(
            orig_lang,
            language_name if language_name != "Any Language" else "English",
        )

        genre_names = [GENRE_ID_MAP[gid] for gid in genre_ids if gid in GENRE_ID_MAP]
        if not genre_names:
            genre_names = ["Drama", "Popular"]

        mood_tags = self._build_mood_tags(genre_names)

        if trailer_url is None:
            # Placeholder until real trailer is resolved lazily
            trailer_url = ""

        existing_movie = None
        if tmdb_id:
            existing_movie = db.query(Movie).filter(Movie.tmdb_id == tmdb_id).first()
        if not existing_movie:
            existing_movie = db.query(Movie).filter(Movie.title == title).first()

        if existing_movie:
            existing_movie.popularity = popularity
            existing_movie.imdb_rating = round(vote_avg, 1)
            existing_movie.vote_count = max(vote_count, getattr(existing_movie, "vote_count", 0) or 0)
            existing_movie.poster_url = poster_url
            existing_movie.backdrop_url = backdrop_url
            existing_movie.genres = json.dumps(genre_names)
            existing_movie.mood_tags = json.dumps(mood_tags)
            existing_movie.original_language = orig_lang
            existing_movie.language_name = detected_lang_name
            existing_movie.release_year = rel_year
            if overview:
                existing_movie.overview = overview
            if tmdb_id and not existing_movie.tmdb_id:
                existing_movie.tmdb_id = tmdb_id
            # Only overwrite trailer if we have a real YouTube key URL
            if trailer_url and "youtube.com/embed/" in trailer_url and "search_query" not in trailer_url:
                existing_movie.trailer_url = trailer_url
            elif not existing_movie.trailer_url or "search_query" in (existing_movie.trailer_url or ""):
                if trailer_url:
                    existing_movie.trailer_url = trailer_url
            return existing_movie, "updated"

        new_movie = Movie(
            tmdb_id=tmdb_id,
            title=title,
            overview=overview,
            genres=json.dumps(genre_names),
            keywords=json.dumps([orig_lang, "cinema", title.lower()]),
            mood_tags=json.dumps(mood_tags),
            poster_url=poster_url,
            backdrop_url=backdrop_url,
            trailer_url=trailer_url or "",
            imdb_rating=round(vote_avg, 1),
            vote_count=vote_count if vote_count > 0 else 100,
            release_year=rel_year,
            runtime=120,
            original_language=orig_lang,
            language_name=detected_lang_name,
            popularity=popularity,
            media_type="Movie",
            streaming_platforms=json.dumps(["Netflix", "Prime Video", "Disney+ Hotstar"]),
            cast=json.dumps([]),
            director="",
        )
        db.add(new_movie)
        return new_movie, "added"

    def select_best_trailer(self, videos: List[dict], orig_lang: str = "en") -> Optional[dict]:
        """
        Choose the best YouTube video according to priority:
        1. Official YouTube Trailer
        2. YouTube Trailer
        3. Official YouTube Teaser
        4. YouTube Teaser
        5. Clip
        6. Featurette
        Ties are broken by language match (original language or English) and resolution size.
        """
        if not videos:
            return None

        youtube = [
            v for v in videos
            if (v.get("site") or "").strip().lower() == "youtube" and v.get("key")
        ]
        if not youtube:
            return None

        def get_priority(v: dict) -> int:
            v_type = (v.get("type") or "").strip().lower()
            is_official = v.get("official") is True

            if v_type == "trailer":
                return 6 if is_official else 5
            elif v_type == "teaser":
                return 4 if is_official else 3
            elif v_type == "clip":
                return 2
            elif v_type == "featurette":
                return 1
            return 0

        candidates = [v for v in youtube if get_priority(v) > 0]
        if not candidates:
            return None

        target_lang = (orig_lang or "en").strip().lower()

        def sort_key(v: dict):
            prio = get_priority(v)
            v_lang = (v.get("iso_639_1") or "").strip().lower()
            lang_bonus = 2 if v_lang == target_lang else (1 if v_lang == "en" else 0)
            size = int(v.get("size") or 0)
            return (prio, lang_bonus, size)

        candidates.sort(key=sort_key, reverse=True)
        return candidates[0]

    def fetch_trailer_for_tmdb_id(self, tmdb_id: int, orig_lang: str = "en") -> Optional[str]:
        """Return embed URL for the best YouTube trailer/teaser/clip/featurette, or None."""
        if not self.is_configured() or not tmdb_id:
            return None

        api_key = self.api_key
        orig_code = (orig_lang or "en").strip().lower()

        # Try fetching videos with language filter including original language, english, and null
        url = f"{TMDB_API_BASE}/movie/{tmdb_id}/videos?api_key={api_key}&include_video_language={orig_code},en,null"
        data = self._get_json(url)
        results = data.get("results", []) if data else []

        best = self.select_best_trailer(results, orig_lang=orig_code)

        # Fallback: if no priority video found, fetch default videos endpoint
        if not best:
            fallback_url = f"{TMDB_API_BASE}/movie/{tmdb_id}/videos?api_key={api_key}"
            fallback_data = self._get_json(fallback_url)
            if fallback_data:
                fallback_results = fallback_data.get("results", [])
                best = self.select_best_trailer(fallback_results, orig_lang=orig_code)

        if not best:
            return None

        key = best["key"]
        return f"https://www.youtube.com/embed/{key}"

    def resolve_and_cache_trailer(self, db: Session, movie: Movie) -> str:
        """
        Ensure movie has a real YouTube embed trailer URL.
        Caches results in SQLite DB and runtime in-memory cache.
        If no trailer exists, returns "" (never a YouTube search query URL).
        """
        if movie.tmdb_id and movie.tmdb_id in self._trailer_cache:
            cached_val = self._trailer_cache[movie.tmdb_id]
            if cached_val is not None:
                return cached_val

        current = (movie.trailer_url or "").strip()
        # Already a valid embed or watch URL with a video key
        if current and ("youtube.com/embed/" in current or "watch?v=" in current) and "search_query" not in current and "/results?" not in current:
            if movie.tmdb_id:
                self._trailer_cache[movie.tmdb_id] = current
            return current

        trailer = None
        orig_lang = getattr(movie, "original_language", "en") or "en"
        if movie.tmdb_id:
            trailer = self.fetch_trailer_for_tmdb_id(movie.tmdb_id, orig_lang=orig_lang)

        resolved_url = trailer or ""
        movie.trailer_url = resolved_url
        if movie.tmdb_id:
            self._trailer_cache[movie.tmdb_id] = resolved_url

        try:
            db.commit()
        except Exception:
            db.rollback()

        return resolved_url

    def search_movies(self, query: str, language_code: str = "", pages: int = 2) -> List[dict]:
        """TMDB text search for 'movies like X' flows."""
        if not self.is_configured() or not query:
            return []

        api_key = self.api_key
        results = []
        for page in range(1, pages + 1):
            params = {
                "api_key": api_key,
                "query": query,
                "page": str(page),
                "include_adult": "false",
            }
            if language_code:
                params["with_original_language"] = language_code  # ignored by search; use later filter
            qs = urllib.parse.urlencode(params)
            url = f"{TMDB_API_BASE}/search/movie?{qs}"
            data = self._get_json(url)
            if not data:
                break
            results.extend(data.get("results", []))
        return results

    def find_similar_tmdb_ids(self, tmdb_id: int, pages: int = 2) -> List[dict]:
        if not self.is_configured() or not tmdb_id:
            return []
        api_key = self.api_key
        results = []
        for page in range(1, pages + 1):
            url = f"{TMDB_API_BASE}/movie/{tmdb_id}/similar?api_key={api_key}&page={page}"
            data = self._get_json(url)
            if not data:
                break
            results.extend(data.get("results", []))
        return results

    def _fetch_endpoint_pages(
        self,
        path: str,
        extra_params: Optional[dict] = None,
        pages: int = 3,
    ) -> List[dict]:
        if not self.is_configured():
            return []
        api_key = self.api_key
        results = []
        for page in range(1, pages + 1):
            params = {"api_key": api_key, "page": str(page)}
            if extra_params:
                params.update({k: str(v) for k, v in extra_params.items() if v is not None and v != ""})
            qs = urllib.parse.urlencode(params)
            url = f"{TMDB_API_BASE}{path}?{qs}"
            data = self._get_json(url)
            if not data:
                break
            batch = data.get("results", [])
            if not batch:
                break
            results.extend(batch)
        return results

    def fetch_diverse_candidates(
        self,
        db: Session,
        language_name: str = "Any Language",
        genre_names: Optional[List[str]] = None,
        target_count: int = 200,
        similar_to_title: Optional[str] = None,
        prefer_comedy: bool = False,
    ) -> List[Movie]:
        """
        Build a quality-focused candidate pool using intelligent TMDB Discover:
        genre + original_language + vote_average / vote_count / popularity sorts.
        Also merges trending / top-rated / upcoming for freshness.
        """
        lang_code = LANGUAGE_MAP.get(language_name, "") if language_name and language_name != "Any Language" else ""
        genre_names = genre_names or []
        genre_ids = []
        for g in genre_names:
            gid = GENRE_NAME_TO_ID.get(g) or GENRE_NAME_TO_ID.get(g.title())
            if gid and gid not in genre_ids:
                genre_ids.append(gid)

        if prefer_comedy and 35 not in genre_ids:
            genre_ids.insert(0, 35)

        query = db.query(Movie)
        if lang_code:
            query = query.filter(
                (Movie.language_name == language_name) | (Movie.original_language == lang_code)
            )
        existing_count = query.count()

        if not self.is_configured():
            logger.info("TMDB not configured — using local SQLite candidates only.")
            return query.all()

        # Genre-targeted requests always refresh discover more aggressively
        genre_targeted = bool(genre_ids) or prefer_comedy or bool(similar_to_title)
        if existing_count >= target_count and not genre_targeted:
            pages_per_source = 1
        elif genre_targeted:
            pages_per_source = 4 if existing_count < 80 else 3
        elif existing_count < 50:
            pages_per_source = 5
        else:
            pages_per_source = 3

        logger.info(
            f"🚀 TMDB quality discover | lang={language_name or 'any'} | "
            f"genres={genre_names} | target≈{target_count} | pages/source={pages_per_source}"
        )

        all_items: List[dict] = []
        seen_tmdb: set = set()

        def merge_items(items: List[dict]):
            for it in items:
                tid = it.get("id")
                if tid and tid not in seen_tmdb:
                    seen_tmdb.add(tid)
                    all_items.append(it)

        lang_params = {}
        if lang_code:
            lang_params["with_original_language"] = lang_code

        # 1) Similar-to flow
        if similar_to_title:
            search_hits = self.search_movies(similar_to_title, language_code=lang_code, pages=1)
            if search_hits:
                seed = search_hits[0]
                merge_items([seed])
                similar = self.find_similar_tmdb_ids(seed.get("id"), pages=3)
                merge_items(similar)
                rec = self._fetch_endpoint_pages(
                    f"/movie/{seed.get('id')}/recommendations", pages=2
                )
                merge_items(rec)

        with_genres = ",".join(str(g) for g in genre_ids[:2]) if genre_ids else ""

        # 2) PRIMARY: intelligent discover — rating & vote count first (not popularity alone)
        discover_sorts = [
            ("vote_average.desc", "100"),
            ("vote_count.desc", "50"),
            ("popularity.desc", "30"),
            ("primary_release_date.desc", "20"),
        ]
        for sort_by, min_votes in discover_sorts:
            params = {
                **lang_params,
                "sort_by": sort_by,
                "vote_count.gte": min_votes,
                "include_adult": "false",
            }
            if with_genres:
                params["with_genres"] = with_genres
            # Higher bar for top-rated sort
            if sort_by == "vote_average.desc":
                params["vote_count.gte"] = "150" if not lang_code else "40"
            merge_items(
                self._fetch_endpoint_pages(
                    "/discover/movie",
                    extra_params=params,
                    pages=pages_per_source,
                )
            )

        # 3) Comedy / primary genre language-specific deep dive
        primary_genre_id = genre_ids[0] if genre_ids else (35 if prefer_comedy else None)
        if primary_genre_id:
            for sort_by, min_votes in [
                ("vote_average.desc", "30"),
                ("vote_count.desc", "20"),
                ("popularity.desc", "10"),
            ]:
                params = {
                    **lang_params,
                    "with_genres": str(primary_genre_id),
                    "sort_by": sort_by,
                    "vote_count.gte": min_votes,
                }
                merge_items(
                    self._fetch_endpoint_pages("/discover/movie", extra_params=params, pages=5)
                )

        # 4) Freshness / catalog mix (lighter)
        merge_items(self._fetch_endpoint_pages("/trending/movie/week", pages=max(1, pages_per_source - 1)))
        merge_items(self._fetch_endpoint_pages("/movie/top_rated", pages=2))
        merge_items(self._fetch_endpoint_pages("/movie/popular", pages=2))
        merge_items(self._fetch_endpoint_pages("/movie/now_playing", pages=1))
        merge_items(self._fetch_endpoint_pages("/movie/upcoming", pages=1))

        # Prefer original-language items when language is set
        if lang_code:
            lang_filtered = [i for i in all_items if (i.get("original_language") or "") == lang_code]
            others = [i for i in all_items if (i.get("original_language") or "") != lang_code]
            if len(lang_filtered) >= 25:
                # Keep originals first; retain a smaller dubbed pool for the Dubbed section
                all_items = lang_filtered + others[:80]
            else:
                all_items = lang_filtered + others

        all_items = all_items[: max(target_count, 320)]

        added, updated = 0, 0
        for item in all_items:
            _, status = self._upsert_movie_item(db, item, language_name=language_name or "Any Language")
            if status == "added":
                added += 1
            elif status == "updated":
                updated += 1

        try:
            db.commit()
        except Exception as e:
            logger.warning(f"Commit after TMDB sync failed: {e}")
            db.rollback()

        logger.info(f"✅ TMDB sync: {added} added, {updated} updated, pool raw={len(all_items)}")

        final_q = db.query(Movie)
        if lang_code:
            lang_movies = final_q.filter(Movie.original_language == lang_code).all()
            if len(lang_movies) >= 20:
                return lang_movies
            # Include language_name matches as secondary
            return final_q.filter(
                (Movie.original_language == lang_code) | (Movie.language_name.ilike(language_name))
            ).all()
        return final_q.order_by(Movie.imdb_rating.desc()).limit(max(target_count, 300)).all()

    def fetch_and_cache_movies_for_language(
        self, db: Session, language_name: str, target_count: int = 300
    ) -> List[Movie]:
        """Backward-compatible entry used by older callers."""
        return self.fetch_diverse_candidates(
            db=db,
            language_name=language_name,
            genre_names=[],
            target_count=target_count,
        )


tmdb_service = TMDBService()
