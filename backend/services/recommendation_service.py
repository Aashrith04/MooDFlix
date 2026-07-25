"""
MoodFlix Intelligent OTT Recommendation Platform.

Pipeline:
  Intent → Genre → Subgenre → Mood → Language → Context → Entity
  → Hybrid Sources (Curated PRIMARY + TMDB + Trending + Top Rated + …)
  → Quality Ranking → Personalization → Diversity → Explainable AI

Embeddings understand user intent ONLY — they never rank movies.

OTT Score:
  30% Curated | 20% TMDB Rating | 15% Vote Count | 10% Intent
  10% Genre | 5% Original Language | 5% Freshness | 5% Popularity
"""
import json
import logging
import math
import random
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Set, Tuple

from sqlalchemy.orm import Session

from backend.models.models import (
    Movie, Favorite, WatchedMovie, HiddenMovie, MoodHistory, RecommendationHistory
)
from backend.services.emotion_service import emotion_service
from backend.services.intent_service import intent_service
from backend.services.tmdb_service import tmdb_service, LANGUAGE_MAP
from backend.services.curated_service import curated_service

logger = logging.getLogger(__name__)

MODE_GENRE_HINTS = {
    "Make Me Laugh": ["Comedy"],
    "Cheer Me Up": ["Comedy", "Family", "Animation", "Romance"],
    "Inspire Me": ["Drama", "History"],
    "Surprise Me": ["Mystery", "Science Fiction", "Thriller"],
}

# Intents that require HARD genre filtering (genre-first, not semantic)
STRICT_GENRE_INTENTS = {
    "Comedy", "Thriller", "Romance", "Action", "Horror", "Crime",
    "War", "Family", "Fantasy", "Adventure", "Mystery", "Sci-Fi",
    "Sports", "Drama",
}

# Minimum quality bars (relaxed only if pool is too small)
MIN_RATING_HARD = 5.5
MIN_RATING_PREFERRED = 6.5
MIN_VOTES_PREFERRED = 30

RECENT_HISTORY_HOURS = 48
RANK_POOL_SIZE = 30
ORIGINAL_MAIN_COUNT = 10
DUBBED_COUNT = 5


