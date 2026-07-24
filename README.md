# 🎬 MoodFlix AI — AI-Powered Multilingual Movie Companion

> **An AI-powered movie recommendation platform that understands a user's emotional state through natural language and recommends movies using high-dimensional vector embeddings, TMDB integration, and multilingual cinema support.**

![MoodFlix AI Banner](https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80)

---

## 🌟 What's New in v2.0 System Architecture

- **🌐 Multilingual Cinema Coverage**: Support for global movie industries including **Hollywood (English), Tollywood (Telugu), Bollywood (Hindi), Kollywood (Tamil), Mollywood (Malayalam), Sandalwood (Kannada), K-Drama/Korean Cinema, Anime/Japanese Cinema, Spanish, and French Cinema**.
- **🔑 TMDB API Integration & Fallback Cache**: Live connection to TMDB (The Movie Database) API for real-time poster, backdrop, overview, rating, and YouTube trailer keys. Includes automatic local SQLite caching for offline resilience.
- **🎛️ Personalization & Filtering**: Filter recommendations by **Language**, **Streaming Platform** (*Netflix, Prime Video, Disney+ Hotstar, JioHotstar, SonyLIV, ZEE5, Aha, etc.*), and **Content Type** (*Movies, TV Series, Anime*).
- **🚫 Watched & Hidden Exclusions**: Mark movies as **Already Watched** or **Hide** to automatically exclude them from future AI recommendations.
- **💡 High-Contrast AI Explanations**: Prominent card typography explaining *why* each movie was chosen for the specific emotion, strategy mode, and language.
- **🧠 Explainable AI Section**: Dedicated *"Why These Recommendations?"* section breaking down neural vector distance, confidence metrics, and active constraints.
- **📊 Personal AI Analytics Dashboard**: Visual distribution charts analyzing mood trends, top emotions, language preferences, and viewing habits.

---

## ⚡ Quick Start Guide

### Prerequisites
- **Python 3.12+**
- **Node.js 18+** & `npm`

---

### Step 1: Backend Setup & Server Start

```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# (Optional) Configure TMDB API key in .env
# TMDB_API_KEY=your_key_here

# Start FastAPI server
uvicorn backend.main:app --reload --port 8000
```
> The API server will start at `http://127.0.0.1:8000`. Database tables and multilingual seed movie data will be created automatically on startup (`moodflix.db`).

---

### Step 2: Frontend Setup & App Start

In a separate terminal window:

```bash
# Navigate to frontend directory
cd frontend

# Install npm dependencies
npm install

# Start Vite dev server
npm run dev
```
> Open your browser at `http://localhost:5173`.

---

## 🔑 How to Configure TMDB API Key

1. Sign up for a free TMDB account at [themoviedb.org](https://www.themoviedb.org/).
2. Go to **Account Settings > API** and generate a v3 API Key.
3. Create a `.env` file in the root or `backend` folder:
   ```env
   TMDB_API_KEY=your_actual_tmdb_api_key
   ```
4. If `TMDB_API_KEY` is not provided, MoodFlix AI gracefully operates using its local SQLite seed dataset without breaking any features!

---

## 📜 License

MIT License — Portfolio Quality Open Source Project.
