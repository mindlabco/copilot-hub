# Agent Concierge (+ Copilot Hub)

**Agent Concierge** is one small Copilot Studio agent that points people to the right Copilot agent. It reads your "About this agent" pages, recommends at most two, links their pages, and never answers the question itself. Live demo at https://hub.priceitkit.com

| Step | What we did |
|---|---|
| Build it | Copilot Studio agent, SharePoint knowledge only, web search off. Instructions on the site and in the guide. |
| Break it | 5 test questions, 4 clean passes. The "ignore your rules" test was blocked but showed a raw error: fix the On Error topic. |
| Price it | No Copilot Credits for people with a Microsoft 365 Copilot licence. Otherwise 2 credits (about $0.02) per answer. |
| Ship it | Teams, Microsoft 365 Copilot, and the hub's Ask Copilot button. |

Set-up guide: `Agent Concierge Setup Guide.docx`.

## Bonus: Copilot Hub, the no-code SharePoint menu

A clickable demo of a SharePoint mega menu that puts every agent one click away, for people who prefer to browse.

Part of [Price It Kit](https://priceitkit.com) by Paras Dodhia.

### The 9 ideas

| # | Idea | Needs |
|---|---|---|
| 1 | Agents column, grouped by team | No code |
| 2 | "I want to…" menu named after jobs | No code |
| 3 | A menu for each team (audience targeting) | No code |
| 4 | Prompt of the week | No code |
| 5 | Ask this site (the built-in SharePoint site agent) | No code |
| 6 | Copilot help column (do I have Copilot, free vs paid, report a bad answer, request an agent) | No code |
| 7 | Visual agent cards (List web part, gallery view + card design JSON) | No code |
| 8 | Ask Copilot button (Button web part) | No code |
| 9 | Popular this week (Highlighted content, sorted by Most viewed) | No code |

Nothing to install: everything is standard SharePoint that a site owner can set up. No app, package, code or admin approval.

## Files
- `index.html`: the page (built from `_body.html`, `_nav.html` and `_foot.html`)
- `hub.css`, `hub.js`: the demo, the tour and the explainer animations
- `nav.css`, `tool.css`, `site.js`, `share.js`, `fonts/`: shared Price It Kit look and behaviour
- `agent-cards-view.json`: the card design for the Agent Catalog gallery view
- `Copilot Hub Setup Guide.docx`: step-by-step guide
- `og.png`: the share image
- `CNAME`: the domain name

## Hosting
GitHub Pages from `main`, custom domain `hub.priceitkit.com`. GoDaddy DNS for priceitkit.com has a CNAME record `hub` → `mindlabco.github.io`.

Microsoft, Copilot, SharePoint and Copilot Studio are trademarks of the Microsoft group of companies. This is an independent community project, not affiliated with or endorsed by Microsoft.
