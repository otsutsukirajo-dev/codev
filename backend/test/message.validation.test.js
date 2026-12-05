import assert from 'node:assert/strict';
import test from 'node:test';
import { validateMessageInput } from '../src/validations/message.validation.js';

test('message text is trimmed before storage', () => {
  assert.equal(validateMessageInput({ body: '  Bonjour  ' }), 'Bonjour');
});

test('empty messages are rejected', () => {
  assert.throws(
    () => validateMessageInput({ body: ' \n ' }),
    (error) => error.status === 400 && error.code === 'INVALID_MESSAGE',
  );
});

test('messages over 4000 characters are rejected', () => {
  assert.throws(
    () => validateMessageInput({ body: 'a'.repeat(4001) }),
    (error) => error.status === 400 && error.code === 'INVALID_MESSAGE',
  );
});

test('non-text message bodies are rejected', () => {
  assert.throws(
    () => validateMessageInput({ body: 42 }),
    (error) => error.status === 400 && error.code === 'INVALID_MESSAGE',
  );
});
