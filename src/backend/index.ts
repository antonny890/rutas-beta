/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * ENRUTA Backend Module Entry Point
 * Agrupa rutas REST, swagger docs y modelo de base de datos.
 */

import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { apiRouter } from './routes.ts';
import { swaggerDocument } from './swagger.ts';

export const backendApp = Router();

// 1. Swagger Raw OpenAPI 3.0 JSON Specification
backendApp.get('/openapi.json', (_req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.json(swaggerDocument);
});
backendApp.get('/docs/json', (_req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.json(swaggerDocument);
});

// 2. Swagger UI Interactive Documentation at /docs
const swaggerUiOptions = {
  customCss: `
    .swagger-ui .topbar { display: none; }
    .swagger-ui .info { margin: 20px 0; }
    .swagger-ui .info .title { font-family: 'Plus Jakarta Sans', sans-serif; color: #0f172a; }
    .swagger-ui .opblock.opblock-post { border-color: #10b981; background: rgba(16, 185, 129, 0.05); }
    .swagger-ui .opblock.opblock-get { border-color: #0284c7; background: rgba(2, 132, 199, 0.05); }
    .swagger-ui .opblock.opblock-put { border-color: #f59e0b; background: rgba(245, 158, 11, 0.05); }
    .swagger-ui .opblock.opblock-patch { border-color: #8b5cf6; background: rgba(139, 92, 246, 0.05); }
  `,
  customSiteTitle: 'ENRUTA SIT Arequipa - Swagger API Docs',
  customfavIcon: '/logo.svg'
};

backendApp.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, swaggerUiOptions));

// 3. Mount all REST API Routes
backendApp.use(apiRouter);

export { db } from './store.ts';
export { swaggerDocument } from './swagger.ts';
