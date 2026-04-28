from __future__ import annotations

import asyncio

from test_e2e import build_agent1_input
from test_e2e import _extract_markdown_from_completed
from src.agents.agent_1 import run_agent_1
from src.agents.agent_2 import run_agent_2
from src.agents.agent_3 import run_agent_3
from src.schemas import Agent1Input, Agent2Input, Agent3Input, UXFlow
from tests.support.pipeline_helpers import (
    EXPECTED_DIR,
    assert_agent2_contract,
    assert_agent3_contract,
    assert_required_documents,
    build_agent2_responses,
    build_agent3_responses,
    load_expected_json,
    load_fixture_documents,
    read_text_if_exists,
    SequentialLLM,
)


def test_pipeline_fixture_contract_rejects_missing_user_flow():
    try:
        assert_required_documents("missing_user_flow", ("PRD.md", "USER_FLOW.md"))
    except AssertionError as error:
        assert "USER_FLOW.md" in str(error)
    else:
        raise AssertionError("Fixture contract should fail when USER_FLOW.md is missing")


def test_e2e_completed_payload_extracts_agent_1_raw_markdown():
    assert _extract_markdown_from_completed({"raw_markdown": "## Flow 1 Login"}) == "## Flow 1 Login"


def test_pipeline_happy_path_matches_golden_outputs(monkeypatch):
    docs = load_fixture_documents("expense_tracker_happy")
    expected_agent1 = load_expected_json("agent1", "happy.json")
    expected_agent2 = load_expected_json("agent2", "happy.json")
    expected_agent3 = load_expected_json("agent3", "happy.json")

    monkeypatch.setattr(
        "src.agents.agent_1._get_llm",
        lambda _model=None: SequentialLLM(
            [read_text_if_exists(EXPECTED_DIR / "agent1" / "happy_raw.md")]
        ),
    )

    agent1_output = asyncio.run(
        run_agent_1(
            Agent1Input(raw_text=build_agent1_input(docs["PRD"], docs["USER_FLOW"])),
        )
    )
    assert agent1_output.model_dump() == expected_agent1

    monkeypatch.setattr(
        "src.agents.agent_2._get_llm",
        lambda _model=None: SequentialLLM(build_agent2_responses(expected_agent2)),
    )
    agent2_output = asyncio.run(
        run_agent_2(
            Agent2Input(
                feature_name="Transaction Management",
                flows=[UXFlow(**flow) for flow in expected_agent1["flows"]],
            )
        )
    )
    assert agent2_output.model_dump() == {
        key: expected_agent2[key] for key in ("feature_name", "scenarios", "markdown")
    }
    assert_agent2_contract(agent2_output.model_dump()["scenarios"])

    agent3_responses = build_agent3_responses(expected_agent3)
    monkeypatch.setattr(
        "src.agents.agent_3._get_llm",
        lambda _model=None: SequentialLLM(
            [agent3_responses[scenario["id"]] for scenario in expected_agent2["scenarios"]]
        ),
    )
    agent3_output = asyncio.run(
        run_agent_3(
            Agent3Input(
                feature_name="Transaction Management",
                scenarios=agent2_output.scenarios,
                ui_description=docs["UI_DESCRIPTION"],
                framework="appium",
            )
        )
    )
    assert agent3_output.model_dump() == expected_agent3
    assert_agent3_contract(agent3_output.model_dump()["yaml_files"])
