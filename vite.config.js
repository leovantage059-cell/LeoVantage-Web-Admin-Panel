import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { processCloudinarySignRequest } from './server/cloudinarySign.js';
import { processAdminPushRequest } from './server/webPushServer.js';

function readJsonBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 64 * 1024) {
        req.destroy();
        resolve({});
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function cloudinaryDevSignPlugin(mode) {
  return {
    name: 'lvws-cloudinary-dev-sign',
    configureServer(server) {
      server.middlewares.use('/api/cloudinary-sign', async (req, res) => {
        // Reload .env dynamically on every sign request so adding keys works smoothly
        const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') };
        const body = req.method === 'POST' ? await readJsonBody(req) : {};
        const result = await processCloudinarySignRequest({
          method: req.method,
          headers: req.headers,
          body,
          env
        });

        res.statusCode = result.status;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify(result.payload));
      });

      server.middlewares.use('/api/push-send', async (req, res) => {
        const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') };
        const body = req.method === 'POST' ? await readJsonBody(req) : {};
        const result = await processAdminPushRequest({
          method: req.method,
          headers: req.headers,
          body,
          env
        });

        res.statusCode = result.status;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify(result.payload));
      });
    }
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), cloudinaryDevSignPlugin(mode)],
  server: {
    port: 5174,
    open: false
  }
}));
