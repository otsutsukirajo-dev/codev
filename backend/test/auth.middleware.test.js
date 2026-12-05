import assert from 'node:assert/strict';
import test from 'node:test';
import { getSessionToken } from '../src/middlewares/auth.middleware.js';

function requestWith(authorization, cookies = {}) {
  return {
    cookies,
    get: (name) => (name === 'authorization' ? authorization : undefined),
  };
}

test('native Bearer tokens are accepted case-insensitively', () => {
  assert.equal(getSessionToken(requestWith('bEaReR mobile-token')), 'mobile-token');
});

test('web session cookies take precedence over a Bearer token', () => {
  assert.equal(
    getSessionToken(requestWith('Bearer mobile-token', { ha_session: 'web-cookie' })),
    'web-cookie',
  );
});

test('a request without either session credential has no token', () => {
  assert.equal(getSessionToken(requestWith(undefined)), undefined);
});
