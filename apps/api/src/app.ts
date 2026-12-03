import express from 'express';
import { checkOllama } from '@folderrag/core';

export function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', async (_req, res) => {
    res.json({ app: 'ok', ollama: await checkOllama() });
  });

  return app;
}
