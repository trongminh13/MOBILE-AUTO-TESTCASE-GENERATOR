"""
Pydantic schemas for all agent I/O contracts.
Every input and output between agents and the outside world
must conform to these schemas.
"""

from __future__ import annotations

from pydantic import BaseModel, Field


# =============================================================================
# Agent 1 — UX Flow Extraction
# =============================================================================

class UXFlow(BaseModel):
    """Một UX flow được trích xuất từ tài liệu."""
    name: str = Field(..., description="Tên flow, VD: 'Login Flow'")
    source: str = Field(..., description="Nguồn tham chiếu: 'Big Feature > Sub Feature'")
    steps: list[str] = Field(default_factory=list, description="Các bước trong flow")


class Agent1Output(BaseModel):
    """Output schema cho Agent 1 (UX Flow Extraction)."""
    flows: list[UXFlow] = Field(default_factory=list, description="Danh sách UX flows")
    raw_markdown: str = Field(default="", description="Agent 1 output as raw Markdown")
    feature_count: int = Field(default=0, description="Số lượng big features đã xử lý")


class Agent1Input(BaseModel):
    """Input cho Agent 1."""
    raw_text: str = Field(..., description="Nội dung tài liệu gốc")
    prompt_profile: str = Field(default="", description="Prompt profile được sử dụng")


# =============================================================================
# Agent 2 — QA Scenario Generation
# =============================================================================

class TestStep(BaseModel):
    """Một bước trong test scenario."""
    step_number: int = Field(..., description="Số thứ tự bước")
    action: str = Field(..., description="Hành động cần thực hiện")
    expected_result: str = Field(..., description="Kết quả mong đợi")


class TestScenario(BaseModel):
    """Một test scenario."""
    id: str = Field(..., description="Unique ID")
    scenario_name: str = Field(..., description="Tên scenario")
    priority: str = Field(default="Medium", description="Priority: High / Medium / Low")
    preconditions: list[str] = Field(default_factory=list, description="Điều kiện tiên quyết")
    steps: list[TestStep] = Field(default_factory=list, description="Các bước test")
    test_data: dict[str, str] = Field(default_factory=dict, description="Dữ liệu test")


class Agent2Output(BaseModel):
    """Output schema cho Agent 2 (QA Scenario Generation)."""
    feature_name: str = Field(..., description="Tên tính năng")
    scenarios_by_flow: dict[str, list[TestScenario]] = Field(
        default_factory=dict,
        description="Key = flow name, Value = list of scenarios"
    )
    markdown: str = Field(default="", description="Markdown representation của scenarios")


class Agent2Input(BaseModel):
    """Input cho Agent 2."""
    feature_name: str = Field(default="Unknown", description="Tên tính năng")
    # Structured flows from Agent 1 (optional, for future use)
    flows: list[UXFlow] = Field(default_factory=list, description="UX flows từ Agent 1")
    # Raw markdown from Agent 1 (primary input)
    normalized_flows_text: str = Field(default="", description="Agent 1 output as raw Markdown")
    unknowns_resolved: bool = Field(default=True, description="Có phải đã resolve unknowns chưa")


# =============================================================================
# Agent 3 — Automation Code Generation
# =============================================================================

class AutomationFile(BaseModel):
    """Một file YAML automation."""
    filename: str = Field(..., description="Tên file, VD: 'login_test.yaml'")
    content: str = Field(..., description="Nội dung YAML")


class Agent3Output(BaseModel):
    """Output schema cho Agent 3 (Automation Code Generation)."""
    yaml_files: list[AutomationFile] = Field(default_factory=list, description="Danh sách file YAML")
    summary: str = Field(default="", description="Tóm tắt")


class Agent3Input(BaseModel):
    """Input cho Agent 3."""
    feature_name: str = Field(default="Unknown", description="Tên tính năng")
    # Structured input (legacy)
    scenarios_by_flow: dict[str, list[TestScenario]] = Field(
        default_factory=dict,
        description="Scenarios từ Agent 2"
    )
    # Raw text input (Markdown mode)
    test_scenarios_text: str = Field(default="", description="Agent 2 output as raw Markdown")
    ui_description: str = Field(default="", description="UI description for automation")
    framework: str = Field(default="appium", description="Framework: appium / detox / flutter_driver")


# =============================================================================
# API Request / Response Schemas (FastAPI)
# =============================================================================

class RunAgentRequest(BaseModel):
    """Request body cho POST /v1/agent/run."""
    session_id: str = Field(..., description="Session / task ID")
    node_target: str = Field(
        ...,
        description="Target node: 'agent_1_extraction' | 'agent_2_scenarios' | 'agent_3_automation'"
    )
    context: dict = Field(
        default_factory=dict,
        description="Context data sẽ được chuyển thành input của agent tương ứng"
    )


class StreamChunk(BaseModel):
    """Một chunk trong SSE stream."""
    event: str = Field(..., description="event type: 'progress' | 'completed' | 'error'")
    data: dict = Field(..., description="Payload")
