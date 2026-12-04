import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { processContactSubmission } from './server/contactCore.mjs';

function loadLocalEnv() {
  const env = { ...process.env };
  const envPath = path.resolve(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx === -1) continue;
      const key = line.slice(0, eqIdx).trim();
      const val = line.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
      if (key && !(key in env)) {
        env[key] = val;
      }
    }
  }
  return env;
}

function attachContactMiddleware(middlewares) {
  middlewares.use('/api/contact', (req, res) => {
    let rawBody = '';
    req.on('data', (chunk) => {
      rawBody += chunk;
      if (rawBody.length > 32 * 1024) {
        req.destroy();
      }
    });
    req.on('end', async () => {
      let parsedBody = {};
      if (rawBody) {
        try {
          parsedBody = JSON.parse(rawBody);
        } catch {
          parsedBody = {};
        }
      }
      try {
        const result = await processContactSubmission({
          method: req.method,
          headers: req.headers,
          remoteAddress: req.socket?.remoteAddress || '127.0.0.1',
          body: parsedBody,
          env: loadLocalEnv(),
        });
        Object.entries(result.headers).forEach(([k, v]) => res.setHeader(k, v));
        res.statusCode = result.status;
        res.end(result.body === null ? undefined : JSON.stringify(result.body));
      } catch {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: false, code: 'INTERNAL_ERROR', error: 'Internal server error.' }));
      }
    });
  });
}

function localApiPlugin() {
  return {
    name: 'local-contact-api-plugin',
    configureServer(server) {
      attachContactMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachContactMiddleware(server.middlewares);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), localApiPlugin()],
  server: {
    port: 3000,
    open: true,
  },
});
