# MoodFlix AI — Recommendation Engine Deep Dive

Instead of relying on rigid, hardcoded `if-else` rules, MoodFlix AI utilizes **Natural Language Processing (NLP)** and **High-Dimensional Vector Embeddings**.

---

## Technical Pipeline

```
[ User Text Input ] 
       │
       ▼
[ Emotion Classifier ] ──► Detects Emotion (e.g. Lonely, 91%)
       │
       ▼
[ Sentence Embeddings ] ──► Encodes User Prompt + Strategy Context into 384D Vector
       │
       ▼
[ Cosine Similarity ] ──► Computes Cosine Distance against Movie Metadata Corpus
       │
       ▼
[ Strategy Mode Boost ] ──► Applies mode logic (Match My Mood, Cheer Me Up, Inspire Me, etc.)
       │
       ▼
[ Top-K Ranked Output ] ──► Returns Movies with AI-Generated Explanations
```

---

## Strategy Modes

1. **Match My Mood**:
   - Directly mirrors the user's emotional state.
   - Ideal when users want empathetic, atmospheric cinema that reflects their current feelings.

2. **Cheer Me Up**:
   - Filters and ranks feel-good, uplifting, comforting, and hilarious movies.
   - Ideal for turning around negative emotional states (Sad, Lonely, Heartbroken, Stressed).

3. **Inspire Me**:
   - Prioritizes motivational stories of perseverance, ambition, triumph over adversity, and life breakthroughs.

4. **Make Me Laugh**:
   - Focuses on pure comedy, witty humor, and lighthearted entertainment.

5. **Surprise Me**:
   - Introduces unexpected high-rated gems across diverse cinematic genres.

---

## Embedding Model

- **Model**: `all-MiniLM-L6-v2` via `sentence-transformers`
- **Dimensions**: 384
- **Similarity Metric**: Cosine Similarity:
  $$ \text{Similarity}(A, B) = \frac{A \cdot B}{\|A\| \|B\|} $$
