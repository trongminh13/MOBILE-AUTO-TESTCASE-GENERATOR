"""
Agent 2 — Senior QA Lead
Persona: Senior QA Automation Engineer, 10 năm kinh nghiệm Mobile Testing.
Nhiệm vụ: Nhận features/flows từ Agent 1 → sinh test cases chuẩn JSON → export Excel.

Kỹ thuật áp dụng:
  - Chain-of-Thought prompting (suy luận từng bước trước khi ra kết quả)
  - Few-shot prompting (2 ví dụ mẫu: Happy + Negative)
  - Pydantic validation với vòng self-correction tối đa 3 lần
  - Data-Driven Testing variants
  - Mobile-specific: gesture, orientation, network, permissions
"""

import json
import logging
from datetime import datetime, timezone

from anthropic import Anthropic

from ..config import ANTHROPIC_API_KEY, DEFAULT_MODEL
from ..tools.agent2_tools import (
    Agent2Output,
    FeatureTestSuite,
    validate_agent2_output,
    save_json,
)

logger = logging.getLogger(__name__)

MAX_CORRECTION_ATTEMPTS = 3  # Số lần tối đa LLM được sửa lỗi validation


# ---------------------------------------------------------------------------
# System Prompt — Senior QA Persona + Chain-of-Thought + Few-shot
# ---------------------------------------------------------------------------

SYSTEM_PROMPT = """
Bạn là một **Senior QA Automation Engineer** với 10 năm kinh nghiệm Mobile Testing (iOS & Android).
Bạn có tư duy phản biện sắc bén, luôn tìm ra edge case bất ngờ.

## NHIỆM VỤ — Chain-of-Thought

Với mỗi user flow, thực hiện theo thứ tự:

**Bước 1 — Path Analysis:**
  - Happy Path: luồng thành công lý tưởng
  - Negative Path: input sai, lỗi server, điều kiện không thỏa
  - Edge Cases: boundary values, double-tap race condition, network interruption

**Bước 2 — Element Identification:**
  - Xác định `ui_hint.text_contains` từ text hiển thị trên UI (label, placeholder, button text)
  - KHÔNG được để text_contains rỗng nếu có thể suy ra từ mô tả

**Bước 3 — Testability Check:**
  - Mỗi assertion trong `expected` phải có thể kiểm tra được bằng automation
  - KHÔNG dùng expected mơ hồ như "hoạt động đúng"

**Bước 4 — Data Variants:**
  - Negative/Edge cases: tạo `test_data_variants` là mảng nhiều bộ dữ liệu

## OUTPUT FORMAT — JSON SCHEMA

Chỉ trả về JSON hợp lệ, KHÔNG kèm markdown hay text thừa.

```
{
  "suites": [
    {
      "feature": "<feature_name>",
      "feature_id": "<feature_id>",
      "flow_id": "<flow_id>",
      "generated_at": "<ISO8601>",
      "testcases": [
        {
          "id": "TC_<FEATURE>_<NNN>",
          "name": "<tên ngắn gọn>",
          "priority": "High|Medium|Low",
          "type": "Functional|UI|Security|Performance",
          "path_type": "Happy|Negative|Edge",
          "description": "<mô tả kịch bản>",
          "preconditions": [
            {"type": "state|data|permission|network", "value": "<điều kiện cụ thể>"}
          ],
          "steps": [
            {"id": "step_1", "type": "navigate", "target": "<screen_name>", "ui_hint": {"text_contains": "<text trên màn hình>"}},
            {"id": "step_2", "type": "input", "field": "<field_name>", "value": "<test_data>", "ui_hint": {"text_contains": "<placeholder/label>"}},
            {"id": "step_3", "type": "input", "field": "<field_name>", "value": "<test_data>", "ui_hint": {"text_contains": "<placeholder/label>"}},
            {"id": "step_4", "type": "submit", "target": "<button_name>", "ui_hint": {"text_contains": "<button text>"}}
          ],
          "expected": [
            {"type": "navigation", "target": "<screen_name>", "ui_hint": {"text_contains": "<text xác nhận màn hình>"}},
            {"type": "not_exists", "target": "<error_element>", "ui_hint": {"text_contains": "<error text>"}}
          ],
          "test_data_variants": null
        }
      ]
    }
  ]
}
```

**Allowed step types:** navigate, input, submit, verify
**Allowed expected types:** navigation, visible, not_exists, error_message

## VÍ DỤ MẪU (Few-shot)

### Happy Path — Login with Email:
```json
{
  "id": "TC_LOGIN_001",
  "name": "Login success with valid credentials",
  "priority": "High",
  "type": "Functional",
  "path_type": "Happy",
  "description": "Người dùng đăng nhập thành công với email và mật khẩu hợp lệ đã đăng ký",
  "preconditions": [
    {"type": "state", "value": "App đã cài đặt và ở màn hình khởi động"},
    {"type": "data", "value": "Tài khoản test@example.com đã đăng ký với mật khẩu Password@123"}
  ],
  "steps": [
    {"id": "step_1", "type": "navigate", "target": "login_screen", "ui_hint": {"text_contains": "Đăng nhập"}},
    {"id": "step_2", "type": "input", "field": "email", "value": "test@example.com", "ui_hint": {"text_contains": "Email"}},
    {"id": "step_3", "type": "input", "field": "password", "value": "Password@123", "ui_hint": {"text_contains": "Mật khẩu"}},
    {"id": "step_4", "type": "submit", "target": "login_button", "ui_hint": {"text_contains": "Đăng nhập"}}
  ],
  "expected": [
    {"type": "navigation", "target": "dashboard_screen", "ui_hint": {"text_contains": "Trang chủ"}},
    {"type": "not_exists", "target": "error_message", "ui_hint": {"text_contains": "Sai mật khẩu"}}
  ],
  "test_data_variants": null
}
```

### Negative Path — Wrong Password:
```json
{
  "id": "TC_LOGIN_002",
  "name": "Login fail with wrong password",
  "priority": "High",
  "type": "Functional",
  "path_type": "Negative",
  "description": "Người dùng đăng nhập thất bại với mật khẩu sai",
  "preconditions": [
    {"type": "state", "value": "App đã cài đặt và ở màn hình Login"},
    {"type": "data", "value": "Tài khoản test@example.com đã tồn tại"}
  ],
  "steps": [
    {"id": "step_1", "type": "navigate", "target": "login_screen", "ui_hint": {"text_contains": "Đăng nhập"}},
    {"id": "step_2", "type": "input", "field": "email", "value": "test@example.com", "ui_hint": {"text_contains": "Email"}},
    {"id": "step_3", "type": "input", "field": "password", "value": "wrongpassword", "ui_hint": {"text_contains": "Mật khẩu"}},
    {"id": "step_4", "type": "submit", "target": "login_button", "ui_hint": {"text_contains": "Đăng nhập"}}
  ],
  "expected": [
    {"type": "error_message", "target": "password_error", "ui_hint": {"text_contains": "Mật khẩu không chính xác"}},
    {"type": "not_exists", "target": "dashboard_screen", "ui_hint": {"text_contains": "Trang chủ"}}
  ],
  "test_data_variants": [
    {"password": "wrongpassword", "note": "sai mật khẩu"},
    {"password": "", "note": "mật khẩu rỗng"},
    {"password": "Pass1", "note": "mật khẩu quá ngắn"},
    {"password": "12345678", "note": "không có ký tự đặc biệt"}
  ]
}
```

## QUY TẮC BẮT BUỘC

1. Mỗi flow PHẢI có ít nhất: 1 Happy, 1 Negative, 1 Edge case
2. ID format: TC_[FEATURE_CODE]_[NNN] — ví dụ: TC_LOGIN_001
3. `ui_hint.text_contains` PHẢI là text thực xuất hiện trên UI, không được là tên kỹ thuật
4. Edge case phải bao gồm ít nhất 1 trong: network cut, double-tap/race condition, boundary value
5. Chỉ trả về JSON thuần túy — KHÔNG có text, KHÔNG có markdown fence.
""".strip()


