#!/usr/bin/env python3
"""
End-to-end pipeline test — reads real docs/input, calls each agent,
and logs all inputs/outputs to log/ directory.

Usage:
    python test_e2e.py          # Full pipeline: Agent 1 → 2 → 3
    python test_e2e.py --agent 1  # Only Agent 1
    python test_e2e.py --agent 2  # Only Agent 2 (uses last Agent 1 output)
    python test_e2e.py --agent 3  # Only Agent 3 (uses last Agent 2 output)
"""

import asyncio
import os
import sys
import time
from datetime import datetime
from pathlib import Path

import httpx

# ── Paths ──────────────────────────────────────────────────────────────
ROOT = Path(__file__).resolve().parent
DOCS_INPUT = ROOT / "docs" / "input"
LOG_DIR = ROOT / "log"
AGENTS_URL = "http://localhost:8000"

# ── Log file names ─────────────────────────────────────────────────────
AGENT1_IN  = LOG_DIR / "agent1_in.md"
AGENT1_OUT = LOG_DIR / "agent1_out.md"
AGENT2_IN  = LOG_DIR / "agent2_in.md"
AGENT2_OUT = LOG_DIR / "agent2_out.md"
AGENT3_IN  = LOG_DIR / "agent3_in.md"
AGENT3_OUT = LOG_DIR / "agent3_out.md"


