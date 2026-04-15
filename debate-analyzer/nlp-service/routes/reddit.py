from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import praw
import os
import re
from typing import Optional

router = APIRouter()

class RedditURLRequest(BaseModel):
    url: str
    max_comments: Optional[int] = 200

def get_reddit_client():
    return praw.Reddit(
        client_id=os.getenv("REDDIT_CLIENT_ID"),
        client_secret=os.getenv("REDDIT_CLIENT_SECRET"),
        user_agent=os.getenv("REDDIT_USER_AGENT", "DebateAnalyzer/1.0"),
    )

def extract_thread_id(url: str) -> str:
    patterns = [
        r"reddit\.com/r/\w+/comments/(\w+)",
        r"redd\.it/(\w+)",
    ]
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return match.group(1)
    raise ValueError("Invalid Reddit URL format")

def flatten_comments(comments, depth=0, max_depth=5) -> list:
    """Recursively flatten comment tree with depth tracking."""
    result = []
    for comment in comments:
        if hasattr(comment, "body") and comment.body not in ["[deleted]", "[removed]"]:
            result.append({
                "id": comment.id,
                "body": comment.body,
                "author": str(comment.author) if comment.author else "[deleted]",
                "score": comment.score,
                "depth": depth,
                "parent_id": comment.parent_id,
                "created_utc": comment.created_utc,
                "permalink": f"https://reddit.com{comment.permalink}" if hasattr(comment, 'permalink') else ""
            })
            if depth < max_depth and hasattr(comment, "replies"):
                result.extend(flatten_comments(comment.replies, depth + 1, max_depth))
    return result

@router.post("/fetch")
async def fetch_reddit_thread(request: RedditURLRequest):
    try:
        thread_id = extract_thread_id(request.url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    try:
        reddit = get_reddit_client()
        submission = reddit.submission(id=thread_id)
        submission.comments.replace_more(limit=10)

        comments = flatten_comments(submission.comments.list()[:request.max_comments])

        return {
            "thread_id": thread_id,
            "title": submission.title,
            "selftext": submission.selftext,
            "subreddit": str(submission.subreddit),
            "author": str(submission.author) if submission.author else "[deleted]",
            "score": submission.score,
            "upvote_ratio": submission.upvote_ratio,
            "num_comments": submission.num_comments,
            "url": submission.url,
            "created_utc": submission.created_utc,
            "comments": comments,
            "fetched_count": len(comments)
        }
    except praw.exceptions.PRAWException as e:
        raise HTTPException(status_code=500, detail=f"Reddit API error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")
