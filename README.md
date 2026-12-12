# FolderRAG

A local-first tool for building a RAG (retrieval-augmented generation) system from a folder of files. Pick a folder, tune each stage of the pipeline, and get a chat for those files, with a URL of its own for each RAG.

Free by default: it runs on [Ollama](https://ollama.com) locally, so nothing needs an API key or a paid plan. Hosted providers (OpenAI, Anthropic and others) are optional plugins.

> **Status: early.** Built in public as a way to learn RAG properly. The scaffold and the first ingest steps work; chunking, embeddings, retrieval and the chat UI are next. See [Status](#status).

## The idea

Every stage of a RAG pipeline is a **plugin**, and each plugin is defined in a single file. That file is the one source of truth for the UI dropdowns, the explanatory "wiki" text for every setting, defaults, validation, presets and the config export.

```
Folder ──▶ Ingest ──▶ Parse ──▶ Chunk ──▶ Embed ──▶ Store (LanceDB)
                                                        │
Question ──▶ Embed ──▶ Retrieve (vector / BM25 / hybrid) ─┘──▶ (Re-rank) ──▶ Prompt ──▶ LLM ──▶ Answer + citations
```

| Plugin kind   | Examples (the architecture's target set, not all built yet) |
| ------------- | ---------------------------------------------------- |
| `parser`      | unpdf, mammoth, plaintext                            |
| `chunker`     | fixed-size, recursive, markdown-headings, semantic   |
| `embedder`    | Ollama, OpenAI, Voyage, Gemini                       |
| `vectorIndex` | flat, IVF-PQ, HNSW                                   |
| `searchMode`  | vector, keyword (BM25), hybrid                       |
| `reranker`    | none, local cross-encoder, Cohere                    |
| `llm`         | Ollama, OpenAI, Anthropic, Gemini, Groq, OpenRouter  |

Details are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Status

Tracked against [docs/ROADMAP.md](docs/ROADMAP.md).

| Milestone | Scope | State |
| --------- | ----- | ----- |
| M0 | Turborepo skeleton, Express API, Vite + React web, plugin registry, Ollama health check | Done |
| M1 | Folder walking, parsing (plaintext, PDF, DOCX), hash-based change detection | In progress: parsers and `diffFiles` done; `walkFolder` and content hashing are open |
| M2 | Chunking plugins | Planned |
| M3 | Embeddings and vector storage | Planned |
| M4 | Retrieval: vector, BM25, hybrid | Planned |
| Later | Re-ranking, generation with citations, the builder UI, evals | Planned |

Planned next: a retrieval **eval harness** (labeled questions, hit-rate and answer quality), so each setting's effect is measured rather than assumed.

### About the failing tests

This project is a learning exercise: the core RAG steps are written by the owner, one milestone at a time. Each unfinished step is a `TODO(you)` stub with a failing test that defines "done". Right now that is `walkFolder` and the content hash in `packages/core/src/pipeline/ingest.ts` (8 tests). A red test here means "not built yet", not "broken".

## Tech stack

TypeScript, Turborepo, Express, Vite + React, Drizzle + SQLite, LanceDB, Vercel AI SDK, Vitest, Ollama.

## Getting started

Needs Node 20+ and [Ollama](https://ollama.com) (or Docker, see below).

```bash
npm install
cp .env.example .env
npm run dev          # API and web in watch mode
npm test             # unit tests (some fail on purpose, see below)
```

Pull the default local models:

```bash
ollama pull llama3.1:8b
ollama pull nomic-embed-text
```

Prefer Docker for Ollama:

```bash
docker compose up -d
docker compose exec ollama ollama pull llama3.1:8b
docker compose exec ollama ollama pull nomic-embed-text
```

Check that the API can reach Ollama: `GET /api/health`.

## Project layout

```
apps/
  api/             Express API
  web/             Vite + React app
packages/
  core/            Pipeline, plugin registry and plugins
docs/              Architecture and roadmap
```

## License

[MIT](LICENSE)
