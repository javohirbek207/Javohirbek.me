import { processContactSubmission } from '../server/contactCore.mjs';

export default async function handler(req, res) {
  let body = req.body;

  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const result = await processContactSubmission({
    method: req.method,
    headers: req.headers,
    remoteAddress: req.socket?.remoteAddress || 'unknown',
    body: body || {},
    env: process.env,
  });

  Object.entries(result.headers).forEach(([key, value]) => {
    res.setHeader(key, value);
  });

  if (result.body === null) {
    res.status(result.status).end();
    return;
  }

  res.status(result.status).json(result.body);
}
