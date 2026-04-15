from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uvicorn
from dotenv import load_dotenv
import os

load_dotenv()

from routes.reddit import router as reddit_router
from routes.analyze import router as analyze_router
from routes.summarize import router as summarize_router

app = FastAPI(
    title="Debate Analyzer NLP Service",
    description="NLP microservice for debate analysis, argument extraction, scoring and summarization",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://localhost:4000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(reddit_router, prefix="/reddit", tags=["Reddit"])
app.include_router(analyze_router, prefix="/analyze", tags=["Analysis"])
app.include_router(summarize_router, prefix="/summarize", tags=["Summarization"])

@app.get("/")
async def root():
    return {"status": "NLP Service running", "version": "1.0.0"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
