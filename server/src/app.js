import http from 'node:http';
import { URL } from 'node:url';

export class App {
  constructor() {
    this.routes = [];
  }

  use(method, pathPattern, ...handlers) {
    // Convert path pattern like "/api/habits/:id" into regex and param names
    const paramNames = [];
    const regexPath = pathPattern
      .replace(/:([a-zA-Z0-9_]+)/g, (_, paramName) => {
        paramNames.push(paramName);
        return '([^/]+)';
      })
      .replace(/\//g, '\\/');

    const regex = new RegExp(`^${regexPath}$`);
    this.routes.push({
      method: method.toUpperCase(),
      pattern: pathPattern,
      regex,
      paramNames,
      handlers
    });
  }

  get(path, ...handlers) { this.use('GET', path, ...handlers); }
  post(path, ...handlers) { this.use('POST', path, ...handlers); }
  put(path, ...handlers) { this.use('PUT', path, ...handlers); }
  delete(path, ...handlers) { this.use('DELETE', path, ...handlers); }

  async handleRequest(req, res) {
    // 1. CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    // Helper functions for JSON responses
    res.json = (data, statusCode = 200) => {
      res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(data));
    };

    res.error = (message, statusCode = 400) => {
      res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: message }));
    };

    // 2. Parse URL and Query
    const protocol = req.connection?.encrypted ? 'https' : 'http';
    const host = req.headers.host || 'localhost:5000';
    const parsedUrl = new URL(req.url, `${protocol}://${host}`);
    const pathname = parsedUrl.pathname;
    req.pathname = pathname;
    req.query = Object.fromEntries(parsedUrl.searchParams.entries());

    // 3. Parse JSON Body for POST/PUT/PATCH
    if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
      try {
        req.body = await this.parseBody(req);
      } catch (err) {
        return res.error('Noto\'g\'ri JSON ma\'lumot yuborildi', 400);
      }
    } else {
      req.body = {};
    }

    // 4. Find matching route
    for (const route of this.routes) {
      if (route.method !== req.method) continue;
      const match = pathname.match(route.regex);
      if (match) {
        const params = {};
        route.paramNames.forEach((name, i) => {
          params[name] = decodeURIComponent(match[i + 1]);
        });
        req.params = params;

        // Execute handlers in chain
        try {
          for (const handler of route.handlers) {
            let calledNext = false;
            const next = () => { calledNext = true; };
            await handler(req, res, params, next);
            if (!calledNext && res.writableEnded) {
              return;
            }
          }
          return;
        } catch (err) {
          console.error(`Route error [${req.method} ${pathname}]:`, err);
          if (!res.writableEnded) {
            return res.error(err.message || 'Serverda ichki xatolik yuz berdi', 500);
          }
          return;
        }
      }
    }

    // Not Found
    res.error(`Endpoint topilmadi: ${req.method} ${pathname}`, 404);
  }

  parseBody(req) {
    return new Promise((resolve, reject) => {
      let bodyStr = '';
      req.on('data', chunk => {
        bodyStr += chunk;
        if (bodyStr.length > 5 * 1024 * 1024) { // 5MB limit
          reject(new Error('So\'rov hajmi juda katta'));
        }
      });
      req.on('end', () => {
        if (!bodyStr.trim()) {
          resolve({});
          return;
        }
        try {
          resolve(JSON.parse(bodyStr));
        } catch (e) {
          reject(e);
        }
      });
      req.on('error', reject);
    });
  }

  listen(port, callback) {
    const server = http.createServer((req, res) => this.handleRequest(req, res));
    return server.listen(port, callback);
  }
}
