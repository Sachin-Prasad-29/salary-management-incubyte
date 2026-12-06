import { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import { join } from 'node:path';

/**
 * Serves the built React app from the same origin as the API, so the browser
 * calls `/api` without CORS. Non-API GET requests fall back to index.html for
 * client-side routing.
 */
export function serveClient(app: NestExpressApplication, clientDir: string): void {
  app.useStaticAssets(clientDir, { index: false });
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' || req.path === '/api' || req.path.startsWith('/api/')) {
      next();
      return;
    }
    res.sendFile(join(clientDir, 'index.html'));
  });
}
