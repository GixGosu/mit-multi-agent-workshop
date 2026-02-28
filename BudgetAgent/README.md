# BudgetBot Multi-Agent Pipeline

A 5-agent system for classifying personal financial transactions and generating interactive HTML spending dashboards. Orchestrated via an n8n workflow with webhook-triggered execution.

> **Built live** during an MIT Professional Education session on multi-agent AI systems (Feb 28, 2026). See the [top-level README](../README.md) for context.

## Evolution

This system started as a single monolith prompt (`budget-agent.md`) that handled everything — CSV parsing, classification, analysis, and rendering — in one agent. During the session, we decomposed it into 5 specialized agents with strict contracts between them. The monolith is kept here for reference so you can see the before/after of agent decomposition.

| File | What It Is |
|------|-----------|
| `budget-agent.md` | **Original monolith** — the single-prompt version we started with |
| `01-orchestrator.md` → `05-renderer.md` | **Decomposed pipeline** — 5 specialized agents |
| `contracts.md` | JSON Schema contracts for all agent-to-agent handoffs |
| `n8n-workflow.json` | Importable n8n workflow |

## Architecture

```
                         ┌─────────────────┐
                         │   User / API     │
                         └────────┬────────┘
                                  │ POST /budgetbot (CSV + options)
                                  ▼
                         ┌─────────────────┐
                         │  Orchestrator    │ ← Conversation controller
                         │  (01-orchestrator)│   Routes work, manages state
                         └────────┬────────┘
                                  │
                    ┌─────────────┼─────────────┐
                    ▼             │              │
           ┌───────────────┐     │              │
           │   Ingester    │     │              │
           │ (02-ingester) │     │              │
           │ CSV → JSON    │     │              │
           └───────┬───────┘     │              │
                   │             │              │
                   ▼             │              │
           ┌───────────────┐    │              │
           │  Classifier   │    │              │
           │(03-classifier)│    │              │
           │ JSON → Tagged │    │              │
           └───────┬───────┘    │              │
                   │            │              │
                   ▼            │              │
           ┌───────────────┐   │              │
           │   Analyst     │   │              │
           │ (04-analyst)  │   │              │
           │ Tagged → DATA │   │              │
           └───────┬───────┘   │              │
                   │           │              │
                   ▼           │              │
           ┌───────────────┐   │              │
           │   Renderer    │   │              │
           │ (05-renderer) │   │              │
           │ DATA → HTML   │   │              │
           └───────┬───────┘   │              │
                   │           │              │
                   └───────────┴──────────────┘
                                  │
                                  ▼
                         ┌─────────────────┐
                         │  HTML Dashboard  │
                         │  + Summary JSON  │
                         └─────────────────┘
```

## Files

| File | Purpose |
|---|---|
| `01-orchestrator.md` | System prompt for the Orchestrator agent (user-facing controller) |
| `02-ingester.md` | System prompt for the Ingester agent (CSV parsing & normalization) |
| `03-classifier.md` | System prompt for the Classifier agent (transaction categorization) |
| `04-analyst.md` | System prompt for the Analyst agent (computation & DATA assembly) |
| `05-renderer.md` | System prompt for the Renderer agent (HTML dashboard generation) |
| `contracts.md` | JSON Schema definitions for all 8 inter-agent handoff contracts |
| `n8n-workflow.json` | Importable n8n workflow definition |

## Handoff Contracts

Each agent-to-agent boundary has a strict JSON Schema contract:

| # | From → To | Schema Name | Key Fields |
|---|---|---|---|
| 1 | Orchestrator → Ingester | `IngesterInput` | csv_contents, confirmed_settings |
| 2 | Ingester → Orchestrator | `IngesterOutput` | status, meta, transactions, confirmation_needed |
| 3 | Orchestrator → Classifier | `ClassifierInput` | transactions, meta, user_overrides |
| 4 | Classifier → Orchestrator | `ClassifierOutput` | classification_stats, transactions (enriched), override_suggestions |
| 5 | Orchestrator → Analyst | `AnalystInput` | classified_transactions, meta, budget_targets, options |
| 6 | Analyst → Orchestrator | `AnalystOutput` | data (complete DATA object), validation |
| 7 | Orchestrator → Renderer | `RendererInput` | data, render_options |
| 8 | Renderer → Orchestrator | `RendererOutput` | html (complete file string), sections_rendered |

## n8n Workflow

### Setup

1. Import `n8n-workflow.json` into your n8n instance.
2. Configure the `Anthropic API` credential with your API key.
3. Activate the workflow — the webhook endpoint will be available at `POST /webhook/budgetbot`.

### Workflow Nodes

