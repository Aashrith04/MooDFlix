"""
Hybrid intent / genre / language detection for MoodFlix recommendations.

Priority: keyword rules first, then SentenceTransformer semantic fallback.
"""
import logging
import re
from typing import Dict, List, Optional, Tuple

import numpy as np

from backend.services.tmdb_service import LANGUAGE_MAP

logger = logging.getLogger(__name__)

# Intent labels used by the recommendation engine
INTENT_LABELS = [
    "Comedy",
    "Feel Good",
    "Drama",
    "Romance",
    "Mystery",
    "Sci-Fi",
    "Thriller",
    "Action",
    "Adventure",
    "Fantasy",
    "Sports",
    "Crime",
    "War",
    "Family",
    "Biography",
    "Horror",
    "Similar Movie",
    "Weekend Binge",
    "Underrated",
    "Oscar Winners",
    "Cult Classics",
    "Recent Releases",
    "General",
]

# Keyword patterns → intent (checked in order; first match wins for primary)
INTENT_KEYWORD_RULES: List[Tuple[str, List[str]]] = [
    ("Similar Movie", [r"movies?\s+like\s+", r"similar\s+to\s+", r"films?\s+like\s+"]),
    ("Oscar Winners", [r"oscar", r"academy\s+award", r"award[- ]winning"]),
    ("Cult Classics", [r"cult\s+classic", r"cult\s+film", r"underground\s+classic"]),
    ("Underrated", [r"underrated", r"hidden\s+gem", r"sleeper\s+hit", r"under[- ]appreciated"]),
    ("Weekend Binge", [r"weekend\s+binge", r"binge[- ]watch", r"marathon", r"all[- ]nighter"]),
    ("Recent Releases", [r"recent\s+(action|comedy|movie|film|release)", r"latest\s+(movie|film|release)", r"new\s+release"]),
    ("Comedy", [
        r"make\s+me\s+laugh", r"funny\s+movie", r"comedy", r"timepass", r"hilarious",
        r"laugh\s+out\s+loud", r"lol\b", r"entertainer", r"humou?r"
    ]),
    ("Feel Good", [r"feel[- ]?good", r"uplifting", r"heartwarming", r"warm\s+fuzzy"]),
    ("Drama", [r"i\s+want\s+to\s+cry", r"make\s+me\s+cry", r"tearjerker", r"emotional\s+drama", r"\bcry\b"]),
    ("Romance", [r"romantic", r"romance", r"love\s+story", r"date\s+night"]),
    ("Mystery", [r"twist\s+ending", r"mind[- ]?blowing", r"plot\s+twist", r"mystery", r"whodunit"]),
    ("Sci-Fi", [r"sci[- ]?fi", r"science\s+fiction", r"space\s+opera", r"futuristic"]),
    ("Thriller", [r"thriller", r"suspense", r"edge\s+of\s+(the\s+)?seat"]),
    ("Action", [r"action\s+movie", r"\baction\b", r"mass\s+movie", r"mass\s+entertainer", r"fight\s+scene"]),
    ("Adventure", [r"adventure", r"quest", r"journey\s+movie"]),
    ("Fantasy", [r"fantasy", r"magic", r"mythical", r"dragon"]),
    ("Sports", [r"sports?\s+movie", r"cricket", r"football\s+movie", r"boxing", r"athlete"]),
    ("Crime", [r"crime\s+movie", r"heist", r"gangster", r"mafia", r"\bcrime\b"]),
    ("War", [r"war\s+movie", r"battlefield", r"world\s+war", r"\bwar\b"]),
    ("Family", [r"family\s+movie", r"kids?\s+movie", r"children", r"family[- ]friendly"]),
    ("Biography", [r"motivational", r"biopic", r"biography", r"based\s+on\s+(a\s+)?true\s+story", r"inspire\s+me"]),
    ("Horror", [r"horror", r"scary", r"ghost", r"haunted", r"terrify"]),
]

