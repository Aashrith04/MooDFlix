"""
Curated knowledge base service — PRIMARY recommendation source for MoodFlix OTT.

Loads editor-style collections by language + genre, enriches titles via TMDB
search into SQLite (posters, ratings, trailers), and exposes curated scores.
"""
import json
import logging
import os
from typing import Dict, List, Optional, Tuple, Set

from sqlalchemy.orm import Session

from backend.models.models import Movie
from backend.services.tmdb_service import tmdb_service, LANGUAGE_MAP, REVERSE_LANGUAGE_MAP

logger = logging.getLogger(__name__)

# Map intent / collection names → KB collection keys
COLLECTION_ALIASES = {
    "Comedy": "Comedy",
    "Action": "Action",
    "Thriller": "Thriller",
    "Romance": "Romance",
    "Family": "Family",
    "Drama": "Drama",
    "Sci-Fi": "Sci-Fi",
    "Science Fiction": "Sci-Fi",
    "Mystery": "Mystery",
    "Adventure": "Adventure",
    "Fantasy": "Fantasy",
    "Horror": "Horror",
    "Biography": "Biography",
    "Sports": "Sports",
    "War": "War",
    "Animation": "Animation",
    "Feel Good": "Feel Good",
    "Cult Classics": "Cult Classics",
    "Hidden Gems": "Hidden Gems",
    "Underrated": "Hidden Gems",
    "Oscar Winners": "Award Winners",
    "Award Winners": "Award Winners",
    "Crime": "Crime",
}


