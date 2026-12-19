import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isSafeUrl,
  isValidEmail,
  sanitizeFilename,
  validatePasswordStrength,
  validateTransferRequest,
  validateUploadMetadata,
} from './validation';
import { parseMarkdownBlocks } from '../components/SafeMarkdown';

test('email and password validators enforce safe constraints', () => {
  assert.equal(isValidEmail('ajanthan@example.com'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(validatePasswordStrength('short1').valid, false);
  assert.equal(validatePasswordStrength('onlyletterslong').valid, false);
  assert.equal(validatePasswordStrength('SecurePass123!').valid, true);
});

test('upload sanitization and metadata checks reject traversal and unsupported types', () => {
  assert.equal(sanitizeFilename('../../etc/passwd.txt').includes('..'), false);
  assert.equal(sanitizeFilename('../../etc/passwd.txt').includes('/'), false);
  assert.equal(validateUploadMetadata('notes.md', 1024).valid, true);
  assert.equal(validateUploadMetadata('doc.pdf', 1024).valid, true);
  assert.equal(validateUploadMetadata('malware.exe', 1024).valid, false);
  assert.equal(validateUploadMetadata('huge.txt', 10 * 1024 * 1024).valid, false);
  assert.equal(validateUploadMetadata('empty.txt', 0).valid, false);
});

test('isSafeUrl blocks javascript: and data: schemes', () => {
  assert.equal(isSafeUrl('https://example.com'), true);
  assert.equal(isSafeUrl('http://localhost:3000'), true);
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('data:text/html,<script>alert(1)</script>'), false);
});

test('transfer validation rejects unowned source or destination', () => {
  assert.equal(
    validateTransferRequest({
      sourceConversationId: 'c1',
      targetProjectId: 'p1',
      availableConversationIds: ['c1'],
      availableProjectIds: ['p1'],
    }).valid,
    true
  );
  assert.equal(
    validateTransferRequest({
      sourceConversationId: 'other',
      targetProjectId: 'p1',
      availableConversationIds: ['c1'],
      availableProjectIds: ['p1'],
    }).valid,
    false
  );
  assert.equal(
    validateTransferRequest({
      sourceConversationId: 'c1',
      targetProjectId: 'other-proj',
      availableConversationIds: ['c1'],
      availableProjectIds: ['p1'],
    }).valid,
    false
  );
});

test('safe markdown parser handles headings, lists, and code blocks cleanly', () => {
  const blocks = parseMarkdownBlocks('# Heading\n\n- one\n- two\n\n```ts\nconst x = 1;\n```');
  assert.equal(blocks.length, 3);
  assert.equal(blocks[0].type, 'heading');
  assert.equal(blocks[1].type, 'list');
  assert.equal(blocks[2].type, 'code');
});
