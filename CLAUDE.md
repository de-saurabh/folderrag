# FolderRAG

A local-first tool: pick a folder in the UI → it builds a RAG (retrieval-augmented generation) system from the files → each RAG gets its own URL to chat with it.

Personal project, open source. Anyone should be able to `git clone`, install and run it **without paying for anything**.

## Who you're working with

- The owner is an experienced **Node.js** developer who is **new to RAG and LLMs**.
- A main goal of this project is for them to **learn RAG by building it**. See "Teaching mode" below. Do not silently write everything.
- They prefer **short, direct explanations**, not long essays.

## Teaching mode (always on unless the owner says otherwise)

For every milestone in `docs/ROADMAP.md`:

1. **Explain first.** Before writing code for a new concept (chunking, embeddings, vector search, BM25, re-ranking, prompting…), explain it in a few short paragraphs with a concrete example. Check the owner understands before moving on.
2. **Split the work.** You write the plumbing (project setup, HTTP routes, UI, wiring, types, tests scaffolding). Leave the **core RAG logic** as clearly marked stubs for the owner:
   ```ts
   // TODO(you): split `text` into chunks of ~chunkSize tokens with `overlap`.
   // Hint: try paragraphs first, then sentences. See docs/ROADMAP.md M2.
   ```
   Include a failing test that defines "done" for each stub.
3. **Review.** When the owner says they've finished a stub, review it like a mentor: what's good, what breaks, one improvement. Don't rewrite it unless asked.
4. **Experiment.** End each milestone with one small experiment (e.g. "change chunk size 800 → 300 and compare retrieval scores") so the effect of a setting is felt, not just read.
5. **Log it.** Append a short entry to `LEARNING.md`: concepts learned, decisions made, open questions.

If the owner says "just build it" for a specific part, do that part fully.

## Stack (decided)

| Area | Choice | Why |
|---|---|---|
| Language | TypeScript, Node 20+ | Owner's strength |
| Monorepo | **Turborepo** + npm workspaces | One `npm run dev` starts everything |
| API | **Express** (`apps/api`) — REST + SSE | Plain Node, owner's strength |
| UI | **Vite + React** (`apps/web`) — talks to the API via `/api` proxy | Fast, no framework magic |
| LLM + embeddings | **Vercel AI SDK** (`ai` package) with providers: Ollama (default), OpenAI, Anthropic, Gemini, Groq, OpenRouter | One interface, switch per RAG / per chat |
| Default models | Ollama: `llama3.1:8b` (chat), `nomic-embed-text` (embeddings) | Free, local, private |
| Vector store | **LanceDB** (embedded, file-based) | No server to install |
| Keyword search | BM25 (LanceDB full-text index, or `wink-bm25` / own impl as a learning exercise) | Hybrid search |
| App data | SQLite (`better-sqlite3`) + Drizzle | RAG configs, chats, evals, ratings |
| Parsing | `unpdf`, `mammoth` (.docx), plain text/markdown/code as-is | |
| Watching | `chokidar` + content hashes | Re-embed only changed files |
| Validation | Zod | Generated from the plugin registry |
| Jobs | In-process job queue with progress events (SSE) | Indexing big folders |
| Tests | Vitest | |
| Run | `npm run dev` (turbo starts API on :3001 and web on :5173); also `docker-compose.yml` with Ollama | One-command start |

## Non-negotiable principles

1. **Free by default.** Everything works with Ollama and no API keys. Paid providers are opt-in.
2. **Define once, appears everywhere.** Every configurable thing comes from the **plugin registry** (see `docs/ARCHITECTURE.md`). Adding a new chunker, parser, provider, index type, search mode or re-ranker = adding ONE file. The UI dropdown, its wiki text, its extra settings, defaults, validation, presets and API all come from that file. Never hard-code an option list in the UI.
3. **Every option is documented.** Each setting and each option inside a select carries wiki text (`summary`, `analogy`, `effect`, `bestFor`, `default`, `whenToChange`). A test/CI check fails if any is missing.
4. **Embedding model is locked per RAG.** Changing it triggers a full re-index (vectors from different models are incompatible). The chat LLM can be switched any time.
5. **Transparent.** The user can always see what was retrieved, the scores, and the exact prompt sent to the LLM.
6. **Fail loudly and helpfully.** e.g. Ollama not running, scanned PDF with no text layer → clear message with the fix.

## Design

The UI was designed up front. Reference screens are in `docs/design/` (see its README). Match the layout, flows and content; exact pixels are not important. Look: light, clean, Inter (body) + Space Grotesk (headings) + JetBrains Mono (paths/code), one blue accent `#2F5BEA`.

## Repo conventions

- `packages/core/src/plugins/<kind>/<id>.ts` — one file per option (see ARCHITECTURE).
- `packages/core/src/registry/` — `defineX`, `setting.*`, lookups, wiki check. Plugins import from `registry/index.ts` only (it must never import plugins: circular).
- `packages/core/src/pipeline/` — ingest → parse → chunk → embed → store → retrieve → generate.
- `apps/api/` — Express routes. `apps/web/` — Vite + React pages. Both depend on `@folderrag/core`; core knows nothing about HTTP or React.
- `wiki/` is generated from the registry at build time; don't hand-edit generated files.
- Small commits, one per milestone step. Conventional commit messages.
