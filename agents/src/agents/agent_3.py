"""
Agent 3 — Automation Code Generation
Converts QA Manual Test Scenarios into automation YAML code.
"""

from __future__ import annotations

import json
import os
import logging
from typing import Any, AsyncGenerator

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_core.output_parsers import JsonOutputParser
from langchain_openai import ChatOpenAI

from src.prompts import AGENT_3_AUTOMATION
from src.schemas import Agent3Input, Agent3Output, AutomationFile

logger = logging.getLogger(__name__)


def _get_llm(model: str | None = None) -> ChatOpenAI:
    """Create the LLM instance."""
    model_name = model or os.getenv("DEFAULT_MODEL", "kr/claude-sonnet-4.5")
    api_base = os.getenv("OPENAI_API_BASE")
    return ChatOpenAI(
        model=model_name,
        temperature=0.1,  # Lower temperature for code generation
        api_key=os.getenv("OPENAI_API_KEY", ""),
        base_url=api_base if api_base else None,
    )


async def run_agent_3(input_data: Agent3Input, model: str | None = None) -> Agent3Output:
    """
    Run Agent 3: Generate Automation YAMLs from QA Scenarios.
    Processes scenarios one by one to ensure accuracy and prevent overflow.
    """
    llm = _get_llm(model)
    parser = JsonOutputParser(pydantic_object=Agent3Output)
    
    all_yaml_files = []
    
    # Process structured scenarios
    if input_data.scenarios:
        logger.info(f"Agent 3: Processing {len(input_data.scenarios)} scenarios sequentially.")
        for i, scenario in enumerate(input_data.scenarios):
            logger.info(f"Agent 3: Converting scenario {i+1}/{len(input_data.scenarios)}: {scenario.name}")
            
            messages = [
                SystemMessage(content=AGENT_3_AUTOMATION),
                HumanMessage(content=(
                    f"Feature: {input_data.feature_name}\n"
                    f"Framework: {input_data.framework}\n"
                    f"UI Description Context: {input_data.ui_description}\n"
                    f"Scenario to convert: {json.dumps(scenario.model_dump(), indent=2)}"
                ))
            ]
            
            try:
                response = await llm.ainvoke(messages)
                chunk_data = parser.parse(response.content)
                if "yaml_files" in chunk_data:
                    for f in chunk_data["yaml_files"]:
                        all_yaml_files.append(AutomationFile(**f))
            except Exception as e:
                logger.error(f"Error converting scenario {scenario.id}: {e}")
                continue
    else:
        # Fallback for raw text
        logger.warning("Agent 3: No structured scenarios provided. Falling back to single-turn processing.")
        messages = [
            SystemMessage(content=AGENT_3_AUTOMATION),
            HumanMessage(content=(
                f"Feature: {input_data.feature_name}\n"
                f"UI Context: {input_data.ui_description}\n"
                f"Test Scenarios Text: {input_data.test_scenarios_text}"
            ))
        ]
        response = await llm.ainvoke(messages)
        chunk_data = parser.parse(response.content)
        if "yaml_files" in chunk_data:
            for f in chunk_data["yaml_files"]:
                all_yaml_files.append(AutomationFile(**f))

    return Agent3Output(
        yaml_files=all_yaml_files,
        summary=f"Successfully generated {len(all_yaml_files)} automation scripts for {input_data.feature_name}."
    )


async def stream_agent_3(
    input_data: Agent3Input,
    model: str | None = None,
) -> AsyncGenerator[dict[str, Any], None]:
    """
    Stream Agent 3 progress scenario-by-scenario.
    """
    llm = _get_llm(model)
    
    if not input_data.scenarios:
        messages = [
            SystemMessage(content=AGENT_3_AUTOMATION),
            HumanMessage(content=f"Scenarios: {input_data.test_scenarios_text}")
        ]
        async for chunk in llm.astream(messages):
            yield {"event": "progress", "data": {"token": chunk.content}}
        return

    total = len(input_data.scenarios)
    for i, scenario in enumerate(input_data.scenarios):
        yield {
            "event": "progress",
            "data": {"status": f"Converting scenario {i+1}/{total}", "percentage": int((i/total)*100)}
        }
        
        messages = [
            SystemMessage(content=AGENT_3_AUTOMATION),
            HumanMessage(content=f"Scenario: {json.dumps(scenario.model_dump())}\nUI: {input_data.ui_description}")
        ]
        
        response = await llm.ainvoke(messages)
        # Assuming we just yield individual completed files
        yield {
            "event": "progress",
            "data": {"scenario_id": scenario.id, "result": response.content}
        }

    yield {"event": "completed", "data": {"done": True}}
