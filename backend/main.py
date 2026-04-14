from dotenv import load_dotenv
load_dotenv() # must be first

import os
import json
import asyncio
from typing import AsyncGenerator
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from agent import ResearchAgent

app = FastAPI(title="AI Research Agent API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ResearchRequest(BaseModel):
    topic: str
    depth: str = "standard"  # quick, standard, deep
    focus_areas: list[str] = []

class ChatRequest(BaseModel):
    message: str
    session_id: str
    report_context: str = ""

@app.get("/")
async def root():
    return {"status": "AI Research Agent is running", "version": "1.0.0"}

@app.post("/research/stream")
async def research_stream(request: ResearchRequest):
    """Stream research progress as Server-Sent Events"""
    
    async def generate():
        agent = ResearchAgent()
        async for event in agent.research(
            topic=request.topic,
            depth=request.depth,
            focus_areas=request.focus_areas
        ):
            yield f"data: {json.dumps(event)}\n\n"
            await asyncio.sleep(0.01)
    
    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        }
    )

@app.post("/chat")
async def chat_with_report(request: ChatRequest):
    """Chat with the generated report"""
    agent = ResearchAgent()
    response = await agent.chat(
        message=request.message,
        context=request.report_context
    )
    return {"response": response, "session_id": request.session_id}

@app.get("/health")
async def health():
    return {"status": "healthy"}
