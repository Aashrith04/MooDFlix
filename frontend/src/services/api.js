import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const detectMood = async (text) => {
  const response = await api.post('/detect-mood', { text });
  return response.data;
};

export const getRecommendations = async (params) => {
  const payload = typeof params === 'string' ? { text: params } : params;
  // Stable local session for recommendation diversity across refreshes
  let sessionId = payload.session_id;
  if (!sessionId) {
    try {
      sessionId = localStorage.getItem('moodflix_session_id');
      if (!sessionId) {
        sessionId = `sess_${Math.random().toString(36).slice(2)}_${Date.now()}`;
        localStorage.setItem('moodflix_session_id', sessionId);
      }
    } catch {
      sessionId = 'default';
    }
  }
  const response = await api.post('/recommend', {
    text: payload.text,
    recommendation_mode: payload.mode || payload.recommendation_mode || 'Match My Mood',
    top_k: payload.topK || payload.top_k || 10,
    language: payload.language || 'Any Language',
    streaming_platform: payload.streaming_platform || payload.platform || 'Any Platform',
    media_type: payload.media_type || payload.type || 'All Types',
    min_year: payload.min_year || null,
    max_year: payload.max_year || null,
    session_id: sessionId,
  });
  return response.data;
};

export const getMovies = async (search = '', genre = '', language = '') => {
  const response = await api.get('/movies', {
    params: { search, genre, language },
  });
  return response.data;
};

export const getMovieById = async (id) => {
  const response = await api.get(`/movies/${id}`);
  return response.data;
};

export const getFavorites = async () => {
  const response = await api.get('/favorites');
  return response.data;
};

export const addFavorite = async (movieId) => {
  const response = await api.post('/favorites', { movie_id: movieId });
  return response.data;
};

export const removeFavorite = async (movieId) => {
  const response = await api.delete(`/favorites/${movieId}`);
  return response.data;
};

export const getWatched = async () => {
  const response = await api.get('/watched');
  return response.data;
};

export const addWatched = async (movieId) => {
  const response = await api.post('/watched', { movie_id: movieId });
  return response.data;
};

export const removeWatched = async (movieId) => {
  const response = await api.delete(`/watched/${movieId}`);
  return response.data;
};

export const getHidden = async () => {
  const response = await api.get('/hidden');
  return response.data;
};

export const addHidden = async (movieId) => {
  const response = await api.post('/hidden', { movie_id: movieId });
  return response.data;
};

export const removeHidden = async (movieId) => {
  const response = await api.delete(`/hidden/${movieId}`);
  return response.data;
};

export const getMoodHistory = async () => {
  const response = await api.get('/history');
  return response.data;
};

export default api;
