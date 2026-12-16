# Copilot Hub

A free, clickable demo of a SharePoint mega menu that puts every Microsoft 365 Copilot agent one click away. Live at https://hub.priceitkit.com

Part of [Price It Kit](https://priceitkit.com) by Paras Dodhia.

## The 9 ideas

| # | Idea | Needs |
|---|---|---|
| 1 | Agents column, grouped by team | No code |
| 2 | "I want to…" menu named after jobs | No code |
| 3 | A menu for each team (audience targeting) | No code |
| 4 | Prompt of the week | No code |
| 5 | Ask this site (the built-in SharePoint site agent) | No code |
| 6 | Copilot help column (do I have Copilot, free vs paid, report a bad answer, request an agent) | No code |
| 7 | Visual agent cards | SPFx header |
| 8 | Ask Copilot box | SPFx header |
| 9 | Popular this week (click log + weekly Power Automate flow) | SPFx header |

## Files
- `index.html`: the page (built from `_body.html`, `_nav.html` and `_foot.html`)
- `hub.css`, `hub.js`: the demo, the tour and the explainer animations
- `nav.css`, `tool.css`, `site.js`, `share.js`, `fonts/`: shared Price It Kit look and behaviour
- `og.png`: the share image
- `CNAME`: the domain name

## Hosting
GitHub Pages from `main`, custom domain `hub.priceitkit.com`. GoDaddy DNS for priceitkit.com has a CNAME record `hub` → `mindlabco.github.io`.

Microsoft, Copilot, SharePoint and Copilot Studio are trademarks of the Microsoft group of companies. This is an independent community project, not affiliated with or endorsed by Microsoft.