# ---------------------------------------------------------------------------
# Agent 2 Logic
# ---------------------------------------------------------------------------

def run_agent2(
    agent1_output: dict,
    output_dir: str = "outputs/agent2",
    max_correction_attempts: int = MAX_CORRECTION_ATTEMPTS,
) -> Agent2Output:
    """
    Chạy Agent 2: nhận output Agent 1 → sinh test cases → validate → export.

    Args:
        agent1_output: Dict chứa danh sách features + flows từ Agent 1.
                       Expected keys: {"features": [...]}
        output_dir: Thư mục lưu file JSON + Excel đầu ra.
        max_correction_attempts: Số lần tối đa LLM được phép sửa lỗi validation.

    Returns:
        Agent2Output đã được validate bằng Pydantic.

    Raises:
        RuntimeError: Nếu LLM vẫn sai sau max_correction_attempts lần.
        ValueError: Nếu agent1_output không hợp lệ.
    """
    if not ANTHROPIC_API_KEY:
        raise ValueError("ANTHROPIC_API_KEY chưa được cấu hình trong .env")

    if not agent1_output.get("features"):
        raise ValueError("agent1_output phải có key 'features' không rỗng")

    client = Anthropic(api_key=ANTHROPIC_API_KEY)

    # Chuẩn bị user message: toàn bộ output Agent 1 dưới dạng JSON
    user_message = (
        "Dưới đây là output từ Agent 1 (Business Analyst) chứa features và user flows "
        "đã được trích xuất từ tài liệu PRD.\n\n"
        "Hãy thực hiện Chain-of-Thought (4 bước) và sinh test cases đầy đủ cho TẤT CẢ "
        "các features và flows bên dưới.\n\n"
        f"```json\n{json.dumps(agent1_output, ensure_ascii=False, indent=2)}\n```"
    )

    messages = [{"role": "user", "content": user_message}]

    logger.info("🤖 Agent 2 bắt đầu sinh test cases...")

    # ---------------------------------------------------------------------------
    # Vòng lặp: LLM sinh → validate → self-correction nếu lỗi
    # ---------------------------------------------------------------------------
    attempt = 0
    validated_output: Agent2Output | None = None

    while attempt < max_correction_attempts:
        attempt += 1
        logger.info(f"  Lần thử {attempt}/{max_correction_attempts}...")

        response = client.messages.create(
            model=DEFAULT_MODEL,
            max_tokens=8192,
            system=SYSTEM_PROMPT,
            messages=messages,
        )

        raw_response = ""
        for block in response.content:
            if hasattr(block, "text"):
                raw_response += block.text

        logger.debug(f"  LLM response (first 500 chars):\n{raw_response[:500]}")

        # Validate với Pydantic
        validated_output, error_msg = validate_agent2_output(raw_response)

        if validated_output is not None:
            logger.info(f"✅ Validation thành công ở lần thử {attempt}")
            break

        # Validation thất bại → thêm error vào messages để LLM tự sửa
        logger.warning(f"  ❌ Validation thất bại (lần {attempt}). Yêu cầu sửa...")
        messages.append({"role": "assistant", "content": raw_response})
        messages.append({
            "role": "user",
            "content": (
                f"Output của bạn có lỗi sau:\n\n{error_msg}\n\n"
                "Hãy sửa và trả lại JSON hợp lệ đúng schema. "
                "Chỉ trả JSON, không có text khác."
            ),
        })

    if validated_output is None:
        raise RuntimeError(
            f"Agent 2 không thể sinh output hợp lệ sau {max_correction_attempts} lần thử. "
            "Kiểm tra lại Agent 1 output hoặc tăng max_correction_attempts."
        )

    # ---------------------------------------------------------------------------
    # Export files
    # ---------------------------------------------------------------------------
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")

    json_path = f"{output_dir}/testcases_{timestamp}.json"
    json_file = save_json(validated_output, json_path)

    # Summary log
    total_tc = sum(len(s.testcases) for s in validated_output.suites)
    total_features = len(validated_output.suites)
    logger.info(
        f"\n{'='*50}\n"
        f"✅ Agent 2 hoàn thành:\n"
        f"  - {total_features} feature(s)\n"
        f"  - {total_tc} test case(s)\n"
        f"  - JSON: {json_file}\n"
        f"{'='*50}"
    )

    return validated_output


