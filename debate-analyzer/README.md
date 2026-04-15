# 🧠 DebateScope — NLP Debate Analyzer

An AI-powered platform that analyzes Reddit debate threads using NLP.
Extracts arguments, scores debaters, filters noise, detects stance, and summarizes debates.

---

## 🏗 Architecture

```
debate-analyzer/
├── nlp-service/        # Python FastAPI — core NLP engine
│   ├── main.py
│   ├── requirements.txt
│   ├── routes/
│   │   ├── reddit.py   # PRAW Reddit fetcher
│   │   ├── analyze.py  # Full NLP pipeline
│   │   └── summarize.py# BART + LexRank summarization
│   └── utils/
│       └── nlp_core.py # spaCy, BERT, TF-IDF, sentence-transformers
│
├── api-gateway/        # Node.js Express — orchestration layer
│   └── src/
│       ├── index.js
│       └── routes/debate.js
│
└── frontend/           # React + Vite — UI
    └── src/
        ├── pages/      # Home, Results
        └── components/ # StatsBar, ArgumentCard, CommentCard, SummaryPanel
```

---

## ⚙️ Prerequisites

| Tool        | Version     | Install |
|-------------|-------------|---------|
| Python      | 3.10+       | python.org |
| Node.js     | 18+         | nodejs.org |
| pip         | latest      | comes with Python |
| npm         | latest      | comes with Node.js |

---

## 🔑 Step 1 — Reddit API Credentials

1. Go to https://www.reddit.com/prefs/apps
2. Click **"Create App"** → choose **"script"**
3. Fill in name: `DebateScope`, redirect: `http://localhost:8080`
4. Copy your **client_id** (under app name) and **client_secret**

---

## 🐍 Step 2 — Set Up NLP Service (Python)

```bash
# Navigate to NLP service
cd debate-analyzer/nlp-service

# Create virtual environment
python -m venv venv

# Activate it
# macOS/Linux:
source venv/bin/activate
# Windows:
venv\Scripts\activate

# Install all dependencies
pip install -r requirements.txt

# Download spaCy English model
python -m spacy download en_core_web_sm

# Download NLTK data
python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords')"
```

### Configure environment:
```bash
cp .env.example .env
```

Edit `.env`:
```env
REDDIT_CLIENT_ID=your_client_id_here
REDDIT_CLIENT_SECRET=your_client_secret_here
REDDIT_USER_AGENT=DebateScope/1.0 by YourRedditUsername
NLP_SERVICE_PORT=8000
```

### Start the NLP service:
```bash
python main.py
```
✅ NLP service runs on http://localhost:8000

> **Note:** First startup downloads BART (~1.6GB) and sentence-transformer (~90MB) models.
> This takes 5–10 minutes on first run. Subsequent starts are instant.

---

## 🟢 Step 3 — Set Up API Gateway (Node.js)

```bash
# New terminal
cd debate-analyzer/api-gateway

npm install

cp .env.example .env
# .env is pre-configured, no changes needed

npm run dev
```
✅ API Gateway runs on http://localhost:4000

---

## ⚛️ Step 4 — Set Up Frontend (React)

```bash
# New terminal
cd debate-analyzer/frontend

npm install

npm run dev
```
✅ Frontend runs on http://localhost:5173

---

## 🚀 Usage

1. Open http://localhost:5173
2. Paste any Reddit thread URL, e.g.:
   `https://www.reddit.com/r/technology/comments/abc123/some_debate_thread/`
3. Adjust max comments (50–500)
4. Click **ANALYZE DEBATE**
5. Wait ~30–60 seconds for full NLP pipeline
6. Explore 4 tabs: Overview · Arguments · Comments · Summary

---

## 🧪 NLP Pipeline (What Happens Under the Hood)

```
Reddit URL
    │
    ▼
[PRAW] Fetch thread + flatten comment tree
    │
    ▼
[Noise Filter] Remove low-info comments
  - Length < 20 chars
  - Word count < 5
  - Regex pattern match (lol, same, agreed...)
  - Alpha ratio < 40%
    │
    ▼
[spaCy] Argument Extraction
  - Dependency parsing (SVO triples)
  - Claim marker detection (because, therefore, evidence...)
  - Named entity recognition
  - Statistics/number detection
    │
    ▼
[DistilBERT] Sentiment + Stance Detection
  - Positive / Negative sentiment
  - Pro / Con / Neutral stance via keyword analysis
    │
    ▼
[Multi-factor Scoring] Debate Score (0-100)
  - Argument strength (40%)
  - Evidence presence (20%)
  - Upvote signal log-normalized (20%)
  - Sentiment confidence (10%)
  - Length quality (10%)
    │
    ▼
[Sentence-BERT + TF-IDF] Key Argument Clustering
  - Embed all arguments with all-MiniLM-L6-v2
  - Deduplicate via cosine similarity (>0.82 threshold)
  - Rank unique args by TF-IDF importance
    │
    ▼
[LexRank] Extractive Summarization (sumy)
[BART] Abstractive Summarization (facebook/bart-large-cnn)
    │
    ▼
JSON Response → React UI
```

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| `PRAW` auth error | Double-check `.env` Reddit credentials |
| BART download stuck | Check internet; model is ~1.6GB |
| `spacy` model not found | Run `python -m spacy download en_core_web_sm` |
| Port 8000 in use | Kill process: `lsof -ti:8000 \| xargs kill` |
| Port 4000 in use | Kill process: `lsof -ti:4000 \| xargs kill` |
| Slow analysis | Reduce max comments to 50–100 |
| `torch` install fails | Use Python 3.10 or 3.11 specifically |

---

## 📦 Key Dependencies

### Python (NLP Service)
| Package | Purpose |
|---------|---------|
| `fastapi` | REST API framework |
| `spacy` | NLP pipeline, dependency parsing |
| `transformers` | DistilBERT sentiment, BART summarization |
| `sentence-transformers` | Semantic embeddings (MiniLM) |
| `scikit-learn` | TF-IDF vectorizer, cosine similarity |
| `sumy` | LexRank extractive summarization |
| `praw` | Reddit API client |

### Node.js (Gateway)
| Package | Purpose |
|---------|---------|
| `express` | HTTP server |
| `axios` | Proxy calls to NLP service |
| `express-rate-limit` | Abuse protection |

### React (Frontend)
| Package | Purpose |
|---------|---------|
| `recharts` | Pie chart, radial charts |
| `framer-motion` | Animations |
| `lucide-react` | Icons |
| `react-router-dom` | Client-side routing |
| `tailwindcss` | Utility CSS |

---

## 🗺 Planned Enhancements
- [ ] PostgreSQL persistence (save past analyses)
- [ ] Real-time WebSocket progress updates
- [ ] Argument graph visualization (D3.js)
- [ ] Cross-thread comparison
- [ ] Export to PDF report
- [ ] Fine-tuned stance detection model (replace keyword heuristics)
