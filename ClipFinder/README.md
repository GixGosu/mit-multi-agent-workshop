# ClipFinder — Viral TV Clip Discovery Agent

A single-agent system that automatically finds short, viral-worthy TV show clips using Claude's web search tool. Runs daily via n8n, rotating through shows and prompt styles.

> **Built live** during an MIT Professional Education session on multi-agent AI systems (Feb 28, 2026). See the [top-level README](../README.md) for context.

## How It Works

```
Daily 9AM Trigger → Load Show Config → Build Prompts → Claude + Web Search → Parse Results → Save/Deliver
```

1. **Show rotation** — cycles through 6 shows daily (The Office, Parks & Rec, Brooklyn Nine-Nine, Always Sunny, Seinfeld, Friends)
2. **Prompt rotation** — each show has 3-7 prompt variants that cycle to avoid repetitive results
3. **Web search** — Claude uses its web search tool to find real, current clips across YouTube, TikTok, Reddit, etc.
4. **Structured output** — returns clips with links, durations, episode references, and viral potential ratings

## Files

| File | Purpose |
|------|---------|
| `clipfinder-agent.md` | The agent's system prompt — search strategy, response format, rules |
| `show-config.js` | Show/prompt rotation logic (extracted from the n8n Code node for readability) |
| `clipfinder-n8n-workflow.json` | Importable n8n workflow |

## Agent Design

The agent uses a **tiered search strategy**:

- **Tier 1: Pre-cut clips** — YouTube, TikTok, Instagram Reels, Twitter, Reddit, Giphy (highest priority)
- **Tier 2: Timestamped episodes** — full episodes with `&t=` timestamp links (fallback)
- **Tier 3: Reference only** — season/episode/timestamp for the user to find themselves (last resort)

For each clip found, the agent returns: title, direct link, platform, duration, episode reference, characters, description, and viral potential rating.

See [`clipfinder-agent.md`](./clipfinder-agent.md) for the full system prompt.

## Supported Shows

| Show | Prompt Variants | Focus |
|------|----------------|-------|
| The Office | 7 | Reaction videos, cold opens, talking heads, hidden gems |
| Parks and Recreation | 4 | Ron Swanson, motivational, food, friendship moments |
| Brooklyn Nine-Nine | 3 | One-liners, Captain Holt deadpan, Halloween heists |
| It's Always Sunny | 3 | Unhinged moments, meme formats, reaction content |
| Seinfeld | 3 | Everyday observations, social etiquette, trending clips |
| Friends | 3 | Iconic reactions, Ross meltdowns, universal situations |

Adding a new show: edit the `shows` array in `show-config.js` (or the Code node in the n8n workflow).

## Setup

1. Import `clipfinder-n8n-workflow.json` into your n8n instance
2. **Configure credentials** — the workflow contains placeholder credential IDs (`REPLACE_WITH_CREDENTIAL_ID`). Create an HTTP Header Auth credential in n8n with your Anthropic API key and update the reference.
3. Activate the workflow — it triggers daily at 9AM

⚠️ **No real credentials are included.** You must supply your own Anthropic API key.

## Customization

- **Add shows**: Edit the `shows` array in the Code node (or see `show-config.js`)
- **Change schedule**: Edit the Schedule Trigger node's cron expression
- **Add delivery**: Connect the output to Slack, Discord, email, or a database node
- **On-demand mode**: Add a Webhook Trigger node alongside the Schedule Trigger for manual requests
