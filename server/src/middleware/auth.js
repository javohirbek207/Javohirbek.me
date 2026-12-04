import { verifyToken } from '../utils/jwt.js';
import { db } from '../db/database.js';
import { config } from '../config.js';

export function authenticate(req) {
  const authHeader = req.headers['authorization'] || req.headers['Authorization'];
  if (!authHeader) return null;

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return null;

  const token = parts[1];
  const payload = verifyToken(token, config.jwtSecret);
  if (!payload || !payload.userId) return null;

  const user = db.findById('users', payload.userId);
  if (!user) return null;

  return user;
}

export function requireAuth(handler) {
  return async (req, res, params) => {
    const user = authenticate(req);
    if (!user) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Avtorizatsiyadan o\'tilmagan. Iltimos, tizimga kiring.' }));
      return;
    }
    req.user = user;
    return handler(req, res, params);
  };
}
