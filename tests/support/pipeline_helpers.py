from __future__ import annotations

import json
from collections import defaultdict
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import yaml


ROOT = Path(__file__).resolve().parents[2]
FIXTURES_DIR = ROOT / "tests" / "fixtures"
DOCUMENTS_DIR = FIXTURES_DIR / "documents"
EXPECTED_DIR = FIXTURES_DIR / "expected"


def load_fixture_documents(name: str) -> dict[str, str]:
    fixture_dir = DOCUMENTS_DIR / name
    return {
        "PRD": read_text_if_exists(fixture_dir / "PRD.md"),
        "USER_FLOW": read_text_if_exists(fixture_dir / "USER_FLOW.md"),
        "UI_DESCRIPTION": read_text_if_exists(fixture_dir / "UI_DESCRIPTION.md"),
    }


def assert_required_documents(name: str, required: tuple[str, ...]) -> None:
    fixture_dir = DOCUMENTS_DIR / name
    missing = [filename for filename in required if not (fixture_dir / filename).exists()]
    if missing:
        raise AssertionError(f"Fixture '{name}' is missing required documents: {', '.join(missing)}")


def load_expected_json(agent_name: str, filename: str) -> Any:
    with open(EXPECTED_DIR / agent_name / filename, "r", encoding="utf-8") as handle:
        return json.load(handle)


def read_text_if_exists(path: Path) -> str:
    if not path.exists():
        return ""
    with open(path, "r", encoding="utf-8") as handle:
        return handle.read()


def build_agent2_responses(expected_output: dict[str, Any]) -> list[str]:
    grouped: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for scenario in expected_output["scenarios"]:
        grouped[scenario["flow_name"]].append(scenario)

    ordered_flows = expected_output.get("flow_order") or list(grouped)
    return [
        json.dumps({"scenarios": grouped[flow_name]}, ensure_ascii=False, indent=2)
        for flow_name in ordered_flows
    ]


def build_agent3_responses(expected_output: dict[str, Any]) -> dict[str, str]:
    by_id: dict[str, dict[str, Any]] = {}
    for yaml_file in expected_output["yaml_files"]:
        scenario_id = yaml_file["filename"].removesuffix(".yaml")
        by_id[scenario_id] = yaml_file

    return {
        scenario_id: json.dumps({"yaml_files": [yaml_file]}, ensure_ascii=False, indent=2)
        for scenario_id, yaml_file in by_id.items()
    }


def assert_agent2_contract(scenarios: list[dict[str, Any]]) -> None:
    assert scenarios, "Agent 2 should return at least one scenario"
    for scenario in scenarios:
        assert scenario["feature_name"]
        assert scenario["flow_name"]
        assert scenario["type"]
        assert scenario["expected_outcome"]
        assert scenario["steps"], f"Scenario {scenario['id']} should include steps"


def assert_agent3_contract(yaml_files: list[dict[str, str]]) -> None:
    assert yaml_files, "Agent 3 should return at least one YAML file"
    for yaml_file in yaml_files:
        assert yaml_file["filename"].endswith(".yaml")
        parsed = yaml.safe_load(yaml_file["content"])
        assert isinstance(parsed, dict)
        assert parsed.get("name")
        assert parsed.get("steps")


@dataclass
class FakeResponse:
    content: Any


class SequentialLLM:
    def __init__(self, responses: list[Any]):
        self._responses = list(responses)

    async def ainvoke(self, _messages: Any) -> FakeResponse:
        if not self._responses:
            raise AssertionError("No mocked LLM responses remaining")
        return FakeResponse(self._responses.pop(0))
