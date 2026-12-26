import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isGeminiConfigured } from './server/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '1mb' }));

  // Backend readiness check (never exposes API keys or secret values)
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'BijliSahulat AI',
      aiConfigured: isGeminiConfigured(),
      aiStageStatus: 'planned_next_stage',
      timestamp: new Date().toISOString(),
    });
  });

  // Reserved server-side AI endpoint for the next development stage.
  // Intentionally returns 501 so the UI never fakes AI answers.
  app.post('/api/ai/assistant', (_req, res) => {
    res.status(501).json({
      ok: false,
      status: 'planned_next_stage',
      message:
        'The AI Energy Assistant endpoint is reserved for the next development stage and is not yet active.',
    });
  });

  // Reserved server-side bill extraction endpoint for the next development stage.
  app.post('/api/bills/analyze', (_req, res) => {
    res.status(501).json({
      ok: false,
      status: 'planned_next_stage',
      message:
        'Automated electricity bill extraction is reserved for the next development stage and is not yet active.',
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BijliSahulat AI server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BijliSahulat AI server:', err);
  process.exit(1);
});
