"""
Script test Agent 2 nhanh — không cần Agent 1 thật.
Chạy: python -m scripts.test_agent2
"""
import json
import logging
import sys
from pathlib import Path

# Thêm root vào sys.path
sys.path.insert(0, str(Path(__file__).parent.parent))

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s"
)

from src.agents.agent2_qalead import run_agent2


def main():
    # Demo: Giả lập output từ Agent 1
    # Thay bằng JSON thật khi Agent 1 đã hoạt động
    agent1_output = {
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
                            "Nhập email hợp lệ đã đăng ký",
                            "Nhập mật khẩu đúng",
                            "Nhấn nút 'Login'",
                            "Xem màn hình Home/Dashboard"
                        ],
                        "precondition": "Người dùng đã đăng ký tài khoản hợp lệ",
                        "expected_outcome": "Điều hướng đến Dashboard và hiển thị tên người dùng",
                        "ui_elements": {
                            "email_field": "accessibility_id/email_input",
                            "password_field": "accessibility_id/password_input",
                            "login_button": "accessibility_id/btn_login",
                            "dashboard": "accessibility_id/dashboard_screen"
                        }
                    },
                    {
                        "flow_id": "flow_login_sso",
                        "type": "alternate",
                        "name": "Social Login (Google SSO)",
                        "steps": [
                            "Mở ứng dụng",
                            "Điều hướng đến màn hình Login",
                            "Nhấn nút 'Continue with Google'",
                            "Chọn tài khoản Google trong popup",
                            "Xem màn hình Home/Dashboard"
                        ],
                        "precondition": "Người dùng có tài khoản Google. App có quyền truy cập Google OAuth.",
                        "expected_outcome": "Điều hướng đến Dashboard",
                        "ui_elements": {
                            "google_btn": "accessibility_id/btn_google_login",
                        }
                    }
                ]
            }
        ]
    }

    print("=" * 60)
    print("[AGENT 2] QA LEAD TEST RUN")
    print("=" * 60)
    print(f"Input: {len(agent1_output['features'])} feature(s)")
    print(f"Flows: {sum(len(f['user_flows']) for f in agent1_output['features'])} flow(s)")
    print("=" * 60)

    try:
        result = run_agent2(
            agent1_output=agent1_output,
            output_dir="outputs/agent2",
            max_correction_attempts=3,
        )

        print("\n" + "=" * 60)
        print("KET QUA")
        print("=" * 60)
        for suite in result.suites:
            happy = [tc for tc in suite.testcases if tc.path_type == "Happy"]
            negative = [tc for tc in suite.testcases if tc.path_type == "Negative"]
            edge = [tc for tc in suite.testcases if tc.path_type == "Edge"]
            print(f"\nFeature: {suite.feature} ({suite.feature_id})")
            print(f"  Flow:     {suite.flow_id}")
            print(f"  Happy:    {len(happy)} cases")
            print(f"  Negative: {len(negative)} cases")
            print(f"  Edge:     {len(edge)} cases")
            print(f"  Total:    {len(suite.testcases)} cases")

        print(f"\nFiles saved to: outputs/agent2/")
        print("[OK] Agent 2 test run completed!")

    except Exception as e:
        print(f"\n❌ Lỗi: {e}", file=sys.stderr)
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == "__main__":
    main()