# Intent → TMDB-aligned genres (multi-genre allowed)
INTENT_TO_GENRES: Dict[str, List[str]] = {
    "Comedy": ["Comedy"],
    "Feel Good": ["Comedy", "Family", "Romance", "Drama"],
    "Drama": ["Drama"],
    "Romance": ["Romance", "Drama"],
    "Mystery": ["Mystery", "Thriller"],
    "Sci-Fi": ["Science Fiction", "Adventure"],
    "Thriller": ["Thriller", "Mystery"],
    "Action": ["Action", "Adventure", "Thriller"],
    "Adventure": ["Adventure", "Action"],
    "Fantasy": ["Fantasy", "Adventure"],
    "Sports": ["Drama", "Documentary"],
    "Crime": ["Crime", "Thriller", "Drama"],
    "War": ["War", "Drama", "History"],
    "Family": ["Family", "Animation", "Comedy"],
    "Biography": ["History", "Drama"],
    "Horror": ["Horror", "Thriller"],
    "Weekend Binge": ["Action", "Comedy", "Thriller", "Adventure"],
    "Underrated": ["Drama", "Thriller", "Comedy"],
    "Oscar Winners": ["Drama", "History", "Biography"],
    "Cult Classics": ["Science Fiction", "Horror", "Comedy", "Thriller"],
    "Recent Releases": [],
    "Similar Movie": [],
    "General": [],
}

# Subgenre / context keyword maps
SUBGENRE_RULES: List[Tuple[str, List[str]]] = [
    ("epic action", [r"bahubali", r"baahubali", r"epic\s+action", r"mass\s+movie", r"period\s+action"]),
    ("space sci-fi", [r"interstellar", r"space", r"astronaut", r"cosmos"]),
    ("mind-bending", [r"mind[- ]?blowing", r"inception", r"twist\s+ending", r"mind[- ]?bender"]),
    ("romantic comedy", [r"rom[- ]?com", r"romantic\s+comedy"]),
    ("dark comedy", [r"dark\s+comedy", r"black\s+comedy"]),
    ("buddy comedy", [r"buddy\s+comedy", r"bromance"]),
    ("crime comedy", [r"crime\s+comedy", r"heist\s+comedy"]),
    ("family entertainer", [r"family\s+entertainer", r"wholesome"]),
    ("spy thriller", [r"spy", r"espionage", r"agent"]),
    ("horror comedy", [r"horror\s+comedy", r"scary\s+funny"]),
]

CONTEXT_RULES: List[Tuple[str, List[str]]] = [
    ("weekend binge", [r"weekend", r"binge", r"marathon"]),
    ("date night", [r"date\s+night", r"with\s+(my\s+)?(girlfriend|boyfriend|partner|wife|husband)"]),
    ("family time", [r"with\s+(my\s+)?(kids?|family|children)", r"family\s+night"]),
    ("timepass", [r"timepass", r"time\s+pass", r"casual\s+watch", r"something\s+light"]),
    ("late night", [r"late\s+night", r"can't\s+sleep", r"insomnia"]),
    ("party", [r"party", r"friends\s+over", r"group\s+watch"]),
]

# Standalone genre keywords (independent of intent)
GENRE_KEYWORD_MAP: Dict[str, List[str]] = {
    "Comedy": ["comedy", "funny", "hilarious", "timepass"],
    "Drama": ["drama", "emotional", "tearjerker"],
    "Romance": ["romance", "romantic", "love story"],
    "Action": ["action", "mass movie", "fight"],
    "Adventure": ["adventure"],
    "Fantasy": ["fantasy"],
    "Thriller": ["thriller", "suspense"],
    "Mystery": ["mystery", "twist"],
    "Science Fiction": ["sci-fi", "science fiction", "scifi"],
    "Horror": ["horror", "scary"],
    "Crime": ["crime", "heist", "gangster"],
    "War": ["war"],
    "Family": ["family", "kids"],
    "Animation": ["animation", "anime", "cartoon"],
    "Documentary": ["documentary", "docs"],
    "History": ["historical", "history", "biopic", "biography"],
    "Music": ["musical", "music"],
    "Western": ["western"],
}

