import { config } from './config';

export type OllamaStatus =
  | { running: true; models: string[]; missing: string[]; fix: string | null }
  | { running: false; error: string; fix: string };

const REQUIRED = [config.defaultChatModel, config.defaultEmbeddingModel];

/** Is Ollama up, and which of the default models are installed? Never throws. */
export async function checkOllama(
  baseUrl = config.ollamaBaseUrl,
  fetchFn: typeof fetch = fetch,
): Promise<OllamaStatus> {
  let res: Response;
  try {
    res = await fetchFn(`${baseUrl}/api/tags`, { signal: AbortSignal.timeout(2000) });
  } catch {
    return {
      running: false,
      error: `Could not reach Ollama at ${baseUrl}.`,
      fix: 'Install Ollama from https://ollama.com and start it (`ollama serve`), or run `docker compose up -d`.',
    };
  }
  if (!res.ok) {
    return {
      running: false,
      error: `Ollama answered ${res.status} at ${baseUrl}.`,
      fix: 'Check that OLLAMA_BASE_URL points at an Ollama server.',
    };
  }

  const body = (await res.json()) as { models?: { name: string }[] };
  const models = (body.models ?? []).map((m) => m.name);
  // `nomic-embed-text` is reported as `nomic-embed-text:latest`.
  const has = (wanted: string) =>
    models.some((m) => m === wanted || m === `${wanted}:latest`);
  const missing = REQUIRED.filter((m) => !has(m));
  return {
    running: true,
    models,
    missing,
    fix: missing.length ? missing.map((m) => `ollama pull ${m}`).join('\n') : null,
  };
}
