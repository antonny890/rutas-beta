/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * ENRUTA Full-Stack Server
 * Combina Express (REST API + Swagger Docs /api/docs) con Vite middleware en modo SPA.
 */

import express from 'express';
import path from 'node:path';
import { backendApp } from './src/backend/index.ts';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Middleware para parsear JSON
  app.use(express.json());

  // Registrar Backend REST API y Swagger UI bajo /api
  // Swagger estará accesible interactivamente en /api/docs
  app.use('/api', backendApp);

  // Redirigir /docs a /api/docs por conveniencia
  app.get('/docs', (_req, res) => {
    res.redirect('/api/docs');
  });

  // En desarrollo, montar Vite middleware para React SPA
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // En producción, servir los archivos compilados de dist/
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[ENRUTA] Servidor ejecutándose en http://0.0.0.0:${PORT}`);
    console.log(`[ENRUTA] Swagger API Docs disponible en http://0.0.0.0:${PORT}/api/docs`);
  });
}

startServer().catch(err => {
  console.error('[ENRUTA] Error al iniciar el servidor:', err);
  process.exit(1);
});