```
Webhook Trigger → Parse Input → Input Valid? ──(error)──→ Error Response
                                     │
                                  (valid)
                                     ▼
                              Agent: Ingester → Parse Response → Needs Confirmation? ──(yes)──→ Return Confirmation
                                                                        │
                                                                     (no)
                                                                        ▼
                                                                 Ingester Error? ──(yes)──→ Error Response
                                                                        │
                                                                     (no)
                                                                        ▼
                                                               Agent: Classifier → Parse Response
                                                                        │
                                                                        ▼
                                                                Agent: Analyst → Parse Response
                                                                        │
                                                                        ▼
                                                               Agent: Renderer → Assemble Response
                                                                        │
                                                                        ▼
                                                                Pipeline Error? ──(yes)──→ Error Response
                                                                        │
                                                                     (no)
                                                                        ▼
                                                                Return Dashboard (HTML + Summary)
```

### API Usage

**Full pipeline run:**

```bash
curl -X POST https://your-n8n-instance/webhook/budgetbot \
  -H "Content-Type: application/json" \
  -d '{
    "csv_text": "Date,Description,Amount\n01/03/2026,NETFLIX.COM,-15.99\n01/04/2026,EMPLOYER DIRECT DEP,3750.00",
    "budget_targets": {
      "Housing": 2000,
      "Food & Dining": 600,
      "Transportation": 400
    },
    "user_overrides": [
      {
        "merchant_pattern": "COSTCO",
        "category": "Food & Dining",
        "subcategory": "Groceries",
        "needsWants": "needs"
      }
    ]
  }'
```

**Multi-file upload:**

```bash
curl -X POST https://your-n8n-instance/webhook/budgetbot \
  -H "Content-Type: application/json" \
  -d '{
    "csv_files": [
      { "filename": "checking.csv", "content": "Date,Description,Amount\n..." },
      { "filename": "credit_card.csv", "content": "Trans Date,Details,Debit,Credit\n..." }
    ]
  }'
```

**Response (success):**

```json
{
  "status": "success",
  "session_id": "session_1709136000000",
  "summary": {
    "total_income": 7500.00,
    "total_expenses": 5823.47,
    "net_savings": 1676.53,
    "savings_rate": 22.35,
    "top_category": "Food & Dining",
    "total_transactions": 142,
    "flagged_count": 8,
    "recurring_count": 12
  },
  "html": "<!DOCTYPE html>...",
  "html_size_bytes": 47823,
  "validation": { "checksPass": true, "discrepancies": [] },
  "new_override_suggestions": [...]
}
```

**Response (needs confirmation):**

```json
{
  "status": "needs_confirmation",
  "confirmation_needed": {
    "sign_convention": "85% of amounts are positive and look like purchases. Should I treat positive as expense?",
    "duplicates": [
      { "rows": [4, 5], "description": "STARBUCKS", "amount": -5.75, "date": "2026-01-05" }
    ]
  },
  "session_id": "session_1709136000000"
}
```

**Re-submit with confirmations:**

```bash
curl -X POST https://your-n8n-instance/webhook/budgetbot \
  -d '{
    "csv_text": "...",
    "confirmed_settings": {
      "sign_convention": "positive_is_expense",
      "duplicate_decisions": { "4,5": "keep_all" }
    },
    "session_id": "session_1709136000000"
  }'
```

## Re-Run Efficiency

For follow-up operations, the Orchestrator only re-runs the necessary agents:

| Action | Re-run |
|---|---|
| Reclassify transaction | Classifier → Analyst → Renderer |
| Update budget targets | Analyst → Renderer |
| Add new CSV data | Ingester → Classifier → Analyst → Renderer |
| Change dashboard theme | Renderer only |
| Export classified CSV | Analyst (csv_export mode) |

In the n8n workflow, these partial re-runs can be implemented as separate webhook paths or by adding a `request_type` field that skips upstream nodes.

## Setup

1. Import `n8n-workflow.json` into your n8n instance
2. **Configure credentials** — the workflow contains placeholder credential IDs (`REPLACE_WITH_CREDENTIAL_ID`). Create an HTTP Header Auth credential in n8n with your Anthropic API key and update the references in each agent node.
3. Activate the workflow — the webhook will be available at `POST /webhook/budgetbot`

⚠️ **No real credentials are included.** You must supply your own Anthropic API key.

## Customization

### Adding New Categories

Edit the taxonomy table in `03-classifier.md`. Add the category, subcategories, and N/W/S tags. The Analyst and Renderer automatically adapt since they derive from the Classifier's output.

### Changing the Dashboard Theme

Edit the Design System section in `05-renderer.md`. The Renderer accepts `render_options.theme` to switch between dark/light.

### Adding New Merchant Mappings

Add patterns to the Common Merchant Mappings section in `03-classifier.md`. Use substring matching.

### Switching LLM Provider

The n8n workflow uses Anthropic Claude Sonnet. To switch:
1. Replace `@n8n/n8n-nodes-langchain.lmChatAnthropic` nodes with the target provider.
2. Keep the system prompts and user prompts identical — the contracts are model-agnostic.
3. Adjust `maxTokens` — the Renderer may need 64K+ tokens for large dashboards.
