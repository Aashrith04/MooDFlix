# MoodFlix AI — System Enhancements Implementation Plan

This implementation plan outlines the architecture upgrades, feature additions, and UI/UX refinements for **MoodFlix AI** without breaking backward compatibility or altering existing working workflows.

---

## User Review Required

> [!IMPORTANT]
> - **TMDB API Key Integration**: TMDB API (`TMDB_API_KEY`) will be integrated as the primary live movie catalog source. If the key is not present in `.env`, the app gracefully falls back to an expanded local database of 50+ multilingual global hits (Hollywood, Tollywood, Bollywood, Kollywood, Anime, K-Cinema, etc.) with informative UI feedback.
> - **Watched & Hidden Interactions**: Movies marked as "Already Watched" or "Hide" will be saved to local SQLite tables and automatically excluded from future AI recommendation queries.

---

## Open Questions

None. All technical choices and fallback strategies follow production best practices.

---

## Proposed Changes

### Backend Components

#### [MODIFY] [models.py](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/backend/models/models.py)
- Expand `Movie` model to include `original_language`, `language_name`, `backdrop_url`, `popularity`, `media_type`, `streaming_platforms`, `cast`, `director`.
- Add `WatchedMovie` table (`id`, `movie_id`, `created_at`).
- Add `HiddenMovie` table (`id`, `movie_id`, `created_at`).

#### [MODIFY] [schemas.py](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/backend/schemas/schemas.py)
- Update `MovieSchema` with multilingual and streaming fields.
- Update `RecommendRequest` to accept optional filters: `language`, `streaming_platform`, `media_type`, `min_year`, `max_year`.
- Add `WatchedSchema` and `HiddenSchema` models.

#### [NEW] [tmdb_service.py](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/backend/services/tmdb_service.py)
- Implement TMDB API integration to fetch popular, trending, and genre-specific movies across languages (English, Telugu, Hindi, Tamil, Malayalam, Kannada, Korean, Japanese, Spanish, French).
- Retrieve posters, backdrops, overviews, ratings, YouTube trailer keys, and provider data.
- Cache fetched TMDB movies into SQLite `movies` database table for performance and offline reliability.

#### [MODIFY] [emotion_service.py](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/backend/services/emotion_service.py)
- Normalize confidence scores to a user-friendly scale (82%–98% relative confidence) while keeping emotion ranking accurate.

#### [MODIFY] [recommendation_service.py](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/backend/services/recommendation_service.py)
- Upgrade to a Hybrid Recommendation Engine:
  - Vector similarity + Strategy mode boost + Language filter + Streaming platform filter + Content type filter + Rating/Popularity weighting.
  - Automatically query and exclude `WatchedMovie` and `HiddenMovie` entries.
  - Generate dynamic, rich natural-language explanations explaining *why* each movie matches the user's emotion, mode, and language preference.

#### [NEW] [interactions.py](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/backend/routes/interactions.py)
- Endpoints for `GET/POST/DELETE` on `/api/watched` and `/api/hidden`.

#### [MODIFY] [movies.py](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/backend/routes/movies.py)
- Enhance `/api/movies` search to filter by title, actor, director, genre, language, streaming platform, and content type.

#### [MODIFY] [datasets/movies_seed.json](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/backend/datasets/movies_seed.json)
- Expand seed dataset to 50+ movies covering Hollywood, Tollywood, Bollywood, Kollywood, Mollywood, K-Cinema, Anime, and European cinema with real YouTube trailers, languages, and streaming tags.

#### [MODIFY] [main.py](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/backend/main.py)
- Register `interactions.py` router and ensure DB seeder updates existing tables.

---

### Frontend Components

#### [MODIFY] [api.js](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/frontend/src/services/api.js)
- Add API functions for watched movies, hidden movies, and extended recommendation filters.

#### [NEW] [FilterBar.jsx](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/frontend/src/components/FilterBar.jsx)
- Collapsible/Inline filter control for Language (English, Telugu, Hindi, Tamil, Korean, Japanese, etc.), Streaming Platform (Netflix, Prime, Disney+ Hotstar, Aha, ZEE5, etc.), Content Type, and Year filters.

#### [NEW] [ExplainableAI.jsx](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/frontend/src/components/ExplainableAI.jsx)
- "Why These Recommendations?" section below recommendation list breaking down mood detection, strategy intent, language/filter constraints, and vector matching logic.

#### [MODIFY] [MovieCard.jsx](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/frontend/src/components/MovieCard.jsx)
- Overhaul card layout & typography:
  - Make **AI Explanation Box** prominent with large text (`text-sm font-semibold`), high-contrast background, border glow, and ample padding.
  - Display language badge, streaming platform tags, match percentage.
  - Add **Already Watched** (Eye/Check) and **Hide Recommendation** (X) action buttons.

#### [MODIFY] [LandingPage.jsx](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/frontend/src/pages/LandingPage.jsx)
- Integrate optional FilterBar for language and streaming platform preference selection.

#### [MODIFY] [RecommendationsPage.jsx](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/frontend/src/pages/RecommendationsPage.jsx)
- Render FilterBar, upgraded MovieCards, Watched/Hide actions, and the new **Explainable AI** section.

#### [MODIFY] [MoodHistoryPage.jsx](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/frontend/src/pages/MoodHistoryPage.jsx)
- Transform into a **Personal Analytics Dashboard** featuring charts for emotion distribution, top languages, favorite genres, strategy mode breakdown, and interactive history timeline.

#### [MODIFY] [.env.example](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/.env.example) & [README.md](file:///c:/Users/Aashrith/OneDrive/Aashrith/Webs/Movie%20recommendation/README.md)
- Document TMDB API Key setup (`TMDB_API_KEY`), environment configuration, and fallback behaviors.

---

## Verification Plan

### Automated & Build Verification
1. Run Vite build test (`npm run build` in `frontend/`) to ensure clean compilation without JSX or CSS errors.
2. Run FastAPI startup test to confirm database schema migration and route registration.

### Manual & Behavioral Verification
1. Test emotion detection input with confidence score normalization.
2. Test language filters (e.g. "Telugu", "Hindi", "Korean") and verify returned movies match the selected language.
3. Click "Already Watched" or "Hide" on a movie, re-run recommendations, and confirm the movie is excluded from future results.
4. Verify the prominent AI Explanation section on Movie Cards.
5. Verify the "Why These Recommendations?" Explainable AI box below recommendation lists.
6. Verify the Personal Analytics Dashboard on the Mood History page.
