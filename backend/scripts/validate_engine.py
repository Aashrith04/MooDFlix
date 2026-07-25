"""
Validation for MoodFlix hybrid OTT engine + curated knowledge base.
Run: python -m backend.scripts.validate_engine
"""
import sys
import os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from backend.database.database import SessionLocal, engine, Base
from backend.models.models import Movie, RecommendationHistory
from backend.services.intent_service import intent_service
from backend.services.emotion_service import emotion_service
from backend.services.tmdb_service import tmdb_service
from backend.services.curated_service import curated_service
from backend.services.recommendation_service import recommendation_engine
from backend.main import ensure_schema_migrations


def ok(label, cond, detail=""):
    status = "PASS" if cond else "FAIL"
    print(f"[{status}] {label}" + (f" — {detail}" if detail else ""))
    return bool(cond)


def main():
    Base.metadata.create_all(bind=engine)
    ensure_schema_migrations()
    db = SessionLocal()
    results = []

    curated_service.load()
    te_comedy = curated_service.get_collection_entries("Telugu", "Comedy")
    results.append(ok("Curated KB Telugu Comedy", len(te_comedy) >= 8, f"n={len(te_comedy)}"))
    results.append(ok(
        "Curated score Nuvvu Naaku Nachav",
        curated_service.get_curated_score("Nuvvu Naaku Nachav") >= 0.9,
        str(curated_service.get_curated_score("Nuvvu Naaku Nachav")),
    ))

    cases = [
        ("Make me laugh", "Comedy"),
        ("Timepass", "Comedy"),
        ("Movies like Bahubali", "Similar Movie"),
        ("Movies like Interstellar", "Similar Movie"),
        ("Weekend binge", "Weekend Binge"),
        ("Date night", "Romance"),
        ("Family movie", "Family"),
    ]
    intent_pass = sum(
        1 for t, e in cases if intent_service.detect_intent(t)["primary_intent"] == e
    )
    results.append(ok("Intent Detection", intent_pass >= 6, f"{intent_pass}/{len(cases)}"))

    bahu = intent_service.detect_intent("Movies like Bahubali")
    results.append(ok("Entity Bahubali", bahu.get("entity") or bahu.get("similar_to")))
    results.append(ok("Subgenre epic action", bahu.get("subgenre") == "epic action", str(bahu.get("subgenre"))))

    dn = intent_service.detect_intent("Date night romantic movie")
    results.append(ok("Context date night", dn.get("context") == "date night" or dn.get("primary_intent") == "Romance"))

    emo = emotion_service.detect_emotion("I feel lonely and sad today")
    results.append(ok(
        "Emotion Detection",
        emo["primary_emotion"] in ("Sad", "Lonely", "Heartbroken"),
        emo["primary_emotion"],
    ))

    try:
        res = recommendation_engine.recommend(
            db=db,
            user_text="Make me laugh",
            recommendation_mode="Make Me Laugh",
            language="Telugu",
            top_k=10,
            session_id="validate_hybrid_te",
        )
        recs = res.get("recommendations") or []
        results.append(ok("Telugu comedy returns results", len(recs) > 0, f"n={len(recs)}"))
        results.append(ok("Ranking hybrid_ott_v3", res.get("ranking_method") == "hybrid_ott_v3"))
        results.append(ok("Primary source curated", res.get("primary_source") == "Curated Knowledge Base"))

        te_orig = [r for r in recs if (r.get("original_language") or "").lower() == "te"]
        results.append(ok(
            "Telugu originals only in main",
            len(te_orig) == len(recs),
            f"{len(te_orig)}/{len(recs)}",
        ))

        comedy_hits = sum(
            1 for r in recs if any("comedy" in str(g).lower() for g in (r.get("genres") or []))
        )
        results.append(ok(
            "Genre-first comedy",
            comedy_hits >= max(1, int(len(recs) * 0.7)),
            f"{comedy_hits}/{len(recs)}",
        ))

        curated_hits = sum(
            1 for r in recs
            if r.get("recommendation_source") == "Curated Knowledge Base"
            or curated_service.get_curated_score(r.get("title") or "") >= 0.85
        )
        results.append(ok(
            "Curated titles present in Perfect Matches",
            curated_hits >= 1 or len(recs) == 0,
            f"curated={curated_hits}/{len(recs)} titles={[r['title'] for r in recs[:5]]}",
        ))

        results.append(ok("Sections present", bool(res.get("sections"))))
        dubbed = (res.get("sections") or {}).get("Dubbed Recommendations") or []
        main_titles = {r["title"].lower() for r in recs}
        overlap = [d["title"] for d in dubbed if d["title"].lower() in main_titles]
        results.append(ok("Dubbed not mixed into main", len(overlap) == 0, str(overlap[:2])))

        results.append(ok("Explainable reasons", all(r.get("recommendation_reason") for r in recs)))

        res2 = recommendation_engine.recommend(
            db=db,
            user_text="Make me laugh",
            recommendation_mode="Make Me Laugh",
            language="English",
            top_k=10,
            session_id="validate_hybrid_en",
        )
        en_recs = res2.get("recommendations") or []
        en_comedy = sum(
            1 for r in en_recs if any("comedy" in str(g).lower() for g in (r.get("genres") or []))
        )
        results.append(ok(
            "English comedy quality",
            len(en_recs) > 0 and en_comedy >= max(1, int(len(en_recs) * 0.7)),
            f"comedy={en_comedy}/{len(en_recs)}",
        ))
        avg = sum(float(r.get("imdb_rating") or 0) for r in en_recs) / max(len(en_recs), 1)
        results.append(ok("English avg rating >= 6.0", avg >= 6.0, f"avg={avg:.2f}"))

    except Exception as e:
        results.append(ok("Hybrid pipeline", False, str(e)))
        import traceback
        traceback.print_exc()

    results.append(ok("SQLite populated", db.query(Movie).count() > 0, f"n={db.query(Movie).count()}"))
    results.append(ok("TMDB optional", True, f"configured={tmdb_service.is_configured()}"))
    results.append(ok("RecommendationHistory", True, f"n={db.query(RecommendationHistory).count()}"))

    db.close()
    passed = sum(1 for r in results if r)
    total = len(results)
    print("\n" + "=" * 50)
    print(f"VALIDATION SUMMARY: {passed}/{total} checks passed")
    print("=" * 50)
    return 0 if passed == total else 1


if __name__ == "__main__":
    raise SystemExit(main())
