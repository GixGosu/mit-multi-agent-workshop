# MIT Session Artifacts — Multi-Agent AI Systems

These projects were built live during a session with an MIT Professional Education cohort on February 28, 2026. The goal was to demonstrate how to design multi-agent AI systems from scratch — going from concept to working architecture in under an hour.

**This repo exists to make these resources accessible to session attendees and anyone interested in learning multi-agent patterns.** These are teaching artifacts, not production launches. They're intentionally well-documented so you can study the design decisions, adapt the patterns, and build your own.

## Projects

### 🏦 [BudgetAgent](./BudgetAgent/)

A 5-agent pipeline that takes raw bank CSV exports and produces an interactive HTML spending dashboard. Demonstrates:

- **Agent specialization** — each agent has one job with strict input/output contracts
- **Pipeline orchestration** — the Orchestrator routes work through Ingester → Classifier → Analyst → Renderer
- **Partial re-runs** — reclassify a transaction without re-parsing the CSV
- **Confidence scoring** — agents flag uncertainty instead of guessing silently
- **n8n workflow** — importable workflow definition for webhook-triggered execution

### 🎬 [ClipFinder](./ClipFinder/)

A single-agent system that finds short viral-worthy TV/movie clips using web search. Demonstrates:

- **Tiered search strategy** — pre-cut clips → timestamped episodes → reference-only fallback
- **Tool use** — Claude's web search tool for real-time clip discovery
- **Structured output** — consistent response format with metadata (duration, episode, viral potential)
- **n8n scheduling** — daily automated clip discovery via cron trigger

## How These Were Built

Both projects followed the same live workflow:

1. **Start with a single monolith prompt** that does everything
2. **Identify natural boundaries** where responsibilities split cleanly
3. **Define contracts** between agents (JSON schemas for inputs/outputs)
4. **Write specialized prompts** for each agent with clear scope
5. **Wire it up** in n8n with the orchestrator routing between agents

The BudgetAgent directory includes `budget-agent.md` — the original monolith prompt we started with before splitting into 5 specialized agents. It's kept for reference so you can see the before/after of decomposition.

## Setup

Both projects use **n8n** for orchestration and **Anthropic Claude** as the LLM.

### Prerequisites

- [n8n](https://n8n.io/) instance (self-hosted or cloud)
- [Anthropic API key](https://console.anthropic.com/)

### Configuration

1. Import the relevant `*-n8n-workflow.json` into your n8n instance
2. **Configure your API credentials** — the workflow files contain placeholder credential IDs (`REPLACE_WITH_CREDENTIAL_ID`). You'll need to:
   - Create an HTTP Header Auth credential in n8n with your Anthropic API key
   - Update the credential references in each workflow node
3. Activate the workflow

⚠️ **No real credentials are included in this repo.** You must supply your own API keys.

## License

[MIT](./LICENSE) — use these however you want.

## Author

**Joshua Burdick** — Localization Automation Engineer at Epic Games. Builds multi-agent AI systems affecting 600M+ players across Fortnite and Unreal Engine.

- [cyberarctica.com](https://cyberarctica.com)
- [GitHub](https://github.com/GixGosu)
- [LinkedIn](https://linkedin.com/in/joshuaburdick)
