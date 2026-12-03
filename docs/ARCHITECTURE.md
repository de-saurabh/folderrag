# Architecture

## Pipeline

```
Folder(s) ──▶ Ingest ──▶ Parse ──▶ Chunk ──▶ Embed ──▶ Store (LanceDB)
                                                          │
Question ──▶ Embed ──▶ Retrieve (vector / BM25 / hybrid) ─┘──▶ (Re-rank) ──▶ Prompt ──▶ LLM ──▶ Answer + citations
```

The 7 stages map 1:1 to the 7 sections of the Builder UI: **Source, Parsing, Chunking, Embeddings, Vector store, Retrieval, Generation**.

## The plugin registry (core idea)

Every option the user can choose is a plugin, defined in **one file**. The registry is the single source of truth for:

- UI dropdowns (options, order, labels)
- Wiki panel text (per setting AND per option)
- Extra settings an option needs (rendered automatically with their own ⓘ)
- Defaults, Zod validation, TypeScript types
- Presets
- REST/MCP API schema
- Exported config JSON

### Plugin kinds

| Kind | Examples |
|---|---|
| `parser` | unpdf, pdf-parse, pdfjs-layout, mammoth, plaintext |
| `chunker` | recursive, fixed-size, markdown-headings, semantic |
| `embedder` | ollama, openai, voyage, gemini (each lists its models) |
| `vectorIndex` | flat, ivf-pq, hnsw |
| `searchMode` | vector, keyword-bm25, hybrid |
| `reranker` | none, cross-encoder (local), cohere |
| `llm` | ollama, openai, anthropic, gemini, groq, openrouter |

### Shape of a plugin

```ts
// packages/core/src/plugins/chunkers/markdown-headings.ts
import { defineChunker, setting } from '../../registry';

export default defineChunker({
  id: 'markdown-headings',
  label: 'Markdown headings',
  wiki: {
    summary: 'Cuts at # and ## headings, so each chunk is one whole section and keeps its title.',
    analogy: 'Cutting a book at chapter breaks instead of every 10 pages.',
    bestFor: 'notes, docs and READMEs',
    tradeoffs: 'Sections can be very uneven in size; huge sections are split recursively.',
  },
  settings: {
    minHeadingLevel: setting.range({
      label: 'Split at heading level',
      min: 1, max: 6, step: 1, default: 2,
      wiki: { summary: '…', analogy: '…', effect: '…', default: '2 (##)', whenToChange: '…' },
    }),
  },
  async chunk(doc, settings, ctx) {
    // TODO(you) — see ROADMAP M2
  },
});
```

Top-level settings that aren't options (chunk size, top-k, temperature…) are defined the same way in `src/registry/settings/*.ts`, with the same `wiki` shape.

### Wiki shape

Per **setting**: `summary`, `analogy`, `effect` (what raising/lowering or changing it does), `default`, `whenToChange`.
Per **option**: `summary`, `bestFor`, optional `analogy`, `tradeoffs`.

`npm run check:wiki` (also run in CI and as a Vitest test) fails if any setting or option lacks required wiki fields.

### Discovery

Plugins are discovered via a generated index file (`npm run gen:registry -w @folderrag/core`) so that dropping a file in a folder is enough.

## Data model (SQLite)

- `rags` — id, slug, name, config JSON (validated by the registry's Zod schema), embedding model (locked), status, timestamps
- `rag_folders` — rag_id, path, include, exclude
- `files` — rag_id, path, hash, mtime, status (ok / failed + reason), chunk_count
- `chats`, `messages` — per RAG; assistant messages store retrieved chunk ids + scores + prompt + model + timings
- `ratings` — message_id, up/down
- `eval_questions` — rag_id, question, must_mention, expected_file
- `eval_runs`, `eval_results` — config snapshot, score, per-question pass/fail + reason
- `share_links` — rag_id, token, expires_at, open_count; optional password hash on `rags`

LanceDB: one table per RAG: `id, vector, text, file_path, page, chunk_index, token_count, heading`.

## Key behaviours

- **Indexing job**: walk → hash → skip unchanged → parse → chunk → embed in batches → upsert. Emits progress over SSE. Failed files recorded with a human-readable reason.
- **Watching**: chokidar per folder; debounce; re-index changed files only; delete vectors for removed files.
- **Low-confidence**: if the best retrieved score < warning threshold, the chat shows a warning and the prompt tells the LLM to say it doesn't know.
- **Ollama checks**: on startup and in the UI header — running? which models installed (`/api/tags`)? Offer the `ollama pull` command if a needed model is missing.
- **Cost estimate**: count tokens before indexing; multiply by the provider's price (kept in the plugin file).
- **Auth**: localhost by default; optional per-RAG password and expiring share links; API keys for the REST API.
- **Integrations**: REST `POST /api/rag/:slug/query`; MCP server via `npx folderrag mcp <slug>` exposing a `search_<slug>` tool; embeddable `widget.js`.