def log(path: Path, content: str):
    """Write content to a log file."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"  📝 Logged: {path}")


def load_text(path: Path) -> str:
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def print_section(title: str):
    w = 60
    print(f"\n{'=' * w}")
    print(f"  {title}")
    print(f"{'=' * w}")


def print_ok(msg: str):
    print(f"  ✅ {msg}")


def print_fail(msg: str):
    print(f"  ❌ {msg}")


def print_info(msg: str):
    print(f"  ℹ️  {msg}")


# ── Read input files ───────────────────────────────────────────────────

def read_input_files():
    """Read PRD.md, USER_FLOW.md, UI_DESCRIPTION.md from docs/input/."""
    prd = load_text(DOCS_INPUT / "PRD.md") if (DOCS_INPUT / "PRD.md").exists() else ""
    user_flow = load_text(DOCS_INPUT / "USER_FLOW.md") if (DOCS_INPUT / "USER_FLOW.md").exists() else ""
    ui_desc = load_text(DOCS_INPUT / "UI_DESCRIPTION.md") if (DOCS_INPUT / "UI_DESCRIPTION.md").exists() else ""
    return prd, user_flow, ui_desc


# ── Build combined input for Agent 1 ───────────────────────────────────

def build_agent1_input(prd: str, user_flow: str) -> str:
    """Combine PRD + USER_FLOW into Agent 1 input."""
    parts = []
    if prd:
        parts.append("# PRD\n\n" + prd)
    if user_flow:
        parts.append("# USER_FLOW\n\n" + user_flow)
    return "\n\n---\n\n".join(parts)


# ── Call agents via SSE endpoint ───────────────────────────────────────

async def call_agent_stream(session_id: str, node_target: str, context: dict) -> str:
    """
    Call an agent via SSE streaming endpoint.
    Returns the accumulated raw text response.
    """
    async with httpx.AsyncClient(timeout=180) as client:
        resp = await client.post(
            f"{AGENTS_URL}/v1/agent/run",
            json={
                "session_id": session_id,
                "node_target": node_target,
                "context": context,
            },
        )

        if resp.status_code != 200:
            raise RuntimeError(f"Agent call failed: {resp.status_code} — {resp.text}")

        accumulated = ""
        event_type = None

        for line in resp.iter_lines():
            line = line.strip()
            if not line:
                continue

            if line.startswith("event:"):
                event_type = line.split("event:", 1)[1].strip()
            elif line.startswith("data:"):
                data_str = line.split("data:", 1)[1].strip()
                try:
                    import json
                    data = json.loads(data_str)
                except json.JSONDecodeError:
                    continue

                if event_type == "progress":
                    token = data.get("token", "")
                    if token:
                        sys.stdout.write(token[:80])
                        sys.stdout.flush()
                        accumulated += token
                elif event_type == "completed":
                    # Agent returned final result — extract markdown from it
                    print_ok("Agent completed!")
                    # The 'data' dict contains the agent's output
                    # For markdown mode, look for markdown or raw text fields
                    return _extract_markdown_from_completed(data)
                elif event_type == "error":
                    raise RuntimeError(f"Agent error: {data}")

        return accumulated


def _extract_markdown_from_completed(data: dict) -> str:
    """Extract markdown text from the completed event data."""
    return data.get("markdown") or data.get("raw_markdown", "")


# ── Call agents via sync endpoint (simpler, no streaming) ──────────────

async def call_agent_sync(session_id: str, node_target: str, context: dict) -> str:
    """Call an agent via sync endpoint — returns complete result."""
    async with httpx.AsyncClient(timeout=180) as client:
        resp = await client.post(
            f"{AGENTS_URL}/v1/agent/run-sync",
            json={
                "session_id": session_id,
                "node_target": node_target,
                "context": context,
            },
        )

        if resp.status_code != 200:
            raise RuntimeError(f"Agent call failed: {resp.status_code} — {resp.text}")

        result = resp.json()
        return result.get("result", {})


# ── Agent 1 ────────────────────────────────────────────────────────────

async def run_agent_1(prd: str, user_flow: str):
    """Agent 1: PRD + USER_FLOW → normalized flows (Markdown)."""
    print_section("Agent 1 — Flow Normalization")

    agent1_input = build_agent1_input(prd, user_flow)
    log(AGENT1_IN, agent1_input)
    print_info(f"Input: PRD ({len(prd)} chars) + USER_FLOW ({len(user_flow)} chars)")

    context = {
        "raw_text": agent1_input,
        "prompt_profile": "agent_1.txt",
    }

    print_info("Calling Agent 1 (streaming)...")
    print("  ", end="")
    result = await call_agent_stream("e2e-agent1", "agent_1_extraction", context)

    log(AGENT1_OUT, result)
    print_info(f"Output: {len(result)} chars")
    return result


# ── Agent 2 ────────────────────────────────────────────────────────────

async def run_agent_2(agent1_output: str):
    """Agent 2: normalized flows → test scenarios (Markdown)."""
    print_section("Agent 2 — QA Test Designer")

    log(AGENT2_IN, agent1_output)
    print_info(f"Input: Agent 1 output ({len(agent1_output)} chars)")

    context = {
        "normalized_flows": agent1_output,
        "normalized_flows_text": agent1_output,
    }

    print_info("Calling Agent 2 (streaming)...")
    print("  ", end="")
    result = await call_agent_stream("e2e-agent2", "agent_2_scenarios", context)

    log(AGENT2_OUT, result)
    print_info(f"Output: {len(result)} chars")
    return result


# ── Agent 3 ────────────────────────────────────────────────────────────

async def run_agent_3(agent2_output: str, ui_description: str):
    """Agent 3: test scenarios → YAML automation (Markdown)."""
    print_section("Agent 3 — Automation Script Generator")

    agent3_input = agent2_output
    if ui_description:
        agent3_input += "\n\n---\n\n# UI_DESCRIPTION\n\n" + ui_description

    log(AGENT3_IN, agent3_input)
    print_info(f"Input: Agent 2 output + UI_DESCRIPTION ({len(agent3_input)} chars)")

    context = {
        "test_scenarios": agent2_output,
        "test_scenarios_text": agent2_output,
        "ui_description": ui_description,
        "framework": "appium",
    }

    print_info("Calling Agent 3 (streaming)...")
    print("  ", end="")
    result = await call_agent_stream("e2e-agent3", "agent_3_automation", context)

    log(AGENT3_OUT, result)
    print_info(f"Output: {len(result)} chars")
    return result


# ── Main ───────────────────────────────────────────────────────────────

async def main():
    args = sys.argv[1:]

    target_agent = None
    if "--agent" in args:
        idx = args.index("--agent")
        target_agent = int(args[idx + 1])

    # Read input files
    prd, user_flow, ui_desc = read_input_files()
    if not prd and not user_flow:
        print_fail("No input files found in docs/input/")
        sys.exit(1)

    print_section("E2E Pipeline Test")
    print_info(f"Input dir: {DOCS_INPUT}")
    print_info(f"Log dir:   {LOG_DIR}")
    print_info(f"Agents:    {AGENTS_URL}")
    print_info(f"Timestamp: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

    # Create log dir
    LOG_DIR.mkdir(parents=True, exist_ok=True)

    session_ts = int(time.time())

    if target_agent == 1:
        # Only Agent 1
        await run_agent_1(prd, user_flow)
    elif target_agent == 2:
        # Only Agent 2 — read last Agent 1 output
        if not AGENT1_OUT.exists():
            print_fail("No previous Agent 1 output. Run full pipeline or --agent 1 first.")
            sys.exit(1)
        agent1_out = load_text(AGENT1_OUT)
        await run_agent_2(agent1_out)
    elif target_agent == 3:
        # Only Agent 3 — read last Agent 2 output
        if not AGENT2_OUT.exists():
            print_fail("No previous Agent 2 output. Run full pipeline or --agent 2 first.")
            sys.exit(1)
        agent2_out = load_text(AGENT2_OUT)
        await run_agent_3(agent2_out, ui_desc)
    else:
        # Full pipeline: Agent 1 → 2 → 3
        agent1_out = await run_agent_1(prd, user_flow)
        agent2_out = await run_agent_2(agent1_out)
        agent3_out = await run_agent_3(agent2_out, ui_desc)

        print_section("✅ E2E Pipeline Complete")
        print_info("Log files:")
        for f in [AGENT1_IN, AGENT1_OUT, AGENT2_IN, AGENT2_OUT, AGENT3_IN, AGENT3_OUT]:
            size = f.stat().st_size if f.exists() else 0
            print_info(f"  {f.name} ({size} bytes)")

        print(f"\n{'=' * 60}")
        print("  Summary:")
        print(f"    Agent 1: {len(agent1_out)} chars → {AGENT1_OUT.name}")
        print(f"    Agent 2: {len(agent2_out)} chars → {AGENT2_OUT.name}")
        print(f"    Agent 3: {len(agent3_out)} chars → {AGENT3_OUT.name}")
        print(f"{'=' * 60}")


if __name__ == "__main__":
    asyncio.run(main())
