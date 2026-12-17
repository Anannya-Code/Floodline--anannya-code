import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const IS_PROD = process.env.NODE_ENV === 'production';

async function readJsonFile(filePath: string): Promise<unknown> {
  const raw = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(raw);
}

async function resolveDataFile(fileName: string): Promise<unknown> {
  const candidates = IS_PROD
    ? [
        path.resolve(__dirname, 'dist', 'data', fileName),
        path.resolve(__dirname, 'public', 'data', fileName),
      ]
    : [path.resolve(__dirname, 'public', 'data', fileName)];

  for (const candidate of candidates) {
    try {
      return await readJsonFile(candidate);
    } catch {
      // Try next candidate
    }
  }
  throw new Error(`Data file not found: ${fileName}`);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // Backend API routes
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'floodline-aquasentry-server',
      mode: IS_PROD ? 'production' : 'development',
    });
  });

  app.get('/api/scenes', async (_req: Request, res: Response) => {
    try {
      const data = await resolveDataFile('scenes.json');
      res.json(data);
    } catch {
      res.status(404).json({ error: 'scenes.json unavailable' });
    }
  });

  app.get('/api/metrics', async (_req: Request, res: Response) => {
    try {
      const data = await resolveDataFile('metrics.json');
      res.json(data);
    } catch {
      res.status(404).json({ error: 'metrics.json unavailable' });
    }
  });

  app.get('/api/results', async (_req: Request, res: Response) => {
    try {
      const data = await resolveDataFile('results.json');
      res.json(data);
    } catch {
      res.status(404).json({ error: 'results.json unavailable' });
    }
  });

  // Kept strictly in the backend API (not rendered on the website UI)
  app.get('/api/references', async (_req: Request, res: Response) => {
    try {
      const data = await resolveDataFile('references.json');
      res.json(data);
    } catch {
      res.status(404).json({ error: 'references.json unavailable' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Floodline server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Floodline server:', err);
  process.exit(1);
});
