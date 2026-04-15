from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from transformers import pipeline
from sumy.parsers.plaintext import PlaintextParser
from sumy.nlp.tokenizers import Tokenizer
from sumy.summarizers.lsa import LsaSummarizer
from sumy.summarizers.lex_rank import LexRankSummarizer
import nltk
import re

nltk.download("punkt", quiet=True)
nltk.download("punkt_tab", quiet=True)
nltk.download("stopwords", quiet=True)

router = APIRouter()

# Abstractive summarizer (BART)
abstractive_summarizer = pipeline(
    "summarization",
    model="facebook/bart-large-cnn",
    truncation=True,
)

class SummarizeRequest(BaseModel):
    title: str
    key_arguments: List[dict]
    top_comments: List[dict]
    stats: dict
    stance_breakdown: Optional[dict] = None

def extractive_summary(text: str, sentence_count: int = 5) -> str:
    """LexRank extractive summarization via sumy."""
    parser = PlaintextParser.from_string(text, Tokenizer("english"))
    summarizer = LexRankSummarizer()
    summary = summarizer(parser.document, sentence_count)
    return " ".join(str(s) for s in summary)

def abstractive_summary(text: str, max_len: int = 180, min_len: int = 60) -> str:
    """BART abstractive summarization."""
    # Truncate input to model max
    truncated = text[:1024]
    result = abstractive_summarizer(
        truncated,
        max_length=max_len,
        min_length=min_len,
        do_sample=False
    )
    return result[0]["summary_text"]

@router.post("/thread")
async def summarize_thread(request: SummarizeRequest):
    try:
        # Build corpus from top comments + key arguments
        comment_texts = [c["body"] for c in request.top_comments if c.get("body")]
        arg_texts = [a["text"] for a in request.key_arguments if a.get("text")]

        full_corpus = " ".join(arg_texts + comment_texts)

        if not full_corpus.strip():
            raise HTTPException(status_code=400, detail="No text to summarize")

        # 1. Extractive summary (fast, faithful)
        extractive = extractive_summary(full_corpus, sentence_count=5)

        # 2. Abstractive summary (BART - more readable)
        abstractive = abstractive_summary(full_corpus[:1024])

        # 3. Pro/Con summary
        stats = request.stats
        stance = request.stance_breakdown or {}
        total = max(stats.get("analyzed", 1), 1)

        pro_pct = round(stance.get("pro", 0) / total * 100, 1)
        con_pct = round(stance.get("con", 0) / total * 100, 1)
        neutral_pct = round(stance.get("neutral", 0) / total * 100, 1)

        # 4. Key themes (noun chunks from key arguments)
        from utils.nlp_core import nlp
        themes = set()
        for arg in arg_texts[:5]:
            doc = nlp(arg)
            for chunk in doc.noun_chunks:
                if len(chunk.text.split()) >= 2:
                    themes.add(chunk.text.lower().strip())
        top_themes = list(themes)[:8]

        return {
            "title": request.title,
            "extractive_summary": extractive,
            "abstractive_summary": abstractive,
            "debate_overview": {
                "total_analyzed": stats.get("analyzed", 0),
                "noise_filtered": stats.get("noise_filtered", 0),
                "avg_debate_score": stats.get("avg_debate_score", 0),
                "evidence_rich": stats.get("evidence_rich_count", 0),
                "pro_percentage": pro_pct,
                "con_percentage": con_pct,
                "neutral_percentage": neutral_pct,
                "dominant_stance": max(stance, key=stance.get) if stance else "neutral",
            },
            "key_themes": top_themes,
            "key_arguments_count": len(request.key_arguments),
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Summarization failed: {str(e)}")
