"""
Agent 2 — QA Scenario Generation
Converts UX flows into detailed QA Manual Test Scenarios.
"""

from __future__ import annotations

import json
import os
from typing import Any

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_core.output_parsers import JsonOutputParser
from langchain_openai import ChatOpenAI

from src.prompts import AGENT_2_SCENARIOS
from src.schemas import Agent2Input, Agent2Output


def _extract_json(text: str) -> str:
    """Strip markdown code fences and return raw JSON string."""
    text = text.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        if lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        text = "\n".join(lines)
    return text


def _build_prompt(input_data: Agent2Input) -> str:
    """Build the prompt string from template."""
    prompt = AGENT_2_SCENARIOS

    # Prefer raw markdown text from Agent 1
    flows_text = input_data.normalized_flows_text

    # Fallback to structured flows if no raw text
    if not flows_text and input_data.flows:
        flows_text = "\n".join(
            f"\n--- Flow: {f.name} ---\n{f.description}\nSteps: {f.steps}\nActors: {f.actors}\nEdge Cases: {f.edge_cases}"
            for f in input_data.flows
        )

    context_parts = [
        f"\n\n--- FEATURE NAME ---\n{input_data.feature_name}",
        f"\n\n--- NORMALIZED FLOWS (from Agent 1) ---\n{flows_text}",
    ]

    return prompt + "\n".join(context_parts)


def _get_llm(model: str | None = None) -> ChatOpenAI:
    """Create the LLM instance."""
    model_name = model or os.getenv("DEFAULT_MODEL", "kr/claude-sonnet-4.5")
    api_base = os.getenv("OPENAI_API_BASE")
    return ChatOpenAI(
        model=model_name,
        temperature=0.3,
        api_key=os.getenv("OPENAI_API_KEY", ""),
        base_url=api_base if api_base else None,
    )


async def run_agent_2(input_data: Agent2Input, model: str | None = None) -> str:
    """
    Run Agent 2: Generate QA scenarios from UX flows.
    Returns raw Markdown text (AGENT_2_OUT.md format).
    """
    prompt_text = _build_prompt(input_data)
    llm = _get_llm(model)

    messages = [
        SystemMessage(content=prompt_text),
        HumanMessage(content="Respond with Markdown text only. Do NOT wrap in code fences."),
    ]

    response = await llm.ainvoke(messages)
    return _extract_json(response.content)


async def stream_agent_2(
    input_data: Agent2Input,
    model: str | None = None,
) -> Any:
    """Stream Agent 2 output token by token."""
    prompt_text = _build_prompt(input_data)
    llm = _get_llm(model)

    messages = [
        SystemMessage(content=prompt_text),
        HumanMessage(content="Respond with Markdown text only. Do NOT wrap in code fences."),
    ]

    accumulated = ""
    async for chunk in llm.astream(messages):
        if chunk.content:
            accumulated += chunk.content
            yield {
                "event": "progress",
                "data": {"step": "agent_2", "token": chunk.content},
            }

    yield {
        "event": "completed",
        "data": {"markdown": _extract_json(accumulated)},
    }
