from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import asyncio
from concurrent.futures import ThreadPoolExecutor

from utils.nlp_core import (
    is_noise,
    extract_arguments,
    analyze_sentiment,
    score_comment,
    extract_key_arguments,
)

router = APIRouter()
executor = ThreadPoolExecutor(max_workers=4)

class Comment(BaseModel):
    id: str
    body: str
    author: str
    score: int
    depth: int
    parent_id: Optional[str] = None
    created_utc: Optional[float] = None

class AnalyzeRequest(BaseModel):
    thread_id: str
    title: str
    comments: List[Comment]
    min_comment_score: Optional[int] = -10

def process_comment(comment: dict) -> Optional[dict]:
    """Full NLP pipeline for a single comment."""
    body = comment.get("body", "")

    # Step 1: Noise filter
    if is_noise(body):
        return None

    # Step 2: Extract arguments
    arguments = extract_arguments(body)

    # Step 3: Sentiment & stance
    sentiment = analyze_sentiment(body)

    # Step 4: Score
    debate_score = score_comment(comment, arguments, sentiment)

    return {
        "id": comment["id"],
        "author": comment["author"],
        "body": body,
        "score": comment["score"],
        "depth": comment["depth"],
        "parent_id": comment.get("parent_id"),
        "arguments": arguments,
        "sentiment": sentiment["sentiment"],
        "sentiment_score": sentiment["sentiment_score"],
        "stance": sentiment["stance"],
        "debate_score": debate_score,
        "word_count": len(body.split()),
        "has_evidence": any(a["has_evidence"] for a in arguments),
    }

@router.post("/thread")
async def analyze_thread(request: AnalyzeRequest):
    try:
        comments_data = [c.dict() for c in request.comments]

        # Filter by minimum Reddit score
        filtered = [
            c for c in comments_data
            if c.get("score", 0) >= request.min_comment_score
        ]

        # Run NLP pipeline (thread pool to avoid blocking event loop)
        loop = asyncio.get_event_loop()
        tasks = [
            loop.run_in_executor(executor, process_comment, c)
            for c in filtered
        ]
        results = await asyncio.gather(*tasks)

        # Remove None (noise-filtered)
        analyzed = [r for r in results if r is not None]
        noise_count = len(filtered) - len(analyzed)

        # Extract all arguments for key argument clustering
        all_arg_texts = [
            arg["text"]
            for comment in analyzed
            for arg in comment["arguments"]
            if arg["strength"] > 0.2
        ]

        key_arguments = extract_key_arguments(all_arg_texts, top_n=8)

        # Side distribution
        pro_comments = [c for c in analyzed if c["stance"] == "pro"]
        con_comments = [c for c in analyzed if c["stance"] == "con"]
        neutral_comments = [c for c in analyzed if c["stance"] == "neutral"]

        # Top scored comments
        top_comments = sorted(analyzed, key=lambda x: x["debate_score"], reverse=True)[:10]

        # Avg debate score
        avg_score = round(
            sum(c["debate_score"] for c in analyzed) / max(len(analyzed), 1), 2
        )

        return {
            "thread_id": request.thread_id,
            "title": request.title,
            "stats": {
                "total_fetched": len(comments_data),
                "after_score_filter": len(filtered),
                "noise_filtered": noise_count,
                "analyzed": len(analyzed),
                "noise_ratio": round(noise_count / max(len(filtered), 1), 3),
                "avg_debate_score": avg_score,
                "pro_count": len(pro_comments),
                "con_count": len(con_comments),
                "neutral_count": len(neutral_comments),
                "evidence_rich_count": sum(1 for c in analyzed if c["has_evidence"]),
            },
            "key_arguments": key_arguments,
            "top_comments": top_comments,
            "all_analyzed": analyzed,
            "stance_breakdown": {
                "pro": len(pro_comments),
                "con": len(con_comments),
                "neutral": len(neutral_comments),
            }
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
