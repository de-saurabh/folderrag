import path from 'node:path';

export const config = {
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434',
  dataDir: path.resolve(process.env.DATA_DIR ?? './data'),
  defaultChatModel: 'llama3.1:8b',
  defaultEmbeddingModel: 'nomic-embed-text',
};
