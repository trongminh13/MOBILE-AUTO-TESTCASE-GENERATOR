"""
LangGraph workflow — Main Pipeline
Connects Agent 1 → Agent 2 → Agent 3 in a state machine graph.
Supports running individual nodes or the full pipeline.
"""

from __future__ import annotations

import json
from typing import Any, TypedDict

from langgraph.graph import END, StateGraph

from src.agents.agent_1 import run_agent_1, stream_agent_1
from src.agents.agent_2 import run_agent_2, stream_agent_2
from src.agents.agent_3 import run_agent_3, stream_agent_3
from src.schemas import (
    Agent1Input,
    Agent1Output,
    Agent2Input,
    Agent2Output,
    Agent3Input,
    Agent3Output,
)


# =============================================================================
# Graph State
# =============================================================================

class PipelineState(TypedDict, total=False):
    """State shared across all nodes in the pipeline."""
    # Input
    session_id: str
    node_target: str  # Which node to run
    context: dict

    # Agent 1 output
    agent_1_result: dict | None
    agent_1_error: str | None

    # Agent 2 output
    agent_2_result: dict | None
    agent_2_error: str | None

    # Agent 3 output
    agent_3_result: dict | None
    agent_3_error: str | None

    # Final result
    final_output: dict | None
    error: str | None


# =============================================================================
# Node Functions
# =============================================================================

async def node_agent_1_extraction(state: PipelineState) -> dict:
    """Run Agent 1: UX Flow Extraction."""
    try:
        ctx = state.get("context", {})
        input_data = Agent1Input(
            raw_text=ctx.get("raw_text", ""),
            prompt_profile=ctx.get("prompt_profile", ""),
            resolutions=[
                {"id": r.get("id", r.get("unknown_text", "")), "answer": r.get("user_feedback", r.get("answer", ""))}
                for r in ctx.get("resolutions", [])
            ],
            previous_result=None,
        )
        result = await run_agent_1(input_data)
        return {"agent_1_result": result.model_dump(), "agent_1_error": None}
    except Exception as e:
        return {"agent_1_result": None, "agent_1_error": str(e)}


async def node_agent_2_scenarios(state: PipelineState) -> dict:
    """Run Agent 2: QA Scenario Generation."""
    try:
        ctx = state.get("context", {})
        agent_1_data = state.get("agent_1_result")

        # If context has flows directly, use them; otherwise get from agent_1_result
        if ctx.get("flows"):
            flows_data = ctx["flows"]
            feature_name = ctx.get("feature_name", "Unknown")
        elif agent_1_data:
            flows_data = agent_1_data.get("flows", [])
            feature_name = ctx.get("feature_name") or "Extracted Feature"
        else:
            raise ValueError("No flows available: run agent_1 first or provide flows in context")

        # Build flows as proper objects for the agent
        from src.schemas import UXFlow
        typed_flows = [UXFlow(**f) if isinstance(f, dict) else f for f in flows_data]

        input_data = Agent2Input(
            feature_name=feature_name,
            flows=typed_flows,
        )
        result = await run_agent_2(input_data)
        return {"agent_2_result": result.model_dump(), "agent_2_error": None}
    except Exception as e:
        import traceback
        return {"agent_2_result": None, "agent_2_error": f"{str(e)}\n{traceback.format_exc()}"}


async def node_agent_3_automation(state: PipelineState) -> dict:
    """Run Agent 3: Automation Code Generation."""
    try:
        ctx = state.get("context", {})
        agent_2_data = state.get("agent_2_result")

        if ctx.get("scenarios"):
            scenarios_data = ctx["scenarios"]
            feature_name = ctx.get("feature_name", "Unknown")
        elif agent_2_data:
            scenarios_data = agent_2_data.get("scenarios", [])
            feature_name = agent_2_data.get("feature_name", "Unknown")
        else:
            raise ValueError("No scenarios available: run agent_2 first or provide scenarios in context")

        from src.schemas import TestScenario
        typed_scenarios = [TestScenario(**s) if isinstance(s, dict) else s for s in scenarios_data]

        input_data = Agent3Input(
            feature_name=feature_name,
            scenarios=typed_scenarios,
            ui_description=ctx.get("ui_description", ""),
            framework=ctx.get("framework", "Mobile Auto Platform"),
        )
        result = await run_agent_3(input_data)
        return {"agent_3_result": result.model_dump(), "agent_3_error": None}
    except Exception as e:
        return {"agent_3_result": None, "agent_3_error": str(e)}


# =============================================================================
# Router: decides which node(s) to run based on node_target
# =============================================================================

def route_target(state: PipelineState) -> str:
    """Route to the appropriate node based on node_target."""
    target = state.get("node_target", "")
    if target == "agent_1_extraction":
        return "agent_1"
    elif target == "agent_2_scenarios":
        return "agent_2"
    elif target == "agent_3_automation":
        return "agent_3"
    return "error"


# =============================================================================
# Build Graph
# =============================================================================

def build_graph():
    """Build and compile the LangGraph workflow."""
    workflow = StateGraph(PipelineState)

    # Add nodes (phải add TRƯỚC khi set edges)
    workflow.add_node("agent_1", node_agent_1_extraction)
    workflow.add_node("agent_2", node_agent_2_scenarios)
    workflow.add_node("agent_3", node_agent_3_automation)
    workflow.add_node("error_node", lambda state: {"error": f"Unknown node_target: {state.get('node_target')}"})

    # Conditional entry point — router trả về tên node để bắt đầu
    workflow.set_conditional_entry_point(
        route_target,
        path_map={
            "agent_1": "agent_1",
            "agent_2": "agent_2",
            "agent_3": "agent_3",
            "error": "error_node",
        },
    )

    # Each node goes to END
    workflow.add_edge("agent_1", END)
    workflow.add_edge("agent_2", END)
    workflow.add_edge("agent_3", END)
    workflow.add_edge("error_node", END)

    return workflow.compile()


# Singleton graph instance
_graph = None


def get_graph():
    """Get or create the compiled graph (singleton)."""
    global _graph
    if _graph is None:
        _graph = build_graph()
    return _graph
