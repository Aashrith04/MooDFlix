import logging
import numpy as np
from typing import List, Dict, Tuple

logger = logging.getLogger(__name__)

SUPPORTED_EMOTIONS = [
    "Happy", "Sad", "Lonely", "Angry", "Fear", 
    "Stress", "Anxious", "Excited", "Heartbroken", 
    "Bored", "Confused", "Neutral"
]

EMOTION_DESCRIPTIONS = {
    "Happy": "feeling joyful, cheerful, delighted, glad, content, full of energy and positive vibes",
    "Sad": "feeling down, depressed, gloomy, sorrowful, unhappy, crying, blue, heavy heart",
    "Lonely": "feeling isolated, alone, rejected, abandoned, craving connection and company",
    "Angry": "feeling furious, irritated, annoyed, enraged, upset, mad, outraged",
    "Fear": "feeling scared, terrified, frightened, horrified, afraid, danger",
    "Stress": "feeling overwhelmed, pressure, burnout, exhausted, overloaded, frantic",
    "Anxious": "feeling nervous, worried, uneasy, panic, apprehensive, tense, jittery",
    "Excited": "feeling thrilled, enthusiastic, eager, hyped, ecstatic, pumped up",
    "Heartbroken": "feeling shattered, grieving a lost love, betrayed, painful breakup, romantic heartache",
    "Bored": "feeling dull, uninterested, stagnant, tired of routine, nothing to do",
    "Confused": "feeling lost, uncertain, puzzled, mixed feelings, conflicted, indecisive",
    "Neutral": "feeling calm, balanced, normal, standard day, clear state of mind"
}

class EmotionService:
    def __init__(self):
        self._st_model = None
        self._emotion_embeddings = {}
        self._initialized = False

    def _initialize(self):
        if self._initialized:
            return
        
        try:
            from backend.services.model_loader import get_shared_st_model
            logger.info("Loading SentenceTransformer for emotion detection...")
            self._st_model = get_shared_st_model()
            
            if self._st_model is None:
                raise RuntimeError("Shared ST model unavailable")

            # Precompute emotion archetype embeddings
            descriptions = [EMOTION_DESCRIPTIONS[e] for e in SUPPORTED_EMOTIONS]
            try:
                import torch
                with torch.no_grad():
                    embeddings = self._st_model.encode(descriptions, show_progress_bar=False)
            except ImportError:
                embeddings = self._st_model.encode(descriptions, show_progress_bar=False)
            
            for idx, emotion in enumerate(SUPPORTED_EMOTIONS):
                self._emotion_embeddings[emotion] = embeddings[idx]
                
            self._initialized = True
            logger.info("EmotionService initialized successfully with SentenceTransformer.")
        except Exception as e:
            logger.warning(f"Could not load SentenceTransformer: {e}. Falling back to rule-enhanced semantic lexicon.")
            self._initialized = True

    def detect_emotion(self, text: str) -> Dict:
        text_clean = text.strip().lower()
        if not text_clean:
            return {
                "text": text,
                "primary_emotion": "Neutral",
                "confidence": 1.0,
                "emotions": [{"emotion": "Neutral", "score": 1.0}]
            }

        self._initialize()

        if self._st_model is not None and self._emotion_embeddings:
            try:
                try:
                    import torch
                    with torch.no_grad():
                        input_emb = self._st_model.encode([text], show_progress_bar=False)[0]
                except ImportError:
                    input_emb = self._st_model.encode([text], show_progress_bar=False)[0]
                
                scores = []
                for emotion, emb in self._emotion_embeddings.items():
                    # Cosine similarity
                    sim = float(np.dot(input_emb, emb) / (np.linalg.norm(input_emb) * np.linalg.norm(emb)))
                    # Normalize similarity into probability-like score (0-1 range)
                    score = max(0.0, min(1.0, (sim + 1.0) / 2.0))
                    scores.append((emotion, score))

                # Softmax normalization across top scores for clean confidence calculation
                scores_array = np.array([s[1] for s in scores])
                exp_scores = np.exp(scores_array * 5.0) # Temperature scaling
                probs = exp_scores / np.sum(exp_scores)

                results = []
                for idx, (emotion, raw_score) in enumerate(scores):
                    results.append({"emotion": emotion, "score": round(float(probs[idx]), 3)})

                results.sort(key=lambda x: x["score"], reverse=True)

                primary = results[0]["emotion"]
                top_prob = results[0]["score"]
                second_prob = results[1]["score"] if len(results) > 1 else 0.05
                margin = top_prob - second_prob

                # Relative confidence normalization scale (0.82 to 0.98)
                normalized_conf = round(min(0.98, max(0.82, 0.72 + (top_prob * 0.4) + (margin * 0.3))), 2)

                return {
                    "text": text,
                    "primary_emotion": primary,
                    "confidence": float(normalized_conf),
                    "emotions": results
                }

            except Exception as e:
                logger.error(f"Error in SentenceTransformer inference: {e}")

        # Fallback dictionary lexicon matcher if model fails
        scores_dict = {e: 0.05 for e in SUPPORTED_EMOTIONS}
        for emotion, desc in EMOTION_DESCRIPTIONS.items():
            keywords = desc.split()
            for kw in keywords:
                if len(kw) > 3 and kw.lower() in text_clean:
                    scores_dict[emotion] += 0.3

        total = sum(scores_dict.values())
        results = [{"emotion": k, "score": round(v / total, 3)} for k, v in scores_dict.items()]
        results.sort(key=lambda x: x["score"], reverse=True)

        return {
            "text": text,
            "primary_emotion": results[0]["emotion"],
            "confidence": results[0]["score"],
            "emotions": results
        }

# Global singleton
emotion_service = EmotionService()
