/**
 * Shared serverless/Node handler core for POST /api/contact.
 * Keeps all tokens/API keys strictly server-side (process.env).
 */

const DEFAULT_RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const DEFAULT_RATE_MAX = 5;

const PROD_ALLOWED_ORIGINS = new Set([
  'https://javohirbek.me',
  'https://www.javohirbek.me',
]);

const DEV_ALLOWED_ORIGINS = new Set([
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

const rateLimitStore = new Map();

/**
 * Strip ASCII control characters and raw HTML tags, then trim.
 */
export function sanitizePlainText(input) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]*>/g, '')
    .trim();
}

/**
 * Escape special characters for safe Telegram HTML parse_mode and email HTML.
 */
export function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Validate contact payload fields.
 */
export function validateContactPayload(body) {
  const name = sanitizePlainText(body?.name ?? '');
  const email = sanitizePlainText(body?.email ?? '').toLowerCase();
  const message = sanitizePlainText(body?.message ?? '');
  const honeypot = typeof body?.website === 'string' ? body.website.trim() : '';

  if (honeypot.length > 0) {
    return { ok: true, isSpam: true, data: { name, email, message } };
  }

  if (!name || !email || !message) {
    return { ok: false, status: 400, code: 'REQUIRED_FIELDS', error: 'All fields are required.' };
  }

  if (name.length < 2 || name.length > 80) {
    return { ok: false, status: 400, code: 'INVALID_NAME_LENGTH', error: 'Name must be between 2 and 80 characters.' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(email) || email.length > 120) {
    return { ok: false, status: 400, code: 'INVALID_EMAIL', error: 'Invalid email address.' };
  }

  if (message.length < 10) {
    return { ok: false, status: 400, code: 'MESSAGE_TOO_SHORT', error: 'Message must be at least 10 characters.' };
  }

  if (message.length > 1000) {
    return { ok: false, status: 400, code: 'MESSAGE_TOO_LONG', error: 'Message must be at most 1000 characters.' };
  }

  return {
    ok: true,
    isSpam: false,
    data: { name, email, message },
  };
}

/**
 * Check if Origin header is permitted.
 */
export function isOriginAllowed(origin, allowDevOrigins = process.env.NODE_ENV !== 'production') {
  if (!origin) return true; // Same-origin curl / server calls without Origin header
  if (PROD_ALLOWED_ORIGINS.has(origin)) return true;
  if (allowDevOrigins && DEV_ALLOWED_ORIGINS.has(origin)) return true;
  return false;
}

/**
 * Sliding-window IP rate limiter.
 */
export function checkRateLimit(ip, {
  store = rateLimitStore,
  windowMs = DEFAULT_RATE_WINDOW_MS,
  maxRequests = DEFAULT_RATE_MAX,
  now = Date.now(),
} = {}) {
  const key = ip || 'unknown';
  const timestamps = (store.get(key) || []).filter((ts) => now - ts < windowMs);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    store.set(key, timestamps);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  timestamps.push(now);
  store.set(key, timestamps);
  return { allowed: true, remaining: maxRequests - timestamps.length, retryAfterSec: 0 };
}

export function extractClientIp(headers = {}, remoteAddress = 'unknown') {
  const forwarded = headers['x-forwarded-for'] || headers['X-Forwarded-For'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = headers['x-real-ip'] || headers['X-Real-IP'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return remoteAddress || 'unknown';
}

/**
 * Process a contact submission and deliver via Telegram Bot API (and/or Resend).
 */
export async function processContactSubmission({
  method,
  headers = {},
  remoteAddress = 'unknown',
  body = {},
  env = process.env,
  fetchImpl = globalThis.fetch,
  rateStore = rateLimitStore,
  rateMax = DEFAULT_RATE_MAX,
  rateWindowMs = DEFAULT_RATE_WINDOW_MS,
} = {}) {
  const origin = headers.origin || headers.Origin || '';
  const allowDev = env.NODE_ENV !== 'production';

  if (!isOriginAllowed(origin, allowDev)) {
    return {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
      body: { ok: false, code: 'FORBIDDEN_ORIGIN', error: 'Origin not allowed.' },
    };
  }

  const corsHeaders = {
    'Content-Type': 'application/json',
    'Vary': 'Origin',
    ...(origin ? { 'Access-Control-Allow-Origin': origin } : { 'Access-Control-Allow-Origin': 'https://javohirbek.me' }),
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (method === 'OPTIONS') {
    return { status: 204, headers: corsHeaders, body: null };
  }

  if (method !== 'POST') {
    return {
      status: 405,
      headers: { ...corsHeaders, Allow: 'POST, OPTIONS' },
      body: { ok: false, code: 'METHOD_NOT_ALLOWED', error: 'Method not allowed.' },
    };
  }

  const clientIp = extractClientIp(headers, remoteAddress);
  const rate = checkRateLimit(clientIp, {
    store: rateStore,
    windowMs: rateWindowMs,
    maxRequests: rateMax,
  });

  if (!rate.allowed) {
    return {
      status: 429,
      headers: { ...corsHeaders, 'Retry-After': String(rate.retryAfterSec) },
      body: {
        ok: false,
        code: 'RATE_LIMITED',
        retryAfterSec: rate.retryAfterSec,
        error: 'Too many requests. Please try again later.',
      },
    };
  }

  const validation = validateContactPayload(body);
  if (!validation.ok) {
    return {
      status: validation.status,
      headers: corsHeaders,
      body: { ok: false, code: validation.code, error: validation.error },
    };
  }

  // Silently swallow honeypot bots
  if (validation.isSpam) {
    return {
      status: 200,
      headers: corsHeaders,
      body: { ok: true, filtered: true },
    };
  }

  const { name, email, message } = validation.data;

  // Optional Cloudflare Turnstile verification if TURNSTILE_SECRET_KEY is configured
  if (env.TURNSTILE_SECRET_KEY) {
    const token = typeof body?.turnstileToken === 'string' ? body.turnstileToken.trim() : '';
    if (!token) {
      return {
        status: 400,
        headers: corsHeaders,
        body: { ok: false, code: 'CAPTCHA_REQUIRED', error: 'Verification challenge required.' },
      };
    }

    const verifyRes = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET_KEY,
        response: token,
        remoteip: clientIp,
      }).toString(),
    });
    const verifyData = await verifyRes.json();
    if (!verifyData?.success) {
      return {
        status: 400,
        headers: corsHeaders,
        body: { ok: false, code: 'CAPTCHA_FAILED', error: 'Verification challenge failed.' },
      };
    }
  }

  const hasTelegram = Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID);
  const hasResend = Boolean(env.RESEND_API_KEY);
  const allowFormSubmit = env.DISABLE_FORMSUBMIT !== 'true';
  const toEmail = env.CONTACT_TO_EMAIL || 'javohirbekandjam@gmail.com';

  if (!hasTelegram && !hasResend && !allowFormSubmit) {
    return {
      status: 503,
      headers: corsHeaders,
      body: {
        ok: false,
        code: 'SERVER_NOT_CONFIGURED',
        error: 'Contact delivery is not configured on the server.',
      },
    };
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message);
  const timestamp = new Date().toISOString();
  const deliveredVia = [];

  if (hasTelegram) {
    const telegramBase = env.TELEGRAM_API_BASE || 'https://api.telegram.org';
    const telegramText = [
      '<b>New Portfolio Message (javohirbek.me)</b>',
      '',
      `<b>Name:</b> ${safeName}`,
      `<b>Email:</b> ${safeEmail}`,
      `<b>IP:</b> <code>${escapeHtml(clientIp)}</code>`,
      `<b>Time (UTC):</b> <code>${timestamp}</code>`,
      '',
      '<b>Message:</b>',
      `<pre>${safeMessage}</pre>`,
    ].join('\n');

    const tgRes = await fetchImpl(`${telegramBase}/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text: telegramText,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    const tgJson = await tgRes.json().catch(() => ({}));
    if (!tgRes.ok || !tgJson?.ok) {
      return {
        status: 502,
        headers: corsHeaders,
        body: { ok: false, code: 'DELIVERY_FAILED', error: 'Failed to deliver notification.' },
      };
    }
    deliveredVia.push('telegram');
  }

  if (hasResend) {
    const fromEmail = env.RESEND_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>';
    const resendBase = env.RESEND_API_BASE || 'https://api.resend.com';

    const emailRes = await fetchImpl(`${resendBase}/emails`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        html: `<p><strong>Name:</strong> ${safeName}</p><p><strong>Email:</strong> ${safeEmail}</p><p><strong>Message:</strong></p><pre>${safeMessage}</pre>`,
      }),
    });

    if (!emailRes.ok && deliveredVia.length === 0) {
      return {
        status: 502,
        headers: corsHeaders,
        body: { ok: false, code: 'DELIVERY_FAILED', error: 'Failed to send email.' },
      };
    }
    if (emailRes.ok) {
      deliveredVia.push('resend');
    }
  }

  // Zero-config email fallback: forward sanitized payload to FormSubmit -> Gmail
  if (!hasResend && !hasTelegram && allowFormSubmit) {
    const formSubmitBase = env.FORMSUBMIT_API_BASE || 'https://formsubmit.co';
    const fsRes = await fetchImpl(`${formSubmitBase}/ajax/${encodeURIComponent(toEmail)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Origin': 'https://javohirbek.me',
        'Referer': 'https://javohirbek.me/',
      },
      body: JSON.stringify({
        name: safeName,
        email: safeEmail,
        message: safeMessage,
        _subject: `Portfolio message from ${safeName}`,
        _replyto: email,
        _template: 'table',
      }),
    });

    const fsJson = await fsRes.json().catch(() => ({}));
    const isSuccess = fsRes.ok && (fsJson?.success === true || fsJson?.success === 'true');
    if (!isSuccess) {
      const needsActivation =
        typeof fsJson?.message === 'string' && /activat/i.test(fsJson.message);
      return {
        status: 502,
        headers: corsHeaders,
        body: {
          ok: false,
          code: needsActivation ? 'EMAIL_ACTIVATION_NEEDED' : 'DELIVERY_FAILED',
          error: needsActivation
            ? 'Email form activation link was sent to your Gmail. Please confirm it once.'
            : 'Failed to send email.',
        },
      };
    }
    deliveredVia.push('formsubmit');
  }

  return {
    status: 200,
    headers: corsHeaders,
    body: {
      ok: true,
      deliveredVia,
    },
  };
}
