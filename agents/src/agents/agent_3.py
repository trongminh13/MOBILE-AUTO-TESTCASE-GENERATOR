"""
Agent 3 — Automation Code Generation
Converts QA Manual Test Scenarios into automation YAML code.
"""

from __future__ import annotations

import json
import os
from typing import Any

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_core.output_parsers import JsonOutputParser
from langchain_openai import ChatOpenAI

from src.prompts import AGENT_3_AUTOMATION
from src.schemas import Agent3Input, Agent3Output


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


def _build_prompt(input_data: Agent3Input) -> str:
    """Build the prompt string from template."""
    prompt = AGENT_3_AUTOMATION

    # Prefer raw markdown text from Agent 2
    scenarios_text = input_data.test_scenarios_text

    # Fallback to structured scenarios if no raw text
    if not scenarios_text and input_data.scenarios_by_flow:
        scenarios_text = "\n".join(
            f"\n--- Flow: {flow_name} ---\n"
            + "\n".join(
                f"Scenario: {s.scenario_name} | Priority: {s.priority}\n"
                f"Preconditions: {s.preconditions}\n"
                f"Steps: {[f'{st.step_number}. {st.action} -> {st.expected_result}' for st in s.steps]}"
                for s in scenarios
            )
            for flow_name, scenarios in input_data.scenarios_by_flow.items()
        )

    context_parts = [
        f"\n\n--- FRAMEWORK ---\n{input_data.framework}",
    ]
    if input_data.ui_description:
        context_parts.append(f"\n\n--- UI DESCRIPTION ---\n{input_data.ui_description}")
    context_parts.append(f"\n\n--- TEST SCENARIOS ---\n{scenarios_text}")

    return prompt + "\n".join(context_parts)


def _get_llm(model: str | None = None) -> ChatOpenAI:
    """Create the LLM instance."""
    model_name = model or os.getenv("DEFAULT_MODEL", "kr/claude-sonnet-4.5")
    api_base = os.getenv("OPENAI_API_BASE")
    return ChatOpenAI(
        model=model_name,
        temperature=0.1,
        api_key=os.getenv("OPENAI_API_KEY", ""),
        base_url=api_base if api_base else None,
    )


async def run_agent_3(input_data: Agent3Input, model: str | None = None) -> str:
    """
    Run Agent 3: Generate automation YAML from test scenarios.
    Returns raw Markdown text (AGENT_3_OUT.md format).
    """
    prompt_text = _build_prompt(input_data)
    llm = _get_llm(model)

    messages = [
        SystemMessage(content=prompt_text),
        HumanMessage(content="Respond with Markdown text only. Do NOT wrap in code fences."),
    ]

    response = await llm.ainvoke(messages)
    return _extract_json(response.content)


async def stream_agent_3(
    input_data: Agent3Input,
    model: str | None = None,
) -> Any:
    """Stream Agent 3 output token by token."""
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
                "data": {"step": "agent_3", "token": chunk.content},
            }

    yield {
        "event": "completed",
        "data": {"markdown": _extract_json(accumulated)},
    }
