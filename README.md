# 🔍 Unbiased AI Toolkit

> Cutting through spin, propaganda, and algorithmic bias — powered by Google Cloud AI.

## Quick Start

```bash
cp .env.example .env
# Fill in all values, then:

# Backend
cd backend && python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Frontend (new terminal)
cd frontend && npm install && npm start
```

## Modules
| Module | Route | Description |
|---|---|---|
| Bias Decoder | `/bias` | Deconstructs framing + scores objectivity |
| Audit Log Analyzer | `/audit` | Flags discriminatory patterns in AI decisions |
| Debate Arena | `/debate` | Finds counter-arguments to biased claims |
| Policy Recommender | `/policy` | Recommends ethical policies with precedents |
| Common Ground | `/common-ground` | Extracts shared values across ideologies |
| Realtime News Feed | `/news` | Live news scored for bias via Gemini |

See full docs in `README_FULL.md`.