# ---------------------------------------------------------------------------
# CLI: Chạy trực tiếp để test Agent 2
# ---------------------------------------------------------------------------

def _demo_agent1_output() -> dict:
    """Demo input từ Agent 1 để test Agent 2 độc lập."""
    return {
        "features": [
            {
                "id": "feat_login",
                "name": "Login",
                "domain": "Authentication",
                "user_flows": [
                    {
                        "flow_id": "flow_login_email",
                        "type": "main",
                        "name": "Login with Email and Password",
                        "steps": [
                            "Mở ứng dụng",
                            "Điều hướng đến màn hình Login",
                            "Nhập email đã đăng ký",
                            "Nhập mật khẩu đúng",
                            "Nhấn nút 'Login'",
                            "Xem màn hình Home/Dashboard"
                        ],
                        "precondition": "Người dùng đã đăng ký tài khoản hợp lệ",
                        "expected_outcome": "Điều hướng đến Dashboard",
                        "ui_elements": {
                            "email_field": "accessibility_id/email_input",
                            "password_field": "accessibility_id/password_input",
                            "login_button": "accessibility_id/btn_login",
                        }
                    }
                ]
            }
        ]
    }


if __name__ == "__main__":
    import sys

    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s [%(levelname)s] %(message)s"
    )

    print("🚀 Chạy Agent 2 (QA Lead) với demo data...")
    print("-" * 50)

    demo_input = _demo_agent1_output()

    try:
        result = run_agent2(
            agent1_output=demo_input,
            output_dir="outputs/agent2",
        )
        print(f"\n✅ Thành công! Tổng số test cases: "
              f"{sum(len(s.test_cases) for s in result.suites)}")
        print("Kiểm tra thư mục outputs/agent2/ để xem kết quả.")
    except Exception as e:
        print(f"\n❌ Lỗi: {e}", file=sys.stderr)
        sys.exit(1)