class CuratedService:
    def __init__(self):
        self._data: Optional[dict] = None
        # title_key -> curated score (0..1)
        self._score_index: Dict[str, float] = {}
        # title_key -> set of collection tags
        self._tag_index: Dict[str, Set[str]] = {}
        self._loaded = False

    def _kb_path(self) -> str:
        return os.path.join(
            os.path.dirname(os.path.dirname(__file__)),
            "datasets",
            "curated_collections.json",
        )

    def load(self) -> dict:
        if self._loaded and self._data is not None:
            return self._data
        path = self._kb_path()
        try:
            with open(path, "r", encoding="utf-8") as f:
                self._data = json.load(f)
        except Exception as e:
            logger.error(f"Failed to load curated KB at {path}: {e}")
            self._data = {"collections": {}, "cross_cutting": {}}
        self._rebuild_index()
        self._loaded = True
        logger.info(
            f"📚 Curated KB loaded: {len(self._score_index)} unique titles indexed"
        )
        return self._data

    def _title_key(self, title: str) -> str:
        return (title or "").strip().lower()

    def _rebuild_index(self):
        self._score_index.clear()
        self._tag_index.clear()
        data = self._data or {}
        collections = data.get("collections") or {}
        for lang, genres in collections.items():
            for genre, titles in (genres or {}).items():
                for entry in titles or []:
                    key = self._title_key(entry.get("title", ""))
                    if not key:
                        continue
                    score = float(entry.get("score", 0.9))
                    self._score_index[key] = max(self._score_index.get(key, 0), score)
                    tags = self._tag_index.setdefault(key, set())
                    tags.add(f"{lang}:{genre}")
                    tags.add(genre)
                    for sg in entry.get("subgenres") or []:
                        tags.add(f"sub:{sg}")

        for bucket, titles in (data.get("cross_cutting") or {}).items():
            for entry in titles or []:
                key = self._title_key(entry.get("title", ""))
                if not key:
                    continue
                score = float(entry.get("score", 0.9))
                self._score_index[key] = max(self._score_index.get(key, 0), score)
                tags = self._tag_index.setdefault(key, set())
                tags.add(bucket)
                tags.add(f"cross:{bucket}")

    def get_curated_score(self, title: str) -> float:
        """Return 0..1 curated score; 0 if not in knowledge base."""
        self.load()
        return float(self._score_index.get(self._title_key(title), 0.0))

    def is_curated(self, title: str) -> bool:
        return self.get_curated_score(title) > 0

    def get_collection_entries(
        self,
        language: str,
        collection_key: str,
    ) -> List[dict]:
        """Return curated title entries for language + collection."""
        self.load()
        key = COLLECTION_ALIASES.get(collection_key, collection_key)
        collections = (self._data or {}).get("collections") or {}
        cross = (self._data or {}).get("cross_cutting") or {}

        entries: List[dict] = []
        if language and language != "Any Language":
            lang_block = collections.get(language) or {}
            entries.extend(lang_block.get(key) or [])

        # Cross-cutting buckets (Award Winners, Hidden Gems, etc.)
        if key in cross:
            for e in cross.get(key) or []:
                # Prefer matching language when set
                if language and language != "Any Language":
                    elang = e.get("language")
                    if elang and elang != language and elang != "Any":
                        # Still include but lower priority handled by score later
                        entries.append(e)
                        continue
                entries.append(e)

        # If language is Any, pull from all languages for that genre
        if (not language or language == "Any Language") and key:
            for lang_name, genres in collections.items():
                for e in (genres.get(key) or []):
                    entries.append({**e, "language": lang_name})

        # Deduplicate by title
        seen = set()
        unique = []
        for e in entries:
            t = self._title_key(e.get("title", ""))
            if t and t not in seen:
                seen.add(t)
                unique.append(e)
        return unique

    def resolve_collection_keys(
        self,
        primary_intent: str,
        genres: List[str],
        subgenre: Optional[str] = None,
    ) -> List[str]:
        keys: List[str] = []
        for g in genres or []:
            mapped = COLLECTION_ALIASES.get(g)
            if mapped and mapped not in keys:
                keys.append(mapped)
        mapped_intent = COLLECTION_ALIASES.get(primary_intent)
        if mapped_intent and mapped_intent not in keys:
            keys.insert(0, mapped_intent)
        if primary_intent in ("Weekend Binge", "General") and not keys:
            keys = ["Action", "Comedy", "Thriller"]
        if subgenre and "epic" in (subgenre or "").lower() and "Action" not in keys:
            keys.insert(0, "Action")
        return keys or ["Comedy"]

    def enrich_and_load(
        self,
        db: Session,
        language: str,
        collection_keys: List[str],
        max_enrich: int = 40,
    ) -> Tuple[List[Movie], Dict[int, float], Dict[int, str]]:
        """
        Enrich curated titles via TMDB search and return Movie rows.
        Returns (movies, curated_score_by_movie_id, source_by_movie_id).
        """
        self.load()
        entries: List[dict] = []
        for ck in collection_keys:
            entries.extend(self.get_collection_entries(language, ck))

        # Prefer higher curated scores first for enrichment budget
        entries.sort(key=lambda e: float(e.get("score", 0.9)), reverse=True)
        entries = entries[:max_enrich]

        movies: List[Movie] = []
        score_by_id: Dict[int, float] = {}
        source_by_id: Dict[int, str] = {}
        lang_code = LANGUAGE_MAP.get(language, "") if language != "Any Language" else ""

        enriched = 0
        for entry in entries:
            title = entry.get("title")
            year = entry.get("year")
            curated_score = float(entry.get("score", 0.9))
            if not title:
                continue

            # Try local DB first
            movie = (
                db.query(Movie)
                .filter(Movie.title.ilike(title))
                .first()
            )
            if not movie and year:
                movie = (
                    db.query(Movie)
                    .filter(Movie.title.ilike(f"%{title}%"))
                    .filter(Movie.release_year == int(year))
                    .first()
                )

            if not movie and tmdb_service.is_configured():
                hits = tmdb_service.search_movies(title, language_code=lang_code, pages=1)
                # Prefer year match + language
                chosen = None
                for h in hits:
                    rel = (h.get("release_date") or "")[:4]
                    orig = h.get("original_language") or ""
                    if year and rel and abs(int(rel) - int(year)) <= 1:
                        if not lang_code or orig == lang_code:
                            chosen = h
                            break
                        if chosen is None:
                            chosen = h
                    elif chosen is None:
                        if not lang_code or orig == lang_code:
                            chosen = h
                if chosen is None and hits:
                    chosen = hits[0]
                if chosen:
                    movie, _ = tmdb_service._upsert_movie_item(
                        db, chosen, language_name=language if language != "Any Language" else (
                            REVERSE_LANGUAGE_MAP.get(chosen.get("original_language") or "en", "English")
                        )
                    )
                    enriched += 1

            if movie:
                # Flush to get id if new
                try:
                    db.flush()
                except Exception:
                    pass
                if movie.id:
                    movies.append(movie)
                    score_by_id[movie.id] = max(score_by_id.get(movie.id, 0), curated_score)
                    source_by_id[movie.id] = "Curated Knowledge Base"

        try:
            db.commit()
        except Exception as e:
            logger.warning(f"Curated enrich commit note: {e}")
            db.rollback()

        logger.info(
            f"📚 Curated enrich | lang={language} keys={collection_keys} "
            f"entries={len(entries)} movies={len(movies)} tmdb_upserts≈{enriched}"
        )
        return movies, score_by_id, source_by_id


curated_service = CuratedService()
