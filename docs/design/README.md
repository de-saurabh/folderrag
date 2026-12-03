# Design reference

Live, clickable canvas: https://claude.ai/artifact/Kvh3EwE8cSVNK8FrbYnHSy (private to the owner).

The `.dc.html` files here are the source of each screen. They use a design-canvas runtime, so they **won't render on their own** in a browser — read them as reference for layout, copy, fields, sample data and interactions. The `<script>` block at the bottom of each holds the data (e.g. every Builder field and its wiki text).

| File | Screen | Route |
|---|---|---|
| `Main.dc.html` | Home – your RAGs, Ollama status | `/` |
| `Builder.dc.html` | Build/edit a RAG: 7 stages, presets, Advanced toggle, wiki panel, option explanations, cost estimate, test query | `/new`, `/rag/:slug/settings` |
| `Chat.dc.html` | Chat: model switcher, citations, history, ratings, low-confidence warning, "how this answer was made", exact prompt | `/rag/:slug` |
| `Overview.dc.html` | RAG overview: stats, folders, sharing, MCP/API/widget, config export | `/rag/:slug/manage` |
| `Explore.dc.html` | Chunk viewer + embedding map + nearest neighbours | `/rag/:slug/explore` |
| `Compare.dc.html` | Two configs side by side | `/compare` |
| `Evals.dc.html` | Eval set, run history, chat feedback | `/rag/:slug/evals` |

**Seed the registry from `Builder.dc.html`:** its `FIELDS` array already has every setting, option and wiki text written — port it into `src/plugins/**` and `src/registry/settings/**`.

Style: light theme, background `#F7F7F5`, cards `#FFFFFF` with `#E4E4E0` borders, accent `#2F5BEA`, text `#18181B` / muted `#52525B`. Fonts: Inter, Space Grotesk, JetBrains Mono. 44px minimum touch targets.
