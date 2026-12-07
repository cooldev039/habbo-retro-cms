import http from 'node:http';
import { config } from './config.js';
import { runCmsMigrations } from './migrations.js';
import { handleRequest } from './routes.js';

export function startCmsHttpServer(): http.Server {
  const server = http.createServer((req, res) => {
    void handleRequest(req, res);
  });

  server.listen(config.port, config.host, () => {
    console.log(
      `${config.hotelName} Retro CMS listening on http://127.0.0.1:${config.port} (Arcturus DB: ${config.db.host}:${config.db.port}/${config.db.database})`
    );
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 2000).unref();
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  return server;
}

if (process.env.SKIP_AUTO_START !== '1') {
  runCmsMigrations().catch((err) => {
    console.warn(
      '[CMS Startup] Database migration skipped or DB offline:',
      err instanceof Error ? err.message : String(err)
    );
  });
  startCmsHttpServer();
}