INTENT_SEMANTIC_DESCRIPTIONS = {
    "Comedy": "funny hilarious comedy movies that make me laugh hard",
    "Feel Good": "feel good uplifting heartwarming positive movies",
    "Drama": "emotional dramatic movies that make me cry",
    "Romance": "romantic love story date night movies",
    "Mystery": "mystery twist ending mind blowing plot movies",
    "Sci-Fi": "science fiction space futuristic mind bending movies",
    "Thriller": "suspenseful thriller edge of seat movies",
    "Action": "high octane action mass entertainer fight movies",
    "Adventure": "epic adventure journey quest movies",
    "Fantasy": "magical fantasy mythical world movies",
    "Sports": "inspiring sports athlete competition movies",
    "Crime": "crime heist gangster underworld movies",
    "War": "war battlefield military historical movies",
    "Family": "family friendly kids wholesome movies",
    "Biography": "motivational biography true story biopic movies",
    "Horror": "scary horror ghost supernatural movies",
    "Weekend Binge": "binge worthy entertaining weekend marathon movies",
    "Underrated": "underrated hidden gem overlooked brilliant movies",
    "Oscar Winners": "oscar winning academy award prestige movies",
    "Cult Classics": "cult classic iconic underground fan favorite movies",
    "Recent Releases": "latest recent new release movies",
    "Similar Movie": "movies similar to a specific film",
    "General": "good highly rated entertaining movies",
}


