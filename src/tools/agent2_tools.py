"""
Agent 2 Tools — QA Lead
Handles: JSON schema validation (Pydantic), Excel export, consistency check.

Output format theo chuẩn automation-friendly:
  - Steps có type rõ ràng: navigate / input / submit / verify
  - ui_hint với text_contains để locator element không cần hardcode ID
  - expected là array các assertion objects
  - preconditions là array typed conditions
"""

import json
import logging
from pathlib import Path
from typing import Literal, Optional

from pydantic import BaseModel, Field, field_validator, model_validator, ValidationError

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# 1. Pydantic Schemas — Contract giữa Agent 2 và Agent 3
# ---------------------------------------------------------------------------

class UiHint(BaseModel):
    """Gợi ý UI để locate element — Agent 3 dùng để sinh selector."""
    text_contains: Optional[str] = Field(None, description="Text hiển thị trên element")
    accessibility_id: Optional[str] = Field(None, description="accessibility_id nếu biết")
    resource_id: Optional[str] = Field(None, description="Android resource-id nếu biết")


class Precondition(BaseModel):
    """Một điều kiện tiên quyết có cấu trúc."""
    type: Literal["state", "data", "permission", "network"] = Field(
        ..., description="Loại precondition"
    )
    value: str = Field(..., description="Mô tả cụ thể của điều kiện")


class NavigateStep(BaseModel):
    """Bước điều hướng đến màn hình."""
    id: str = Field(..., description="step_1, step_2, ...")
    type: Literal["navigate"] = "navigate"
    target: str = Field(..., description="Tên màn hình logic (ví dụ: login_screen)")
    ui_hint: Optional[UiHint] = None


class InputStep(BaseModel):
    """Bước nhập dữ liệu vào một trường."""
    id: str
    type: Literal["input"] = "input"
    field: str = Field(..., description="Tên trường nghiệp vụ (ví dụ: email, password)")
    value: str = Field(..., description="Giá trị nhập vào — phải là dữ liệu thực, không dùng placeholder")
    ui_hint: Optional[UiHint] = None


class SubmitStep(BaseModel):
    """Bước nhấn nút / submit action."""
    id: str
    type: Literal["submit"] = "submit"
    target: str = Field(..., description="Tên logical của button (ví dụ: login_button)")
    ui_hint: Optional[UiHint] = None


class VerifyStep(BaseModel):
    """Bước kiểm tra trạng thái giữa chừng (optional mid-step assertion)."""
    id: str
    type: Literal["verify"] = "verify"
    target: str = Field(..., description="Phần tử cần kiểm tra")
    ui_hint: Optional[UiHint] = None


# Union type cho step — dùng discriminated union theo field `type`
TestStep = NavigateStep | InputStep | SubmitStep | VerifyStep


class ExpectedNavigation(BaseModel):
    """Kết quả mong đợi: điều hướng đến màn hình khác."""
    type: Literal["navigation"] = "navigation"
    target: str = Field(..., description="Màn hình đích")
    ui_hint: Optional[UiHint] = None


class ExpectedVisible(BaseModel):
    """Kết quả mong đợi: element xuất hiện."""
    type: Literal["visible"] = "visible"
    target: str = Field(..., description="Element/message cần hiển thị")
    ui_hint: Optional[UiHint] = None


class ExpectedNotExists(BaseModel):
    """Kết quả mong đợi: element KHÔNG tồn tại (dùng cho Negative cases)."""
    type: Literal["not_exists"] = "not_exists"
    target: str = Field(..., description="Element/error message không được xuất hiện")
    ui_hint: Optional[UiHint] = None


class ExpectedError(BaseModel):
    """Kết quả mong đợi: thông báo lỗi hiển thị."""
    type: Literal["error_message"] = "error_message"
    target: str = Field(..., description="Nội dung error message mong đợi")
    ui_hint: Optional[UiHint] = None


ExpectedAssertion = ExpectedNavigation | ExpectedVisible | ExpectedNotExists | ExpectedError


