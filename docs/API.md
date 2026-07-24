# MoodFlix AI — API Documentation

The MoodFlix AI backend provides RESTful endpoints built with FastAPI. All endpoints return standard JSON responses and utilize standard HTTP status codes.

---

## Base URL

`http://127.0.0.1:8000/api`

---

## Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/detect-mood` | Detects emotions from text input using NLP models |
| `POST` | `/recommend` | Generates semantic movie recommendations based on emotion & strategy mode |
| `GET` | `/movies` | Retrieves catalog of movies with optional search/genre filters |
| `GET` | `/movies/{id}` | Retrieves details for a specific movie by ID |
| `GET` | `/favorites` | Retrieves all saved favorite movies |
| `POST` | `/favorites` | Saves a movie to favorites |
| `DELETE` | `/favorites/{id}` | Removes a movie from favorites |
| `GET` | `/history` | Retrieves historical mood detection and recommendation logs |

---

## Detailed Specifications

### 1. Emotion Detection
`POST /api/detect-mood`

**Request Body:**
```json
{
  "text": "I feel lonely today."
}
```

**Response (200 OK):**
```json
{
  "text": "I feel lonely today.",
  "primary_emotion": "Lonely",
  "confidence": 0.91,
  "emotions": [
    { "emotion": "Lonely", "score": 0.91 },
    { "emotion": "Sad", "score": 0.05 },
    { "emotion": "Heartbroken", "score": 0.02 }
  ]
}
```

---

### 2. Semantic Movie Recommendation
`POST /api/recommend`

**Request Body:**
```json
{
  "text": "I feel lonely today.",
  "recommendation_mode": "Cheer Me Up",
  "top_k": 10
}
```

**Response (200 OK):**
```json
{
  "input_text": "I feel lonely today.",
  "detected_emotion": "Lonely",
  "confidence": 0.91,
  "recommendation_mode": "Cheer Me Up",
  "recommendations": [
    {
      "id": 15,
      "title": "The Intouchables",
      "overview": "After he becomes a quadriplegic from a paragliding accident, an aristocrat hires a young man from the projects to be his caregiver.",
      "genres": ["Biography", "Comedy", "Drama"],
      "keywords": ["unlikely friendship", "humor", "heartwarming"],
      "mood_tags": ["Cheer Me Up", "Make Me Laugh", "Inspire Me"],
      "poster_url": "https://images.unsplash.com/...",
      "trailer_url": "https://www.youtube.com/embed/34WIbmXkewU",
      "imdb_rating": 8.5,
      "release_year": 2011,
      "runtime": 112,
      "similarity_score": 0.94,
      "recommendation_reason": "Handpicked to lift your spirits when feeling Lonely! Offers uplifting comfort and positive energy."
    }
  ]
}
```

---

### 3. Get All Movies
`GET /api/movies?search=superman&genre=Action`

---

### 4. Favorites Management
- `GET /api/favorites`
- `POST /api/favorites` `{"movie_id": 4}`
- `DELETE /api/favorites/{movie_id}`

---

### 5. Mood History Timeline
- `GET /api/history`