class RecommendationEngine:
    def __init__(self):
        self._initialized = False

    def _initialize(self):
        """Warm intent/emotion models only — no movie embedding index."""
        if self._initialized:
            return
        try:
            intent_service._initialize()
            emotion_service._initialize()
        except Exception as e:
            logger.warning(f"NLP warm-up note: {e}")
        self._initialized = True

    def _parse_json_list(self, value, fallback=None) -> list:
        if fallback is None:
            fallback = []
        if not value:
            return list(fallback)
        if isinstance(value, list):
            return value
        try:
            if isinstance(value, str) and value.startswith("["):
                return json.loads(value)
            if isinstance(value, str):
                return [x.strip() for x in value.split(",") if x.strip()]
        except Exception:
            pass
        return list(fallback)

    def _resolve_language(self, selected_language: str, language_hint: Optional[str]) -> str:
        if selected_language and selected_language != "Any Language":
            return selected_language
        if language_hint:
            return language_hint
        return "Any Language"

    def _get_recently_recommended_ids(self, db: Session, session_id: str) -> Set[int]:
        cutoff = datetime.utcnow() - timedelta(hours=RECENT_HISTORY_HOURS)
        rows = (
            db.query(RecommendationHistory.movie_id)
            .filter(RecommendationHistory.recommended_at >= cutoff)
            .all()
        )
        ids = {r[0] for r in rows}
        recent_mood = (
            db.query(MoodHistory)
            .order_by(MoodHistory.created_at.desc())
            .limit(5)
            .all()
        )
        for entry in recent_mood:
            try:
                ids.update(json.loads(entry.recommended_movie_ids or "[]"))
            except Exception:
                pass
        logger.info(f"🕘 Recently recommended exclusion: {len(ids)} (session={session_id})")
        return ids

    def _deduplicate_movies(self, movies: List[Movie]) -> List[Movie]:
        seen_tmdb: Set[int] = set()
        seen_titles: Set[str] = set()
        unique: List[Movie] = []
        for m in movies:
            title_key = (m.title or "").strip().lower()
            if m.tmdb_id and m.tmdb_id in seen_tmdb:
                continue
            if title_key and title_key in seen_titles:
                continue
            if m.tmdb_id:
                seen_tmdb.add(m.tmdb_id)
            if title_key:
                seen_titles.add(title_key)
            unique.append(m)
        return unique

    def _genre_match_score(self, movie: Movie, target_genres: List[str]) -> float:
        if not target_genres:
            return 0.5  # neutral when no genre intent
        movie_genres = [g.lower() for g in self._parse_json_list(movie.genres)]
        if not movie_genres:
            return 0.0
        hits = 0
        for tg in target_genres:
            tg_l = tg.lower()
            for mg in movie_genres:
                if tg_l == mg or tg_l in mg or mg in tg_l:
                    hits += 1
                    break
                if tg_l in ("sci-fi", "science fiction") and "science fiction" in mg:
                    hits += 1
                    break
                if tg_l == "sports" and ("drama" in mg or "documentary" in mg):
                    hits += 1
                    break
        return hits / max(len(target_genres), 1)

    def _has_primary_genre(self, movie: Movie, primary_genre: Optional[str]) -> bool:
        if not primary_genre:
            return True
        genres = [g.lower() for g in self._parse_json_list(movie.genres)]
        pg = primary_genre.lower()
        if pg in ("sci-fi", "science fiction"):
            return any("science fiction" in g or "sci" in g for g in genres)
        return any(pg == g or pg in g or g in pg for g in genres)

    def _intent_match_score(
        self,
        movie: Movie,
        primary_intent: str,
        detected_genres: List[str],
        recommendation_mode: str,
    ) -> float:
        genres_l = [g.lower() for g in self._parse_json_list(movie.genres)]
        rating = float(movie.imdb_rating or 0)
        popularity = float(movie.popularity or 0)
        votes = int(getattr(movie, "vote_count", 0) or 0)

        if primary_intent == "Comedy" or recommendation_mode == "Make Me Laugh":
            return 1.0 if "comedy" in genres_l else 0.05

        if primary_intent == "Feel Good":
            feel_good = {"comedy", "family", "romance", "animation"}
            return 1.0 if any(g in feel_good for g in genres_l) else 0.2

        if primary_intent == "Underrated":
            if rating >= 7.0 and popularity < 45 and votes >= 40:
                return 1.0
            if rating >= 6.8 and popularity < 80:
                return 0.75
            return 0.15

        if primary_intent == "Oscar Winners":
            if rating >= 7.5 and votes >= 200:
                return 1.0
            if rating >= 7.2:
                return 0.7
            return 0.2

        if primary_intent == "Weekend Binge":
            # Popular high-quality entertainment
            if rating >= 6.8 and popularity >= 20:
                return 0.95
            return self._genre_match_score(movie, detected_genres)

        if primary_intent == "Cult Classics":
            if rating >= 7.0 and 15 <= popularity <= 90:
                return 0.95
            return self._genre_match_score(movie, detected_genres)

        if primary_intent == "Recent Releases":
            year = movie.release_year or 0
            return 1.0 if year >= 2022 else (0.6 if year >= 2018 else 0.1)

        if primary_intent == "Similar Movie":
            return self._genre_match_score(movie, detected_genres)

        # Generic: genre overlap is the intent match
        return self._genre_match_score(movie, detected_genres)

    def _quality_score(
        self,
        movie: Movie,
        primary_intent: str,
        detected_genres: List[str],
        recommendation_mode: str,
        lang_code: str,
        resolved_language: str,
        favorite_genre_weights: Dict[str, float],
        curated_score: float = 0.0,
        source_label: str = "TMDB Discover",
    ) -> Tuple[float, Dict]:
        """
        OTT Score — curated knowledge base is the strongest signal.
        30% Curated | 20% Rating | 15% Votes | 10% Intent | 10% Genre
        5% Language | 5% Freshness | 5% Popularity
        """
        rating = float(movie.imdb_rating or 5.0)
        votes = int(getattr(movie, "vote_count", 0) or 0)
        popularity = float(movie.popularity or 1.0)
        year = int(movie.release_year or 2000)

        # Prefer explicit curated map, else KB lookup by title
        curated_n = curated_score if curated_score > 0 else curated_service.get_curated_score(movie.title or "")
        if curated_n > 0 and source_label == "TMDB Discover":
            source_label = "Curated Knowledge Base"

        rating_n = min(1.0, max(0.0, rating / 10.0))
        vote_n = min(1.0, math.log10(votes + 1) / 4.0)
        intent_n = self._intent_match_score(movie, primary_intent, detected_genres, recommendation_mode)
        genre_n = self._genre_match_score(movie, detected_genres) if detected_genres else 0.5

        if resolved_language == "Any Language" or not lang_code:
            lang_n = 0.7
        elif (movie.original_language or "").lower() == lang_code.lower():
            lang_n = 1.0
        else:
            lang_n = 0.05

        pop_n = min(1.0, popularity / 100.0)
        if year >= 2023:
            fresh_n = 1.0
        elif year >= 2020:
            fresh_n = 0.8
        elif year >= 2015:
            fresh_n = 0.55
        elif year >= 2005:
            fresh_n = 0.35
        else:
            fresh_n = 0.2

        score = (
            0.30 * curated_n
            + 0.20 * rating_n
            + 0.15 * vote_n
            + 0.10 * intent_n
            + 0.10 * genre_n
            + 0.05 * lang_n
            + 0.05 * fresh_n
            + 0.05 * pop_n
        )

        # Personalization (favorites / mood affinity) — light touch
        personal = 0.0
        for g in self._parse_json_list(movie.genres):
            personal += 0.02 * favorite_genre_weights.get(g.lower(), 0.0)
        score = min(1.0, score + min(personal, 0.06))

        if rating < MIN_RATING_HARD and curated_n < 0.85:
            score *= 0.35
        elif rating < MIN_RATING_PREFERRED and votes < MIN_VOTES_PREFERRED and curated_n < 0.9:
            score *= 0.7

        breakdown = {
            "curated": curated_n,
            "rating": rating_n,
            "votes": vote_n,
            "intent": intent_n,
            "genre": genre_n,
            "language": lang_n,
            "popularity": pop_n,
            "freshness": fresh_n,
            "source": source_label,
            "confidence": round(min(0.99, max(0.70, 0.70 + score * 0.29)), 2),
        }
        return score, breakdown

    def _apply_quality_floor(self, movies: List[Movie], min_needed: int) -> List[Movie]:
        """Prefer high-quality titles; relax only if pool would be too small."""
        preferred = [
            m for m in movies
            if float(m.imdb_rating or 0) >= MIN_RATING_PREFERRED
            and int(getattr(m, "vote_count", 0) or 0) >= 10
        ]
        if len(preferred) >= min_needed:
            return preferred
        acceptable = [m for m in movies if float(m.imdb_rating or 0) >= MIN_RATING_HARD]
        if len(acceptable) >= min_needed:
            return acceptable
        return movies

    def _diversity_sample(
        self,
        scored: List[Tuple[Movie, float, Dict]],
        top_k: int,
    ) -> List[Tuple[Movie, float, Dict]]:
        """Rank top 30 by quality, randomly sample best top_k (weighted)."""
        if not scored:
            return []
        scored = sorted(scored, key=lambda x: x[1], reverse=True)
        pool = scored[: max(RANK_POOL_SIZE, top_k)]
        if len(pool) <= top_k:
            return pool

        selected = []
        remaining = list(pool)
        while remaining and len(selected) < top_k:
            weights = [max(0.01, (s ** 2.5)) for _, s, _ in remaining]
            total = sum(weights)
            probs = [w / total for w in weights]
            idx = random.choices(range(len(remaining)), weights=probs, k=1)[0]
            selected.append(remaining.pop(idx))
        selected.sort(key=lambda x: x[1], reverse=True)
        return selected

    def _is_original(self, movie: Movie, lang_code: str) -> bool:
        if not lang_code:
            return True
        return (movie.original_language or "").lower() == lang_code.lower()

    def _format_movie(
        self,
        movie: Movie,
        score: float,
        meta: Dict,
        detected_emotion: str,
        primary_intent: str,
        mode: str,
        section_hint: str = "",
    ) -> Dict:
        genres_list = self._parse_json_list(movie.genres)
        rating = float(movie.imdb_rating or 0)
        popularity = float(movie.popularity or 0)
        conf = float(meta.get("confidence", min(0.99, max(0.70, score))))
        lang = movie.language_name or movie.original_language or "English"
        genre_str = " / ".join(genres_list[:2]) if genres_list else "cinema"
        source = meta.get("source") or "Hybrid Engine"
        curated = float(meta.get("curated") or 0)

        if curated >= 0.9 or source == "Curated Knowledge Base":
            reason = (
                f"Editor pick from MoodFlix curated catalog: '{movie.title}' ({lang}). "
                f"Source: {source}. Intent '{primary_intent}' · {genre_str} · TMDB {rating:.1f}."
            )
        elif primary_intent == "Comedy" or mode == "Make Me Laugh":
            reason = (
                f"Comedy match '{movie.title}' ({lang}) — TMDB {rating:.1f}. "
                f"Ranked by OTT quality score (not semantic similarity). Source: {source}."
            )
        elif section_hint == "Dubbed Recommendations":
            reason = (
                f"Dubbed option '{movie.title}' (TMDB {rating:.1f}) — kept separate from "
                f"original-language Perfect Matches. Source: {source}."
            )
        elif primary_intent == "Underrated":
            reason = (
                f"Hidden gem '{movie.title}' — high quality ({rating:.1f}) with lower mainstream "
                f"noise. Genre: {genre_str}. Source: {source}."
            )
        else:
            reason = (
                f"'{movie.title}' for intent '{primary_intent}' (mood: {detected_emotion}). "
                f"{genre_str} · {lang} · TMDB {rating:.1f} · popularity {int(popularity)}. "
                f"Source: {source}."
            )

        return {
            "id": movie.id,
            "tmdb_id": movie.tmdb_id,
            "title": movie.title,
            "overview": movie.overview,
            "genres": genres_list,
            "keywords": self._parse_json_list(movie.keywords),
            "mood_tags": self._parse_json_list(movie.mood_tags),
            "poster_url": movie.poster_url,
            "backdrop_url": movie.backdrop_url,
            "trailer_url": movie.trailer_url,
            "imdb_rating": movie.imdb_rating,
            "vote_count": int(getattr(movie, "vote_count", 0) or 0),
            "release_year": movie.release_year,
            "runtime": movie.runtime,
            "original_language": movie.original_language,
            "language_name": movie.language_name,
            "popularity": movie.popularity,
            "media_type": movie.media_type,
            "streaming_platforms": self._parse_json_list(movie.streaming_platforms),
            "cast": self._parse_json_list(movie.cast),
            "director": movie.director,
            "similarity_score": round(conf, 2),
            "recommendation_reason": reason,
            "section": section_hint or None,
            "recommendation_source": source,
        }

    def _build_sections(
        self,
        scored_originals: List[Tuple[Movie, float, Dict]],
        scored_dubbed: List[Tuple[Movie, float, Dict]],
        primary_intent: str,
    ) -> Dict[str, List[Tuple[Movie, float, Dict]]]:
        """OTT-style rows from the ranked pools."""
        originals_sorted = sorted(scored_originals, key=lambda x: x[1], reverse=True)
        dubbed_sorted = sorted(scored_dubbed, key=lambda x: x[1], reverse=True)

        perfect = originals_sorted[:8]
        top_rated = sorted(
            originals_sorted,
            key=lambda x: float(x[0].imdb_rating or 0),
            reverse=True,
        )[:8]
        trending = sorted(
            originals_sorted,
            key=lambda x: float(x[0].popularity or 0),
            reverse=True,
        )[:8]
        hidden = [
            x for x in originals_sorted
            if float(x[0].imdb_rating or 0) >= 7.0 and float(x[0].popularity or 0) < 50
        ][:8]
        if primary_intent == "Underrated" and not hidden:
            hidden = originals_sorted[4:12]
        new_releases = sorted(
            [x for x in originals_sorted if (x[0].release_year or 0) >= 2021],
            key=lambda x: (x[0].release_year or 0, x[1]),
            reverse=True,
        )[:8]
        dubbed = dubbed_sorted[:DUBBED_COUNT]

        return {
            "Perfect Matches": perfect,
            "Top Rated": top_rated,
            "Trending Now": trending,
            "Hidden Gems": hidden,
            "New Releases": new_releases,
            "Dubbed Recommendations": dubbed,
        }

    def recommend(
        self,
        db: Session,
        user_text: str,
        recommendation_mode: str = "Match My Mood",
        top_k: int = 10,
        language: str = "Any Language",
        streaming_platform: str = "Any Platform",
        media_type: str = "All Types",
        min_year: Optional[int] = None,
        max_year: Optional[int] = None,
        session_id: str = "default",
    ) -> Dict:
        self._initialize()
        top_k = max(1, min(int(top_k or 10), 20))
        main_k = min(top_k, ORIGINAL_MAIN_COUNT)

        # ── Intent / Genre / Subgenre / Context / Entity ──────────────────
        intent_result = intent_service.detect_intent(user_text)
        primary_intent = intent_result["primary_intent"]
        intent_genres = list(intent_result.get("genres") or [])
        similar_to = intent_result.get("similar_to") or intent_result.get("entity")
        language_hint = intent_result.get("language_hint")
        subgenre = intent_result.get("subgenre")
        context = intent_result.get("context")

        for g in MODE_GENRE_HINTS.get(recommendation_mode, []):
            if g not in intent_genres:
                intent_genres.append(g)
        if recommendation_mode == "Make Me Laugh":
            if "Comedy" not in intent_genres:
                intent_genres.insert(0, "Comedy")
            primary_intent = "Comedy"

        # ── Emotion / Mood ───────────────────────────────────────────────
        detection = emotion_service.detect_emotion(user_text)
        detected_emotion = detection["primary_emotion"]
        emotion_confidence = detection["confidence"]

        detected_genres = intent_genres
        primary_genre = detected_genres[0] if detected_genres else None
        if primary_intent == "Sci-Fi":
            primary_genre = "Science Fiction"
        elif primary_intent in STRICT_GENRE_INTENTS and primary_intent not in (
            "Sports", "Feel Good"
        ):
            mapping = {
                "Comedy": "Comedy", "Thriller": "Thriller", "Romance": "Romance",
                "Action": "Action", "Horror": "Horror", "Crime": "Crime",
                "War": "War", "Family": "Family", "Fantasy": "Fantasy",
                "Adventure": "Adventure", "Mystery": "Mystery", "Drama": "Drama",
            }
            primary_genre = mapping.get(primary_intent, primary_genre)

        # ── Language ─────────────────────────────────────────────────────
        resolved_language = self._resolve_language(language, language_hint)
        lang_code = LANGUAGE_MAP.get(resolved_language, "") if resolved_language != "Any Language" else ""

        strict_genre = (
            primary_intent in STRICT_GENRE_INTENTS
            or recommendation_mode == "Make Me Laugh"
            or (primary_genre is not None and primary_intent != "General")
        )
        prefer_comedy = primary_intent == "Comedy" or recommendation_mode == "Make Me Laugh"

        collection_keys = curated_service.resolve_collection_keys(
            primary_intent, detected_genres, subgenre=subgenre
        )

        logger.info(
            f"🎬 Hybrid OTT Pipeline | intent={primary_intent} genre={primary_genre} "
            f"subgenre={subgenre} context={context} lang={resolved_language} "
            f"collections={collection_keys}"
        )

        # ── 1) PRIMARY: Curated Knowledge Base ───────────────────────────
        curated_movies, curated_scores, curated_sources = curated_service.enrich_and_load(
            db=db,
            language=resolved_language,
            collection_keys=collection_keys,
            max_enrich=45,
        )

        # Cross-cutting buckets when relevant
        if primary_intent in ("Oscar Winners", "Underrated", "Cult Classics", "Feel Good"):
            extra_keys = curated_service.resolve_collection_keys(primary_intent, [], None)
            extra_m, extra_s, extra_src = curated_service.enrich_and_load(
                db=db,
                language=resolved_language if resolved_language != "Any Language" else "Any Language",
                collection_keys=extra_keys,
                max_enrich=20,
            )
            curated_movies.extend(extra_m)
            curated_scores.update(extra_s)
            curated_sources.update(extra_src)

        # ── 2–8) Secondary hybrid TMDB sources ───────────────────────────
        tmdb_service.fetch_diverse_candidates(
            db=db,
            language_name=resolved_language,
            genre_names=detected_genres or ([primary_genre] if primary_genre else []),
            target_count=220,
            similar_to_title=similar_to,
            prefer_comedy=prefer_comedy,
        )

        # ── Exclusions + personalization signals ─────────────────────────
        watched_ids = {w.movie_id for w in db.query(WatchedMovie.movie_id).all()}
        hidden_ids = {h.movie_id for h in db.query(HiddenMovie.movie_id).all()}
        recent_ids = self._get_recently_recommended_ids(db, session_id)
        exclude_ids = watched_ids | hidden_ids | recent_ids

        favorites = db.query(Favorite).all()
        favorite_ids = {f.movie_id for f in favorites}
        favorite_genre_weights: Dict[str, float] = {}
        preferred_langs: Dict[str, float] = {}
        if favorite_ids:
            fav_movies = db.query(Movie).filter(Movie.id.in_(favorite_ids)).all()
            for fm in fav_movies:
                for g in self._parse_json_list(fm.genres):
                    favorite_genre_weights[g.lower()] = favorite_genre_weights.get(g.lower(), 0.0) + 1.0
                lang_n = (fm.original_language or "").lower()
                if lang_n:
                    preferred_langs[lang_n] = preferred_langs.get(lang_n, 0.0) + 1.0
            mx = max(favorite_genre_weights.values()) if favorite_genre_weights else 1.0
            favorite_genre_weights = {k: v / mx for k, v in favorite_genre_weights.items()}

        # Mood / search history → preferred genres reinforcement
        mood_rows = db.query(MoodHistory).order_by(MoodHistory.created_at.desc()).limit(15).all()
        for row in mood_rows:
            # Soft boost: past "Make Me Laugh" → comedy affinity
            if row.recommendation_mode == "Make Me Laugh":
                favorite_genre_weights["comedy"] = favorite_genre_weights.get("comedy", 0) + 0.15

        # ── Merge hybrid candidate pool ──────────────────────────────────
        source_by_id: Dict[int, str] = dict(curated_sources)
        score_hint_by_id: Dict[int, float] = dict(curated_scores)

        # Tag curated movies in source map
        for m in curated_movies:
            if m and m.id:
                source_by_id.setdefault(m.id, "Curated Knowledge Base")
                if m.id not in score_hint_by_id:
                    score_hint_by_id[m.id] = curated_service.get_curated_score(m.title or "")

        query = db.query(Movie)
        if exclude_ids:
            query = query.filter(~Movie.id.in_(exclude_ids))
        if min_year:
            query = query.filter(Movie.release_year >= min_year)
        if max_year:
            query = query.filter(Movie.release_year <= max_year)
        if media_type and media_type != "All Types":
            query = query.filter(Movie.media_type == media_type)
        movies = query.all()

        # Merge curated (even if somehow excluded by recent — curated still eligible once)
        by_id = {m.id: m for m in movies if m.id}
        for m in curated_movies:
            if not m or not m.id:
                continue
            if m.id in exclude_ids and m.id in watched_ids | hidden_ids:
                continue
            if m.id not in by_id:
                by_id[m.id] = m
                source_by_id.setdefault(m.id, "Curated Knowledge Base")
        movies = list(by_id.values())

        # Label secondary sources heuristically for explainability
        for m in movies:
            if m.id in source_by_id:
                continue
            rating = float(m.imdb_rating or 0)
            pop = float(m.popularity or 0)
            year = int(m.release_year or 0)
            if similar_to:
                source_by_id[m.id] = "Similar Movies"
            elif rating >= 8.0 and int(getattr(m, "vote_count", 0) or 0) >= 200:
                source_by_id[m.id] = "Top Rated Movies"
            elif year >= 2023:
                source_by_id[m.id] = "New Releases"
            elif rating >= 7.2 and pop < 40:
                source_by_id[m.id] = "Hidden Gems"
            elif pop >= 60:
                source_by_id[m.id] = "Trending Movies"
            elif primary_intent == "Oscar Winners":
                source_by_id[m.id] = "Award Winners"
            else:
                source_by_id[m.id] = "TMDB Discover"

        # Streaming filter
        if streaming_platform and streaming_platform != "Any Platform":
            filtered = []
            for m in movies:
                platforms = self._parse_json_list(m.streaming_platforms)
                if any(streaming_platform.lower() in str(p).lower() for p in platforms):
                    filtered.append(m)
            if filtered:
                movies = filtered

        movies = self._deduplicate_movies(movies)

        # HARD genre-first filter (still allow curated through if they match collection)
        if strict_genre and primary_genre:
            genre_movies = [m for m in movies if self._has_primary_genre(m, primary_genre)]
            curated_in = [
                m for m in movies
                if source_by_id.get(m.id) == "Curated Knowledge Base"
                and self._has_primary_genre(m, primary_genre)
            ]
            if len(genre_movies) >= max(5, main_k // 2):
                movies = genre_movies
            elif curated_in:
                movies = self._deduplicate_movies(curated_in + genre_movies)
            elif genre_movies:
                movies = genre_movies
            else:
                logger.info(f"🎭 Genre pool empty for {primary_genre} — refilling TMDB…")
                tmdb_service.fetch_diverse_candidates(
                    db=db,
                    language_name=resolved_language,
                    genre_names=[primary_genre],
                    target_count=300,
                    prefer_comedy=prefer_comedy,
                )
                q2 = db.query(Movie)
                if exclude_ids:
                    q2 = q2.filter(~Movie.id.in_(exclude_ids))
                movies = self._deduplicate_movies([
                    m for m in q2.all() if self._has_primary_genre(m, primary_genre)
                ])

        # Split original vs dubbed
        if lang_code:
            originals = [m for m in movies if self._is_original(m, lang_code)]
            dubbed = [m for m in movies if not self._is_original(m, lang_code)]
            if len(originals) < main_k:
                logger.info(
                    f"🌐 Only {len(originals)} originals for {resolved_language} — TMDB refill…"
                )
                tmdb_service.fetch_diverse_candidates(
                    db=db,
                    language_name=resolved_language,
                    genre_names=detected_genres or ([primary_genre] if primary_genre else []),
                    target_count=300,
                    prefer_comedy=prefer_comedy,
                )
                # Re-enrich curated for language
                curated_service.enrich_and_load(
                    db=db, language=resolved_language,
                    collection_keys=collection_keys, max_enrich=30,
                )
                q3 = db.query(Movie)
                if exclude_ids:
                    q3 = q3.filter(~Movie.id.in_(exclude_ids))
                all_again = self._deduplicate_movies(q3.all())
                if strict_genre and primary_genre:
                    all_again = [m for m in all_again if self._has_primary_genre(m, primary_genre)]
                originals = [m for m in all_again if self._is_original(m, lang_code)]
                dubbed = [m for m in all_again if not self._is_original(m, lang_code)]
                for m in originals + dubbed:
                    if m.id not in source_by_id:
                        source_by_id[m.id] = "TMDB Discover"
                    if m.id not in score_hint_by_id:
                        score_hint_by_id[m.id] = curated_service.get_curated_score(m.title or "")
        else:
            originals = movies
            dubbed = []

        # Prefer curated originals first in quality floor consideration
        originals = self._apply_quality_floor(originals, min_needed=max(5, main_k))
        dubbed = self._apply_quality_floor(dubbed, min_needed=3) if dubbed else []

        if len(originals) < max(3, main_k // 2):
            soft = watched_ids | hidden_ids
            q_soft = db.query(Movie)
            if soft:
                q_soft = q_soft.filter(~Movie.id.in_(soft))
            pool = self._deduplicate_movies(q_soft.all())
            if strict_genre and primary_genre:
                pool = [m for m in pool if self._has_primary_genre(m, primary_genre)]
            if lang_code:
                originals = self._apply_quality_floor(
                    [m for m in pool if self._is_original(m, lang_code)], main_k
                )
                dubbed = self._apply_quality_floor(
                    [m for m in pool if not self._is_original(m, lang_code)], 3
                )
            else:
                originals = self._apply_quality_floor(pool, main_k)

        logger.info(
            f"📦 Hybrid candidates | originals={len(originals)} dubbed={len(dubbed)} "
            f"curated_hits={sum(1 for m in originals if score_hint_by_id.get(m.id, 0) > 0)} "
            f"genre={primary_genre} lang={lang_code or 'any'}"
        )

        # ── OTT quality ranking (NO movie embeddings) ────────────────────
        def score_list(pool: List[Movie]) -> List[Tuple[Movie, float, Dict]]:
            out = []
            for m in pool:
                # Preferred language personalization nudge via favorite langs
                lang_boost_map = favorite_genre_weights
                s, meta = self._quality_score(
                    m, primary_intent, detected_genres, recommendation_mode,
                    lang_code, resolved_language, lang_boost_map,
                    curated_score=score_hint_by_id.get(m.id, curated_service.get_curated_score(m.title or "")),
                    source_label=source_by_id.get(m.id, "TMDB Discover"),
                )
                if preferred_langs and (m.original_language or "").lower() in preferred_langs:
                    s = min(1.0, s + 0.02)
                out.append((m, s, meta))
            return out

        scored_originals = score_list(originals)
        scored_dubbed = score_list(dubbed)

        # Bias Perfect Matches toward curated titles when available
        curated_scored = [x for x in scored_originals if float(x[2].get("curated") or 0) >= 0.85]
        other_scored = [x for x in scored_originals if float(x[2].get("curated") or 0) < 0.85]
        # Put curated first in diversity pool
        diversity_pool = sorted(curated_scored, key=lambda t: t[1], reverse=True) + sorted(
            other_scored, key=lambda t: t[1], reverse=True
        )
        selected_main = self._diversity_sample(diversity_pool if diversity_pool else scored_originals, main_k)

        if len(selected_main) < main_k:
            used = {m.id for m, _, _ in selected_main}
            extras = [x for x in sorted(scored_originals, key=lambda t: t[1], reverse=True) if x[0].id not in used]
            selected_main.extend(extras[: main_k - len(selected_main)])

        selected_dubbed = sorted(scored_dubbed, key=lambda x: x[1], reverse=True)[:DUBBED_COUNT]

        if not selected_main and selected_dubbed:
            logger.warning("⚠️ No original-language titles — falling back to dubbed for main list.")
            selected_main = selected_dubbed[:main_k]
            selected_dubbed = selected_dubbed[main_k: main_k + DUBBED_COUNT]

        sections_raw = self._build_sections(scored_originals, scored_dubbed, primary_intent)
        sections_raw["Perfect Matches"] = selected_main
        sections_raw["Dubbed Recommendations"] = selected_dubbed

        trailer_cache: Dict[int, str] = {}

        def materialize(items: List[Tuple[Movie, float, Dict]], section: str) -> List[Dict]:
            out = []
            for movie, score, meta in items:
                if movie.id not in trailer_cache:
                    trailer_cache[movie.id] = tmdb_service.resolve_and_cache_trailer(db, movie)
                formatted = self._format_movie(
                    movie, score, meta, detected_emotion, primary_intent,
                    recommendation_mode, section_hint=section,
                )
                formatted["trailer_url"] = trailer_cache[movie.id]
                out.append(formatted)
            return out

        recommendations = materialize(selected_main, "Perfect Matches")
        sections = {
            name: materialize(items, name)
            for name, items in sections_raw.items()
            if items
        }

        shown_ids = []
        seen = set()
        for rec in recommendations:
            if rec["id"] not in seen:
                shown_ids.append(rec["id"])
                seen.add(rec["id"])
        for sec_movies in sections.values():
            for rec in sec_movies:
                if rec["id"] not in seen:
                    shown_ids.append(rec["id"])
                    seen.add(rec["id"])

        try:
            now = datetime.utcnow()
            for mid in shown_ids:
                db.add(RecommendationHistory(
                    movie_id=mid,
                    session_id=session_id or "default",
                    recommended_at=now,
                ))
            db.commit()
        except Exception as e:
            logger.warning(f"RecommendationHistory write failed: {e}")
            db.rollback()

        overall_conf = round(
            min(0.99, max(0.70, (emotion_confidence * 0.30) + (intent_result["confidence"] * 0.70))),
            2,
        )

        curated_in_main = sum(
            1 for r in recommendations
            if (r.get("recommendation_source") == "Curated Knowledge Base")
            or curated_service.get_curated_score(r.get("title") or "") >= 0.85
        )

        logger.info(
            f"✨ Hybrid OTT result | main={len(recommendations)} curated_in_main={curated_in_main} "
            f"sections={list(sections.keys())}"
        )

        return {
            "input_text": user_text,
            "detected_emotion": detected_emotion,
            "confidence": overall_conf,
            "recommendation_mode": recommendation_mode,
            "language_filter": resolved_language,
            "platform_filter": streaming_platform,
            "detected_intent": primary_intent,
            "detected_genres": detected_genres,
            "detected_subgenre": subgenre,
            "detected_context": context,
            "detected_entity": similar_to,
            "recommendations": recommendations,
            "sections": sections,
            "ranking_method": "hybrid_ott_v3",
            "primary_source": "Curated Knowledge Base",
        }


recommendation_engine = RecommendationEngine()
