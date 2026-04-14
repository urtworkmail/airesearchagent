import os
import asyncio
import json
from typing import AsyncGenerator
from datetime import datetime

from dotenv import load_dotenv
load_dotenv()

from openai import AsyncOpenAI

AGENT_SYSTEM_PROMPT = """You are an elite AI Research Agent. Your job is to conduct thorough, structured research on any topic.

You operate in phases:
1. PLANNING: Break down the research topic into key questions
2. SEARCHING: Simulate finding relevant information (structured knowledge retrieval)
3. ANALYZING: Deep analysis of findings
4. SYNTHESIZING: Create comprehensive, well-structured reports

Always respond with accurate, well-cited information. Structure your output clearly.
Format reports in markdown with sections, bullet points, and key insights highlighted."""

DEPTH_CONFIGS = {
    "quick": {"questions": 3, "sources": 3, "tokens": 800},
    "standard": {"questions": 5, "sources": 6, "tokens": 1500},
    "deep": {"questions": 8, "sources": 10, "tokens": 2500},
}

# Groq models - free tier
MODEL_FAST = "llama-3.1-8b-instant" # for planning, search, analysis, chat
MODEL_SMART = "llama-3.3-70b-versatile" # for final report

class ResearchAgent:
    def __init__(self):
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise RuntimeError("GROQ_API_KEY not found in.env")
        if not api_key.startswith("gsk_"):
            raise RuntimeError("GROQ_API_KEY looks invalid - should start with gsk_")

        self.client = AsyncOpenAI(
            api_key=api_key,
            base_url="https://api.groq.com/openai/v1"
        )

    async def research(self, topic: str, depth: str = "standard", focus_areas: list = []) -> AsyncGenerator[dict, None]:
        config = DEPTH_CONFIGS.get(depth, DEPTH_CONFIGS["standard"])

        yield {"phase": "planning", "status": "active", "message": f"🧠 Analyzing research topic: **{topic}**", "progress": 5}
        await asyncio.sleep(0.5)

        questions = await self._generate_questions(topic, config["questions"], focus_areas)

        yield {"phase": "planning", "status": "complete", "message": "Research plan created", "data": {"questions": questions}, "progress": 15}

        all_findings = []
        for i, question in enumerate(questions):
            yield {"phase": "searching", "status": "active", "message": f"🔍 Researching: {question}", "progress": 15 + (i * (40 // len(questions)))}
            await asyncio.sleep(0.3)

            finding = await self._search_and_find(question, topic)
            all_findings.append({"question": question, "finding": finding})

            yield {"phase": "searching", "status": "found", "message": f"✅ Found information for: {question}", "data": {"finding": finding[:200] + "..."}, "progress": 20 + (i * (35 // len(questions)))}

        yield {"phase": "analyzing", "status": "active", "message": "🔬 Cross-referencing and analyzing all findings...", "progress": 60}
        await asyncio.sleep(0.5)

        analysis = await self._analyze_findings(topic, all_findings)

        yield {"phase": "analyzing", "status": "complete", "message": "Analysis complete", "progress": 75}

        yield {"phase": "synthesizing", "status": "active", "message": "📝 Generating comprehensive report...", "progress": 80}

        report = await self._generate_report(topic, all_findings, analysis, config)

        yield {"phase": "complete", "status": "complete", "message": "✨ Research complete!", "data": {"report": report, "questions": questions, "findings_count": len(all_findings), "timestamp": datetime.now().isoformat(), "topic": topic, "depth": depth}, "progress": 100}

    async def _generate_questions(self, topic: str, count: int, focus_areas: list) -> list:
        focus_str = f"\nFocus especially on: {', '.join(focus_areas)}" if focus_areas else ""

        response = await self.client.chat.completions.create(
            model=MODEL_FAST,
            messages=[
                {"role": "system", "content": "You are a research planning expert. Generate specific, insightful research questions."},
                {"role": "user", "content": f"Generate exactly {count} key research questions for the topic: '{topic}'{focus_str}\n\nReturn ONLY a JSON array of question strings, nothing else."}
            ],
            max_tokens=500,
            temperature=0.7
        )

        try:
            content = response.choices[0].message.content.strip()
            if "```" in content:
                content = content.split("```")[1]
                if content.startswith("json"):
                    content = content[4:]
            return json.loads(content)
        except:
            return [f"What are the key aspects of {topic}?" for _ in range(count)]

    async def _search_and_find(self, question: str, topic: str) -> str:
        response = await self.client.chat.completions.create(
            model=MODEL_FAST,
            messages=[
                {"role": "system", "content": AGENT_SYSTEM_PROMPT},
                {"role": "user", "content": f"Research question: {question}\nContext: This is part of a broader study on '{topic}'\n\nProvide detailed, accurate information to answer this question. Include specific facts, statistics where relevant, and cite reasoning clearly."}
            ],
            max_tokens=600,
            temperature=0.3
        )
        return response.choices[0].message.content

    async def _analyze_findings(self, topic: str, findings: list) -> str:
        findings_text = "\n\n".join([f"Q: {f['question']}\nA: {f['finding']}" for f in findings])

        response = await self.client.chat.completions.create(
            model=MODEL_FAST,
            messages=[
                {"role": "system", "content": "You are an expert analyst. Identify patterns, contradictions, key insights, and gaps in research findings."},
                {"role": "user", "content": f"Topic: {topic}\n\nFindings:\n{findings_text}\n\nProvide a concise meta-analysis: key themes, important patterns, critical insights, and any gaps or contradictions found."}
            ],
            max_tokens=800,
            temperature=0.4
        )
        return response.choices[0].message.content

    async def _generate_report(self, topic: str, findings: list, analysis: str, config: dict) -> str:
        findings_text = "\n\n".join([f"**Q: {f['question']}**\n{f['finding']}" for f in findings])

        response = await self.client.chat.completions.create(
            model=MODEL_SMART,
            messages=[
                {"role": "system", "content": AGENT_SYSTEM_PROMPT},
                {"role": "user", "content": f"""Create a comprehensive research report on: **{topic}**

Research Findings:
{findings_text}

Meta-Analysis:
{analysis}

Generate a well-structured markdown report with:
1. Executive Summary (3-4 sentences)
2. Key Findings (organized by theme)
3. Detailed Analysis
4. Implications & Applications
5. Conclusion
6. Key Takeaways (bullet points)

Make it professional, insightful, and genuinely useful. Use markdown formatting."""}
            ],
            max_tokens=config["tokens"],
            temperature=0.5
        )
        return response.choices[0].message.content

    async def chat(self, message: str, context: str) -> str:
        response = await self.client.chat.completions.create(
            model=MODEL_FAST,
            messages=[
                {"role": "system", "content": f"You are an AI assistant helping users understand a research report. Here is the report context:\n\n{context}\n\nAnswer questions about this report accurately and helpfully."},
                {"role": "user", "content": message}
            ],
            max_tokens=500,
            temperature=0.5
        )
        return response.choices[0].message.content