class TestCase(BaseModel):
    """Một test case đầy đủ theo chuẩn automation-friendly."""
    id: str = Field(..., pattern=r"^TC_[A-Z0-9_]+$", description="Định danh TC_XXX_NNN")
    name: str = Field(..., min_length=5, description="Tên ngắn gọn của test case")
    priority: str = Field(..., description="High / Medium / Low")
    type: str = Field(..., description="Functional / UI / Security / Performance")
    path_type: str = Field(..., description="Happy / Negative / Edge")
    description: str = Field(..., min_length=10, description="Mô tả kịch bản kiểm thử")
    preconditions: list[Precondition] = Field(..., min_length=1)
    steps: list[dict] = Field(..., min_length=1, description="Danh sách steps (navigate/input/submit/verify)")
    expected: list[dict] = Field(..., min_length=1, description="Danh sách assertions")
    test_data_variants: Optional[list[dict]] = Field(
        None,
        description="Mảng dữ liệu cho Data-Driven Testing"
    )

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, v: str) -> str:
        allowed = {"High", "Medium", "Low"}
        if v not in allowed:
            raise ValueError(f"priority phải là: {allowed}")
        return v

    @field_validator("type")
    @classmethod
    def validate_type(cls, v: str) -> str:
        allowed = {"Functional", "UI", "Security", "Performance"}
        if v not in allowed:
            raise ValueError(f"type phải là: {allowed}")
        return v

    @field_validator("path_type")
    @classmethod
    def validate_path_type(cls, v: str) -> str:
        allowed = {"Happy", "Negative", "Edge"}
        if v not in allowed:
            raise ValueError(f"path_type phải là: {allowed}")
        return v

    @field_validator("steps")
    @classmethod
    def validate_steps(cls, steps: list[dict]) -> list[dict]:
        allowed_types = {"navigate", "input", "submit", "verify"}
        for i, step in enumerate(steps):
            if "type" not in step:
                raise ValueError(f"step[{i}] thiếu field 'type'")
            if step["type"] not in allowed_types:
                raise ValueError(f"step[{i}].type phải là một trong {allowed_types}, got: {step['type']}")
            if "id" not in step:
                raise ValueError(f"step[{i}] thiếu field 'id'")
        return steps

    @field_validator("expected")
    @classmethod
    def validate_expected(cls, expected: list[dict]) -> list[dict]:
        allowed_types = {"navigation", "visible", "not_exists", "error_message"}
        for i, exp in enumerate(expected):
            if "type" not in exp:
                raise ValueError(f"expected[{i}] thiếu field 'type'")
            if exp["type"] not in allowed_types:
                raise ValueError(f"expected[{i}].type phải là một trong {allowed_types}")
        return expected


class FeatureTestSuite(BaseModel):
    """Bộ test cases cho một flow — Output chuẩn của Agent 2."""
    feature: str = Field(..., description="Tên tính năng (feature_name)")
    feature_id: str = Field(..., description="ID tính năng từ Agent 1")
    flow_id: str = Field(..., description="ID user flow tương ứng")
    generated_at: Optional[str] = Field(None)
    testcases: list[TestCase] = Field(..., min_length=1)

    @field_validator("testcases")
    @classmethod
    def must_cover_all_paths(cls, cases: list[TestCase]) -> list[TestCase]:
        path_types = {tc.path_type for tc in cases}
        missing = {"Happy", "Negative", "Edge"} - path_types
        if missing:
            raise ValueError(
                f"Thiếu path_type: {missing}. Phải có ít nhất 1 Happy, 1 Negative, 1 Edge."
            )
        return cases


class Agent2Output(BaseModel):
    """Toàn bộ output của Agent 2."""
    suites: list[FeatureTestSuite]


# ---------------------------------------------------------------------------
# 2. Validation — Pydantic parse + tự động yêu cầu sửa lỗi
# ---------------------------------------------------------------------------

def validate_agent2_output(raw_json: str) -> tuple[Agent2Output | None, str | None]:
    """
    Parse JSON string từ LLM vào Pydantic schema.

    Returns:
        (Agent2Output, None) nếu hợp lệ
        (None, error_message) nếu có lỗi — dùng error_message để yêu cầu LLM sửa lại
    """
    # Xử lý LLM đôi khi bọc JSON trong markdown code block
    raw = raw_json.strip()
    if raw.startswith("```"):
        lines = raw.split("\n")
        # Bỏ dòng đầu (```json) và dòng cuối (```)
        raw = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])

    try:
        data = json.loads(raw)
    except json.JSONDecodeError as e:
        error_msg = (
            f"JSON không hợp lệ: {e}. "
            "Hãy trả về JSON thuần túy, không có markdown, không có text thừa."
        )
        logger.warning(f"JSON parse error: {e}")
        return None, error_msg

    try:
        output = Agent2Output.model_validate(data)
        logger.info(
            f"Validation thanh cong: "
            f"{sum(len(s.testcases) for s in output.suites)} test cases, "
            f"{len(output.suites)} feature(s)"
        )
        return output, None
    except ValidationError as e:
        # Tạo thông báo lỗi rõ ràng để LLM sửa đúng chỗ
        errors = []
        for err in e.errors():
            loc = " → ".join(str(x) for x in err["loc"])
            errors.append(f"  - [{loc}]: {err['msg']}")
        error_msg = (
            "JSON có cấu trúc sai. Các lỗi cần sửa:\n"
            + "\n".join(errors)
            + "\n\nHãy sửa và trả lại JSON đúng schema."
        )
        logger.warning(f"Validation error:\n{error_msg}")
        return None, error_msg


# ---------------------------------------------------------------------------
# 3. Save JSON output
# ---------------------------------------------------------------------------

def save_json(output: Agent2Output, output_path: str) -> str:
    """Lưu Agent2Output ra file JSON chuẩn."""
    path = Path(output_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(output.model_dump(), f, ensure_ascii=False, indent=2)
    logger.info(f"✅ JSON saved: {path}")
    return str(path)
