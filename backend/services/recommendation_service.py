import json
import logging
import numpy as np
from typing import List, Dict, Optional
from sqlalchemy.orm import Session
from backend.models.models import Movie, Favorite, WatchedMovie, HiddenMovie
from backend.services.emotion_service import emotion_service
from backend.services.tmdb_service import tmdb_service, LANGUAGE_MAP

logger = logging.getLogger(__name__)

MODE_PROMPTS = {
    "Match My Mood": "movies that resonate deeply with feeling {emotion}, atmospheric, empathetic storytelling, true emotion",
    "Cheer Me Up": "uplifting, comforting, feel-good, hilarious, joyful movies that bring happiness and warmth",
    "Inspire Me": "inspirational, motivational, overcoming hardship, passion, triumph, ambitious dreams, perseverance",
    "Make Me Laugh": "hilarious comedy, witty humor, funny, lighthearted, laugh out loud moments, chaotic fun",
    "Surprise Me": "mind-bending, unexpected twists, cinematic masterpiece, extraordinary story, unique journey"
}

class RecommendationEngine:
    def __init__(self):
        self._st_model = None
        self._initialized = False

    def _initialize(self):
        if self._initialized:
            return
        try:
            from sentence_transformers import SentenceTransformer
            logger.info("Loading SentenceTransformer model ('all-MiniLM-L6-v2')...")
            self._st_model = SentenceTransformer('all-MiniLM-L6-v2')
            self._initialized = True
        except Exception as e:
            logger.warning(f"Could not load SentenceTransformer in RecommendationEngine: {e}")
            self._initialized = True

    def _compute_movie_text(self, movie: Movie) -> str:
        genres_str = " ".join(json.loads(movie.genres)) if movie.genres and movie.genres.startswith("[") else movie.genres
        keywords_str = " ".join(json.loads(movie.keywords)) if movie.keywords and movie.keywords.startswith("[") else movie.keywords
        moods_str = " ".join(json.loads(movie.mood_tags)) if movie.mood_tags and movie.mood_tags.startswith("[") else movie.mood_tags
        lang_str = movie.language_name or movie.original_language
        
        return f"Title: {movie.title}. Language: {lang_str}. Overview: {movie.overview} Genres: {genres_str}. Keywords: {keywords_str}. Mood Tags: {moods_str}."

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
        max_year: Optional[int] = None
    ) -> Dict:
        self._initialize()

        # 1. Detect emotion & confidence
        detection = emotion_service.detect_emotion(user_text)
        detected_emotion = detection["primary_emotion"]
        confidence = detection["confidence"]

        logger.info(f"🔍 Recommendation Pipeline Triggered | Mood: '{detected_emotion}' ({int(confidence*100)}%) | Mode: '{recommendation_mode}' | Language: '{language}' | Platform: '{streaming_platform}'")

        # 2. TMDB Fetching & Caching Trigger
        if language and language != "Any Language":
            tmdb_service.fetch_and_cache_movies_for_language(db, language, target_count=300)
        else:
            if db.query(Movie).count() < 100 and tmdb_service.is_configured():
                tmdb_service.fetch_and_cache_movies_for_language(db, "English", target_count=150)

        # 3. Query Excluded (Watched & Hidden) Movies
        watched_ids = {w.movie_id for w in db.query(WatchedMovie).all()}
        hidden_ids = {h.movie_id for h in db.query(HiddenMovie).all()}
        exclude_ids = watched_ids.union(hidden_ids)

        logger.info(f"🚫 Exclusion Filter: Excluding {len(watched_ids)} watched and {len(hidden_ids)} hidden movies.")

        # 4. Query candidate movies from DB with filters
        query = db.query(Movie).filter(~Movie.id.in_(exclude_ids))

        if min_year:
            query = query.filter(Movie.release_year >= min_year)
        if max_year:
            query = query.filter(Movie.release_year <= max_year)
        if media_type and media_type != "All Types":
            query = query.filter(Movie.media_type == media_type)

        movies = query.all()
        logger.info(f"📦 Initial Database Candidates: {len(movies)} movies in pool.")

        # Filter by language strictly if specified
        if language and language != "Any Language":
            lang_code = LANGUAGE_MAP.get(language, "")
            filtered_by_lang = [
                m for m in movies 
                if (m.language_name and m.language_name.lower() == language.lower()) or 
                   (m.original_language and m.original_language.lower() == lang_code.lower())
            ]
            if len(filtered_by_lang) >= top_k:
                movies = filtered_by_lang
                logger.info(f"🌐 Strict Language Filter Applied ('{language}'): {len(movies)} matching movies.")
            else:
                if tmdb_service.is_configured():
                    logger.info(f"🌐 Triggering additional TMDB multi-page fetch for '{language}'...")
                    tmdb_service.fetch_and_cache_movies_for_language(db, language, target_count=300)
                    all_lang_movies = db.query(Movie).filter(
                        ~Movie.id.in_(exclude_ids)
                    ).filter(
                        (Movie.language_name.ilike(language)) | (Movie.original_language.ilike(lang_code))
                    ).all()
                    if all_lang_movies:
                        movies = all_lang_movies
                elif filtered_by_lang:
                    movies = filtered_by_lang

        # Filter by streaming platform if specified
        if streaming_platform and streaming_platform != "Any Platform":
            filtered_by_platform = []
            for m in movies:
                try:
                    platforms = json.loads(m.streaming_platforms) if m.streaming_platforms and m.streaming_platforms.startswith("[") else [m.streaming_platforms]
                    if any(streaming_platform.lower() in p.lower() for p in platforms):
                        filtered_by_platform.append(m)
                except Exception:
                    pass
            if filtered_by_platform:
                movies = filtered_by_platform
                logger.info(f"📺 Platform Filter Applied ('{streaming_platform}'): {len(movies)} matching movies.")

        # Fallback to general DB query only if strict filtering produced 0 results
        if not movies:
            logger.info("⚠️ Candidate pool was empty. Falling back to non-hidden database candidates.")
            movies = db.query(Movie).filter(~Movie.id.in_(hidden_ids)).all()


        # 5. Semantic Vector Distance Scoring
        mode_prefix = MODE_PROMPTS.get(recommendation_mode, MODE_PROMPTS["Match My Mood"]).format(emotion=detected_emotion)
        full_query_text = f"User feeling: {user_text}. Detected Mood: {detected_emotion}. Target Mode: {mode_prefix}."

        scored_movies = []

        if self._st_model is not None and movies:
            try:
                query_emb = self._st_model.encode([full_query_text])[0]
                movie_texts = [self._compute_movie_text(m) for m in movies]
                movie_embs = self._st_model.encode(movie_texts)

                for idx, movie in enumerate(movies):
                    m_emb = movie_embs[idx]
                    sim = float(np.dot(query_emb, m_emb) / (np.linalg.norm(query_emb) * np.linalg.norm(m_emb)))
                    
                    mood_tags_list = json.loads(movie.mood_tags) if movie.mood_tags and movie.mood_tags.startswith("[") else movie.mood_tags.split(",")
                    mood_tags_clean = [t.strip().lower() for t in mood_tags_list]

                    boost = 0.0
                    if detected_emotion.lower() in mood_tags_clean:
                        boost += 0.12
                    if recommendation_mode.lower() in mood_tags_clean:
                        boost += 0.12

                    rating_weight = (movie.imdb_rating / 25.0)

                    final_score = min(0.99, max(0.45, sim + boost + rating_weight))
                    scored_movies.append((movie, final_score))

            except Exception as e:
                logger.error(f"Error computing vector embeddings: {e}")

        if not scored_movies:
            for movie in movies:
                score = 0.55 + (movie.imdb_rating / 25.0)
                scored_movies.append((movie, round(score, 2)))

        # Sort descending by final score
        scored_movies.sort(key=lambda x: x[1], reverse=True)
        top_movies = scored_movies[:top_k]

        logger.info(f"✨ Recommendation Engine Finished: Selected top {len(top_movies)} recommendations.")

        # 6. Format output with dynamic natural language explanations
        recommendations = []
        for movie, score in top_movies:
            genres_list = json.loads(movie.genres) if movie.genres and movie.genres.startswith("[") else [g.strip() for g in movie.genres.split(",")]
            keywords_list = json.loads(movie.keywords) if movie.keywords and movie.keywords.startswith("[") else [k.strip() for k in movie.keywords.split(",")]
            mood_tags_list = json.loads(movie.mood_tags) if movie.mood_tags and movie.mood_tags.startswith("[") else [m.strip() for m in movie.mood_tags.split(",")]
            platforms_list = json.loads(movie.streaming_platforms) if movie.streaming_platforms and movie.streaming_platforms.startswith("[") else [p.strip() for p in movie.streaming_platforms.split(",")]
            cast_list = json.loads(movie.cast) if movie.cast and movie.cast.startswith("[") else []

            explanation = self._generate_explanation(
                title=movie.title,
                emotion=detected_emotion,
                mode=recommendation_mode,
                genres=genres_list,
                language=movie.language_name or "English",
                score=score
            )

            recommendations.append({
                "id": movie.id,
                "tmdb_id": movie.tmdb_id,
                "title": movie.title,
                "overview": movie.overview,
                "genres": genres_list,
                "keywords": keywords_list,
                "mood_tags": mood_tags_list,
                "poster_url": movie.poster_url,
                "backdrop_url": movie.backdrop_url,
                "trailer_url": movie.trailer_url,
                "imdb_rating": movie.imdb_rating,
                "release_year": movie.release_year,
                "runtime": movie.runtime,
                "original_language": movie.original_language,
                "language_name": movie.language_name,
                "popularity": movie.popularity,
                "media_type": movie.media_type,
                "streaming_platforms": platforms_list,
                "cast": cast_list,
                "director": movie.director,
                "similarity_score": round(score, 2),
                "recommendation_reason": explanation
            })

        return {
            "input_text": user_text,
            "detected_emotion": detected_emotion,
            "confidence": confidence,
            "recommendation_mode": recommendation_mode,
            "language_filter": language,
            "platform_filter": streaming_platform,
            "recommendations": recommendations
        }

    def _generate_explanation(self, title: str, emotion: str, mode: str, genres: List[str], language: str, score: float) -> str:
        genre_str = " and ".join(genres[:2]) if genres else "Cinematic"
        match_pct = int(score * 100)

        if mode == "Match My Mood":
            return f"Selected '{title}' ({language}) because its evocative {genre_str} storytelling resonates directly with your '{emotion}' emotional state with a {match_pct}% semantic vector match."
        elif mode == "Cheer Me Up":
            return f"Handpicked to lift your spirits when feeling {emotion}! Offers uplifting, heartwarming {genre_str} energy in {language} to transform your vibe."
        elif mode == "Inspire Me":
            return f"Delivers powerful motivation and triumph over hardship in {language}, turning your '{emotion}' feeling into inspiration ({match_pct}% match)."
        elif mode == "Make Me Laugh":
            return f"Chosen specifically to bring laughter to your '{emotion}' day with witty {genre_str} humor and entertaining performances."
        else: # Surprise Me
            return f"A highly-rated {language} {genre_str} gem selected for its gripping narrative and unexpected plot twists."

recommendation_engine = RecommendationEngine()
