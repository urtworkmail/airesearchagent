# 🤖 AI Research Agent

An autonomous AI research agent that plans, searches, analyzes, and synthesizes comprehensive research reports in real-time.

## Tech Stack

- **Backend**: Python + FastAPI + OpenAI GPT-4o (Agentic workflow)
- **Frontend**: React 18 + Custom CSS
- **AI**: OpenAI API (GPT-4o for reports, GPT-4o-mini for tasks)
- **Streaming**: Server-Sent Events (SSE) for real-time agent updates

## Features

- 🧠 **Agentic 4-Phase Workflow**: Planning → Searching → Analyzing → Synthesizing
- 📊 **Real-time Progress**: Watch the agent work step-by-step
- 🎯 **Depth Control**: Quick / Standard / Deep Dive modes
- 💬 **Chat with Report**: Ask follow-up questions about your research
- 📥 **Export**: Download as Markdown file

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
# Add your OpenAI API key to .env
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 2. Frontend

```bash
cd frontend
npm install
npm start
```

App runs at: http://localhost:3000

## Project Structure

```
ai-research-agent/
├── backend/
│   ├── main.py          # FastAPI app with streaming endpoints
│   ├── agent.py         # Core research agent logic
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/ResearchAgent.js  # Main UI
    │   ├── App.js
    │   └── styles.css
    └── package.json
```

## API Endpoints

- `POST /research/stream` - Stream research progress (SSE)
- `POST /chat` - Chat with generated report
- `GET /health` - Health check