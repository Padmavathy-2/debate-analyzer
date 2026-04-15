import spacy
import re
import math
from collections import Counter
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer
from transformers import pipeline
import numpy as np

# ─── Model Loading ────────────────────────────────────────────────────────────
nlp = spacy.load("en_core_web_sm")
embedder = SentenceTransformer("all-MiniLM-L6-v2")
sentiment_pipeline = pipeline(
    "sentiment-analysis",
    model="distilbert-base-uncased-finetuned-sst-2-english",
    truncation=True,
    max_length=512
)

# ─── Noise Filtering ──────────────────────────────────────────────────────────
NOISE_PATTERNS = [
    r"^\s*(lol|lmao|haha|rofl|xd|kek|based|cringe|this|same|agreed|yep|nope|ok|okay|true|facts|indeed|absolutely|exactly|fr|ngl|imo|tbh)\s*[.!?]*\s*$",
    r"^[^a-zA-Z]*$",
    r"^\s*[+\-]?\d+\s*$",
]

def is_noise(text: str, min_words: int = 5, min_chars: int = 20) -> bool:
    """Filter out low-quality, non-substantive comments."""
    text = text.strip()
    if len(text) < min_chars:
        return True
    word_count = len(text.split())
    if word_count < min_words:
        return True
    for pattern in NOISE_PATTERNS:
        if re.match(pattern, text, re.IGNORECASE):
            return True
    # Filter mostly punctuation/emoji
    alpha_ratio = sum(c.isalpha() for c in text) / max(len(text), 1)
    if alpha_ratio < 0.4:
        return True
    return False

# ─── Argument Extraction ─────────────────────────────────────────────────────
CLAIM_MARKERS = [
    "because", "therefore", "thus", "hence", "since", "as a result",
    "consequently", "it follows", "this means", "which means", "proves",
    "shows", "demonstrates", "evidence", "research", "studies show",
    "according to", "data shows", "in fact", "clearly", "obviously",
    "i believe", "i think", "my point is", "the reason", "the fact is"
]

def extract_arguments(text: str) -> list[dict]:
    """Extract argumentative sentences using spaCy + heuristics."""
    doc = nlp(text)
    arguments = []
    
    for sent in doc.sents:
        sent_text = sent.text.strip()
        if len(sent_text.split()) < 5:
            continue
        
        sent_lower = sent_text.lower()
        has_claim_marker = any(marker in sent_lower for marker in CLAIM_MARKERS)
        
        # Check for named entities (adds credibility signal)
        has_entity = len([ent for ent in sent.ents if ent.label_ in ["ORG", "PERSON", "GPE", "NORP", "PRODUCT", "EVENT"]]) > 0
        
        # Check for numbers/statistics
        has_stats = bool(re.search(r'\d+(\.\d+)?%?|\$[\d,.]+', sent_text))
        
        # Dependency parse: look for subject-verb-object patterns
        has_svo = any(
            token.dep_ in ["nsubj", "nsubjpass"] and token.head.pos_ == "VERB"
            for token in sent
        )
        
        strength = sum([
            has_claim_marker * 2,
            has_entity * 1.5,
            has_stats * 2,
            has_svo * 1,
        ])
        
        if strength > 0 or has_svo:
            arguments.append({
                "text": sent_text,
                "strength": round(min(strength / 5.0, 1.0), 3),
                "has_evidence": has_stats or has_entity,
                "has_claim_marker": has_claim_marker,
            })
    
    return arguments

# ─── Sentiment & Stance ───────────────────────────────────────────────────────
def analyze_sentiment(text: str) -> dict:
    """Detect sentiment and debate stance."""
    truncated = text[:512]
    result = sentiment_pipeline(truncated)[0]
    
    # Map to debate stance
    stance_keywords = {
        "pro": ["agree", "support", "correct", "right", "yes", "exactly", "true", "valid"],
        "con": ["disagree", "wrong", "incorrect", "no", "false", "invalid", "but", "however", "actually"],
        "neutral": ["maybe", "perhaps", "could", "might", "depends", "it's complicated"]
    }
    
    text_lower = text.lower()
    stance_scores = {
        stance: sum(1 for kw in keywords if kw in text_lower)
        for stance, keywords in stance_keywords.items()
    }
    detected_stance = max(stance_scores, key=stance_scores.get)
    
    return {
        "sentiment": result["label"].lower(),
        "sentiment_score": round(result["score"], 3),
        "stance": detected_stance,
    }

# ─── Debate Scoring ───────────────────────────────────────────────────────────
def score_comment(comment: dict, arguments: list[dict], sentiment: dict) -> float:
    """
    Multi-factor NLP-based debate scoring (0-100).
    Factors: argument strength, evidence, upvotes, sentiment confidence, length quality
    """
    body = comment.get("body", "")
    score = comment.get("score", 0)
    
    # Argument quality (40%)
    arg_score = np.mean([a["strength"] for a in arguments]) if arguments else 0
    argument_factor = arg_score * 40
    
    # Evidence presence (20%)
    evidence_count = sum(1 for a in arguments if a["has_evidence"])
    evidence_factor = min(evidence_count / max(len(arguments), 1), 1.0) * 20
    
    # Social signal - upvotes normalized (20%)
    upvote_factor = min(math.log1p(max(score, 0)) / math.log1p(1000), 1.0) * 20
    
    # Sentiment confidence (10%)
    sentiment_factor = sentiment["sentiment_score"] * 10
    
    # Length quality: not too short, not too long (10%)
    words = len(body.split())
    length_score = 1.0 if 30 <= words <= 300 else max(0, 1 - abs(words - 150) / 300)
    length_factor = length_score * 10
    
    total = argument_factor + evidence_factor + upvote_factor + sentiment_factor + length_factor
    return round(min(total, 100), 2)

# ─── Key Argument Clustering ──────────────────────────────────────────────────
def extract_key_arguments(all_arguments: list[str], top_n: int = 8) -> list[dict]:
    """
    Use TF-IDF + sentence embeddings to cluster and surface key arguments.
    Deduplicates near-identical points using cosine similarity.
    """
    if not all_arguments:
        return []
    
    # Deduplicate using sentence embeddings
    embeddings = embedder.encode(all_arguments)
    unique_args = []
    used_indices = set()
    
    for i, (arg, emb) in enumerate(zip(all_arguments, embeddings)):
        if i in used_indices:
            continue
        unique_args.append({"text": arg, "embedding": emb, "index": i})
        
        # Mark similar ones as used
        for j in range(i + 1, len(embeddings)):
            if j not in used_indices:
                sim = cosine_similarity([emb], [embeddings[j]])[0][0]
                if sim > 0.82:
                    used_indices.add(j)
    
    # Score unique args by TF-IDF importance
    texts = [a["text"] for a in unique_args]
    if len(texts) < 2:
        return [{"text": t, "importance": 1.0} for t in texts[:top_n]]
    
    vectorizer = TfidfVectorizer(stop_words="english", max_features=500)
    tfidf_matrix = vectorizer.fit_transform(texts)
    scores = np.array(tfidf_matrix.sum(axis=1)).flatten()
    
    ranked = sorted(
        zip(texts, scores.tolist()),
        key=lambda x: x[1],
        reverse=True
    )
    
    return [
        {"text": text, "importance": round(float(score) / max(scores), 3)}
        for text, score in ranked[:top_n]
    ]