class IntentService:
    def __init__(self):
        self._st_model = None
        self._intent_embeddings = {}
        self._initialized = False

    def _initialize(self):
        if self._initialized:
            return
        try:
            from backend.services.model_loader import get_shared_st_model
            logger.info("Loading SentenceTransformer for intent detection...")
            self._st_model = get_shared_st_model()
            if self._st_model is None:
                raise RuntimeError("Shared ST model unavailable")
            labels = list(INTENT_SEMANTIC_DESCRIPTIONS.keys())
            texts = [INTENT_SEMANTIC_DESCRIPTIONS[l] for l in labels]
            try:
                import torch
                with torch.no_grad():
                    embeddings = self._st_model.encode(texts, show_progress_bar=False)
            except ImportError:
                embeddings = self._st_model.encode(texts, show_progress_bar=False)
            for idx, label in enumerate(labels):
                self._intent_embeddings[label] = embeddings[idx]
            self._initialized = True
            logger.info("IntentService initialized with semantic embeddings.")
        except Exception as e:
            logger.warning(f"IntentService semantic init failed, keyword-only mode: {e}")
            self._initialized = True

    def detect_similar_title(self, text: str) -> Optional[str]:
        """Extract reference title from 'movies like X' style prompts."""
        patterns = [
            r"movies?\s+like\s+(.+?)(?:\?|$|\.|!|,)",
            r"films?\s+like\s+(.+?)(?:\?|$|\.|!|,)",
            r"similar\s+to\s+(.+?)(?:\?|$|\.|!|,)",
        ]
        for pat in patterns:
            m = re.search(pat, text, flags=re.IGNORECASE)
            if m:
                title = m.group(1).strip(" \"'`")
                # Trim trailing filler words
                title = re.sub(r"\s+(please|now|tonight|today)$", "", title, flags=re.IGNORECASE).strip()
                if len(title) >= 2:
                    return title
        return None

    def detect_language_from_text(self, text: str) -> Optional[str]:
        """Detect language preference mentioned in free text."""
        text_l = text.lower()
        # Longest names first to avoid partial clashes
        names = sorted(LANGUAGE_MAP.keys(), key=len, reverse=True)
        for name in names:
            if re.search(rf"\b{re.escape(name.lower())}\b", text_l):
                return name
        # Common aliases
        aliases = {
            "tollywood": "Telugu",
            "bollywood": "Hindi",
            "kollywood": "Tamil",
            "mollywood": "Malayalam",
            "sandalwood": "Kannada",
            "hollywood": "Korean",
            "anime": "Japanese",
            "hollywood drama": "Korean",
        }
        for alias, lang in aliases.items():
            if alias in text_l:
                return lang
        return None

    def detect_genres(self, text: str, primary_intent: Optional[str] = None) -> List[str]:
        """Detect one or more genres independently from user text."""
        text_l = text.lower()
        found: List[str] = []
        for genre, keywords in GENRE_KEYWORD_MAP.items():
            for kw in keywords:
                if kw in text_l:
                    if genre not in found:
                        found.append(genre)
                    break

        if primary_intent and primary_intent in INTENT_TO_GENRES:
            for g in INTENT_TO_GENRES[primary_intent]:
                if g and g not in found:
                    found.append(g)

        return found

    def _keyword_intent(self, text: str) -> Optional[Tuple[str, float]]:
        text_l = text.lower()
        for intent, patterns in INTENT_KEYWORD_RULES:
            for pat in patterns:
                if re.search(pat, text_l, flags=re.IGNORECASE):
                    return intent, 0.92
        return None

    def _semantic_intent(self, text: str) -> Tuple[str, float]:
        self._initialize()
        if self._st_model is None or not self._intent_embeddings:
            return "General", 0.7

        try:
            emb = self._st_model.encode([text])[0]
            best_label = "General"
            best_sim = -1.0
            for label, ref in self._intent_embeddings.items():
                sim = float(np.dot(emb, ref) / (np.linalg.norm(emb) * np.linalg.norm(ref) + 1e-9))
                if sim > best_sim:
                    best_sim = sim
                    best_label = label
            # Map similarity (~0.2-0.7) into confidence-ish range
            conf = round(min(0.9, max(0.7, 0.55 + best_sim * 0.45)), 2)
            return best_label, conf
        except Exception as e:
            logger.error(f"Semantic intent detection failed: {e}")
            return "General", 0.7

    def detect_subgenre(self, text: str, similar_to: Optional[str] = None) -> Optional[str]:
        text_l = (text or "").lower()
        for label, patterns in SUBGENRE_RULES:
            for pat in patterns:
                if re.search(pat, text_l, flags=re.IGNORECASE):
                    return label
        # Entity-based subgenre hints
        if similar_to:
            s = similar_to.lower()
            if any(x in s for x in ("bahubali", "baahubali", "rrr", "kgf", "salaar")):
                return "epic action"
            if any(x in s for x in ("interstellar", "inception", "matrix", "arrival")):
                return "mind-bending"
        return None

    def detect_context(self, text: str) -> Optional[str]:
        text_l = (text or "").lower()
        for label, patterns in CONTEXT_RULES:
            for pat in patterns:
                if re.search(pat, text_l, flags=re.IGNORECASE):
                    return label
        return None

    def detect_intent(self, text: str) -> Dict:
        """
        Full understanding package for the hybrid recommendation pipeline.
        Keywords take priority over semantic classification.
        Embeddings are used for intent understanding only — never for movie ranking.
        """
        text = (text or "").strip()
        if not text:
            return {
                "primary_intent": "General",
                "confidence": 0.7,
                "genres": [],
                "subgenre": None,
                "context": None,
                "similar_to": None,
                "entity": None,
                "language_hint": None,
                "source": "default",
            }

        similar_to = self.detect_similar_title(text)
        language_hint = self.detect_language_from_text(text)
        subgenre = self.detect_subgenre(text, similar_to)
        context = self.detect_context(text)

        keyword_hit = self._keyword_intent(text)
        if similar_to and (not keyword_hit or keyword_hit[0] == "Similar Movie"):
            primary = "Similar Movie"
            confidence = 0.95
            source = "keyword"
            # Infer genres from known entities
            if subgenre == "epic action":
                genres_seed = ["Action", "Adventure"]
            elif subgenre == "mind-bending":
                genres_seed = ["Science Fiction", "Mystery"]
            else:
                genres_seed = []
        elif keyword_hit:
            primary, confidence = keyword_hit
            source = "keyword"
            genres_seed = []
        else:
            primary, confidence = self._semantic_intent(text)
            source = "semantic"
            genres_seed = []

        # Context can reinforce intent
        if context == "date night" and primary in ("General", "Feel Good"):
            primary = "Romance"
            confidence = max(confidence, 0.9)
        if context == "timepass" and primary == "General":
            primary = "Comedy"
            confidence = max(confidence, 0.9)
        if context == "weekend binge" and primary == "General":
            primary = "Weekend Binge"
            confidence = max(confidence, 0.9)
        if context == "family time" and primary == "General":
            primary = "Family"
            confidence = max(confidence, 0.9)

        genres = self.detect_genres(text, primary_intent=primary)
        for g in genres_seed:
            if g not in genres:
                genres.insert(0, g)
        if subgenre == "epic action" and "Action" not in genres:
            genres.insert(0, "Action")
        if subgenre == "mind-bending":
            for g in ("Science Fiction", "Mystery"):
                if g not in genres:
                    genres.append(g)

        return {
            "primary_intent": primary,
            "confidence": confidence,
            "genres": genres,
            "subgenre": subgenre,
            "context": context,
            "similar_to": similar_to,
            "entity": similar_to,
            "language_hint": language_hint,
            "source": source,
        }


intent_service = IntentService()
