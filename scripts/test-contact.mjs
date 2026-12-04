import assert from 'node:assert/strict';
import { processContactSubmission } from '../server/contactCore.mjs';

const receivedTelegramRequests = [];

async function mockTelegramFetch(url, options) {
  const parsedBody = JSON.parse(options?.body || '{}');
  receivedTelegramRequests.push({
    url,
    method: options?.method,
    headers: options?.headers,
    body: parsedBody,
  });
  return {
    ok: true,
    status: 200,
    async json() {
      return { ok: true, result: { message_id: receivedTelegramRequests.length } };
    },
  };
}

const baseEnv = {
  NODE_ENV: 'production',
  TELEGRAM_BOT_TOKEN: 'test-token-123',
  TELEGRAM_CHAT_ID: '99999999',
};

// 1. Valid submission -> reaches Telegram Bot API request
{
  const res = await processContactSubmission({
    method: 'POST',
    headers: { origin: 'https://javohirbek.me', 'x-forwarded-for': '203.0.113.10' },
    body: {
      name: 'Ali Valiyev',
      email: 'ali@example.com',
      message: 'Assalomu alaykum! Loyiha bo‘yicha hamkorlik qilmoqchiman.',
      website: '',
    },
    env: baseEnv,
    fetchImpl: mockTelegramFetch,
    rateStore: new Map(),
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.deepEqual(res.body.deliveredVia, ['telegram']);
  assert.equal(receivedTelegramRequests.length, 1);
  assert.equal(
    receivedTelegramRequests[0].url,
    'https://api.telegram.org/bottest-token-123/sendMessage'
  );
  assert.equal(receivedTelegramRequests[0].body.chat_id, '99999999');
  assert.match(receivedTelegramRequests[0].body.text, /Ali Valiyev/);
  console.log('[PASS] 1. Valid message formatted and dispatched to Telegram API');
}

// 2. Empty form
{
  const res = await processContactSubmission({
    method: 'POST',
    headers: { origin: 'https://javohirbek.me' },
    body: { name: '', email: '', message: '' },
    env: baseEnv,
    fetchImpl: mockTelegramFetch,
    rateStore: new Map(),
  });
  assert.equal(res.status, 400);
  assert.equal(res.body.code, 'REQUIRED_FIELDS');
  console.log('[PASS] 2. Empty form rejected (400 REQUIRED_FIELDS)');
}

// 3. Invalid email
{
  const res = await processContactSubmission({
    method: 'POST',
    headers: { origin: 'https://javohirbek.me' },
    body: { name: 'Ali', email: 'not-an-email', message: 'Salom, bu test xabar.' },
    env: baseEnv,
    fetchImpl: mockTelegramFetch,
    rateStore: new Map(),
  });
  assert.equal(res.status, 400);
  assert.equal(res.body.code, 'INVALID_EMAIL');
  console.log('[PASS] 3. Invalid email rejected (400 INVALID_EMAIL)');
}

// 4. Too short message (<10 chars)
{
  const res = await processContactSubmission({
    method: 'POST',
    headers: { origin: 'https://javohirbek.me' },
    body: { name: 'Ali', email: 'ali@example.com', message: 'Salom' },
    env: baseEnv,
    fetchImpl: mockTelegramFetch,
    rateStore: new Map(),
  });
  assert.equal(res.status, 400);
  assert.equal(res.body.code, 'MESSAGE_TOO_SHORT');
  console.log('[PASS] 4. Short message rejected (400 MESSAGE_TOO_SHORT)');
}

// 5. Too long message (>1000 chars)
{
  const res = await processContactSubmission({
    method: 'POST',
    headers: { origin: 'https://javohirbek.me' },
    body: { name: 'Ali', email: 'ali@example.com', message: 'a'.repeat(1001) },
    env: baseEnv,
    fetchImpl: mockTelegramFetch,
    rateStore: new Map(),
  });
  assert.equal(res.status, 400);
  assert.equal(res.body.code, 'MESSAGE_TOO_LONG');
  console.log('[PASS] 5. Oversized message rejected (400 MESSAGE_TOO_LONG)');
}

// 6. Honeypot spam trap
{
  const countBefore = receivedTelegramRequests.length;
  const res = await processContactSubmission({
    method: 'POST',
    headers: { origin: 'https://javohirbek.me' },
    body: {
      name: 'Bot',
      email: 'bot@spam.com',
      message: 'Buy crypto now! Great offer for you.',
      website: 'https://spam-link.example',
    },
    env: baseEnv,
    fetchImpl: mockTelegramFetch,
    rateStore: new Map(),
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.filtered, true);
  assert.equal(receivedTelegramRequests.length, countBefore);
  console.log('[PASS] 6. Honeypot spam dropped without calling Telegram');
}

// 7. XSS / HTML injection sanitization
{
  const res = await processContactSubmission({
    method: 'POST',
    headers: { origin: 'https://javohirbek.me' },
    body: {
      name: 'Hacker <img src=x onerror=alert(1)>',
      email: 'user@example.com',
      message: 'Hello <script>alert(1)</script> & <b>bold</b> check!',
    },
    env: baseEnv,
    fetchImpl: mockTelegramFetch,
    rateStore: new Map(),
  });
  assert.equal(res.status, 200);
  const lastText = receivedTelegramRequests.at(-1).body.text;
  assert.doesNotMatch(lastText, /<script>/i);
  assert.doesNotMatch(lastText, /onerror=/i);
  assert.match(lastText, /&amp;/);
  console.log('[PASS] 7. XSS/HTML tags stripped and entities escaped');
}

// 8. Unauthorized CORS Origin blocked
{
  const res = await processContactSubmission({
    method: 'POST',
    headers: { origin: 'https://evil-site.example' },
    body: { name: 'Ali', email: 'ali@example.com', message: 'Valid message length here.' },
    env: baseEnv,
    fetchImpl: mockTelegramFetch,
    rateStore: new Map(),
  });
  assert.equal(res.status, 403);
  assert.equal(res.body.code, 'FORBIDDEN_ORIGIN');
  console.log('[PASS] 8. Unauthorized CORS origin rejected (403 FORBIDDEN_ORIGIN)');
}

// 9. Rate limiting (6th rapid request from same IP triggers 429)
{
  const rateStore = new Map();
  const validPayload = {
    name: 'Rate Test',
    email: 'rate@example.com',
    message: 'Testing consecutive requests for rate limit.',
  };
  for (let i = 0; i < 5; i++) {
    const okRes = await processContactSubmission({
      method: 'POST',
      headers: { origin: 'https://javohirbek.me', 'x-forwarded-for': '198.51.100.7' },
      body: validPayload,
      env: baseEnv,
      fetchImpl: mockTelegramFetch,
      rateStore,
    });
    assert.equal(okRes.status, 200);
  }
  const blockedRes = await processContactSubmission({
    method: 'POST',
    headers: { origin: 'https://javohirbek.me', 'x-forwarded-for': '198.51.100.7' },
    body: validPayload,
    env: baseEnv,
    fetchImpl: mockTelegramFetch,
    rateStore,
  });
  assert.equal(blockedRes.status, 429);
  assert.equal(blockedRes.body.code, 'RATE_LIMITED');
  assert.ok(blockedRes.headers['Retry-After']);
  console.log('[PASS] 9. IP Rate limit triggered on 6th rapid request (429 RATE_LIMITED)');
}

// 10. All delivery channels disabled returns clean 503
{
  const res = await processContactSubmission({
    method: 'POST',
    headers: { origin: 'https://javohirbek.me' },
    body: { name: 'Ali', email: 'ali@example.com', message: 'Testing missing server config.' },
    env: { NODE_ENV: 'production', DISABLE_FORMSUBMIT: 'true' },
    fetchImpl: mockTelegramFetch,
    rateStore: new Map(),
  });
  assert.equal(res.status, 503);
  assert.equal(res.body.code, 'SERVER_NOT_CONFIGURED');
  console.log('[PASS] 10. Disabled channels returns 503 SERVER_NOT_CONFIGURED');
}

// 11. Zero-config default delivers to Gmail via FormSubmit
{
  const formSubmitCalls = [];
  const mockFormSubmitFetch = async (url, options) => {
    formSubmitCalls.push({ url, body: JSON.parse(options?.body || '{}') });
    return {
      ok: true,
      status: 200,
      async json() {
        return { success: 'true', message: 'The form was submitted successfully.' };
      },
    };
  };

  const res = await processContactSubmission({
    method: 'POST',
    headers: { origin: 'https://javohirbek.me' },
    body: {
      name: 'Sardor',
      email: 'sardor@example.com',
      message: 'Assalomu alaykum! Email orqali bog‘lanmoqchiman.',
    },
    env: { NODE_ENV: 'production' },
    fetchImpl: mockFormSubmitFetch,
    rateStore: new Map(),
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.deepEqual(res.body.deliveredVia, ['formsubmit']);
  assert.equal(formSubmitCalls.length, 1);
  assert.match(formSubmitCalls[0].url, /javohirbekandjam%40gmail\.com/);
  console.log('[PASS] 11. Zero-config default forwards sanitized message to FormSubmit -> Gmail');
}

console.log('\nAll 11 contact backend security & validation tests PASSED.');
