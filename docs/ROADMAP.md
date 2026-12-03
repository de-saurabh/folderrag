# Roadmap

Each milestone = explain → build (owner writes the `TODO(you)` parts) → review → experiment → `LEARNING.md` entry.
"Owner writes" items are the learning core. Claude writes everything else.

## M0 — Skeleton
- Turborepo monorepo: Express API, Vite + React web, shared core package; TS + Vitest + Drizzle/SQLite + LanceDB set up; `docker-compose.yml` with Ollama.
- Ollama health check + installed-model list.
- Registry scaffolding (`defineChunker`, `setting.*`, wiki check script) with one dummy plugin.
- **Learn:** what RAG is, end to end, in one page.

## M1 — Ingest & parse
- Walk folders with include/exclude globs, `.gitignore`, max size; content hashing.
- Parsers: plaintext/markdown/code, `unpdf` (keep page numbers), `mammoth`.
- Detect "no text layer" PDFs → failed with reason.
- **Owner writes:** the folder walker + hash-based change detection.
- **Experiment:** index a folder twice; confirm the second run skips everything.

## M2 — Chunking
- Chunker plugins: fixed-size, recursive, markdown-headings. Token counting.
- **Owner writes:** `recursive` chunker (size + overlap).
- **Experiment:** same file at chunk size 300 vs 1200 — look at the chunks.

## M3 — Embeddings & storage
- Embedder plugins via AI SDK (Ollama first). Batching. LanceDB table per RAG.
- **Learn:** embeddings, dimensions, cosine similarity (do it by hand on 3 tiny vectors).
- **Owner writes:** cosine similarity function + the batch-embed loop.

## M4 — Retrieval
- Vector search, BM25 keyword search, hybrid (weighted merge / reciprocal rank fusion), threshold, MMR.
- **Owner writes:** hybrid score merge and MMR.
- **Experiment:** a question with an exact error code — vector vs keyword vs hybrid.

## M5 — Generation & chat
- Prompt template with numbered context + citations; streaming answers; model switcher; chat memory.
- Store retrieved chunks, scores, exact prompt per message. Low-confidence warning.
- **Owner writes:** the prompt builder.
- **Experiment:** temperature 0 vs 1.2 on the same question.

## M6 — The app (UI)
- Screens from `docs/design/`: Home, Builder (+ presets, Advanced toggle, cost estimate), Chat (+ history, ratings, "how this answer was made").
- Builder renders entirely from the registry; wiki panel follows the focused field and lists every option.
- Indexing job progress (SSE). Each RAG at `/rag/:slug` (React Router in `apps/web`; data from `apps/api`).

## M7 — Understand your index
- Explore screen: chunk viewer (overlap highlighted), embedding map (UMAP/PCA → 2D), nearest neighbours.
- **Owner writes:** PCA to 2D (or call `umap-js` and explain what it does).

## M8 — Quality
- Evals: questions, must-mention, expected file; run all; history per config change.
- Thumbs-down in chat → suggest as eval question.
- Compare screen: two configs, same question, side by side; "run both on eval set".
- Re-ranker plugin.
- **Owner writes:** the eval scorer.

## M9 — Connect & share
- RAG overview screen: stats, multiple folders, export/import config JSON, duplicate.
- REST API with keys, MCP server (`npx folderrag mcp <slug>`), embeddable widget.
- Per-RAG password, expiring share links.

## M10 — Polish
- Semantic chunker, OCR (tesseract.js) for scanned PDFs, more file types (csv/xlsx, html, pptx).
- Community presets gallery (import/export JSON).
- README with a 5-minute quick start.
