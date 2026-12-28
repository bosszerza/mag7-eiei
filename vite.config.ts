import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fetchFinnhubCompanyNews } from './api/news';

function parseQueryParam(rawUrl: string, key: string): string {
  const qIndex = rawUrl.indexOf('?');
  if (qIndex === -1) return '';
  const query = rawUrl.slice(qIndex + 1);
  for (const part of query.split('&')) {
    const [k, v = ''] = part.split('=');
    if (decodeURIComponent(k) === key) {
      return decodeURIComponent(v);
    }
  }
  return '';
}

function finnhubDevApiPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'finnhub-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/news', async (rawReq, res, next) => {
        const req = rawReq as { method?: string; url?: string };
        if (req.method !== 'GET') {
          next();
          return;
        }

        try {
          const reqUrl = req.url ?? '';
          const symbol = parseQueryParam(reqUrl, 'symbol');
          const forceRefresh = parseQueryParam(reqUrl, 'refresh') === '1';

          const payload = await fetchFinnhubCompanyNews(symbol, {
            polygonApiKey: env.POLYGON_API_KEY || env.MASSIVE_API_KEY,
            finnhubApiKey: env.FINNHUB_API_KEY,
            geminiApiKey: env.GEMINI_API_KEY,
            geminiModel: env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
            forceRefresh,
          });

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(payload));
        } catch {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(
            JSON.stringify({
              source: 'fallback',
              translatedByAi: false,
              symbol: '',
              updatedAt: new Date().toISOString(),
              reason: 'dev_middleware_error',
              items: [],
            }),
          );
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss(), finnhubDevApiPlugin(env)],
  };
});
