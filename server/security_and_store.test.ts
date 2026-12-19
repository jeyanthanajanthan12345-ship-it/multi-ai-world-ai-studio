import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  generateSessionToken,
  hashPassword,
  hashToken,
  safeResolveInside,
  SlidingWindowRateLimiter,
  verifyPassword,
} from '../server/security';
import { LocalDataStore } from '../server/store';

test('scrypt password hashing verifies correct password and rejects wrong password', () => {
  const hash = hashPassword('MultiAIWorld2026');
  assert.equal(verifyPassword('MultiAIWorld2026', hash), true);
  assert.equal(verifyPassword('WrongPassword2026', hash), false);
  assert.equal(hash.includes('MultiAIWorld2026'), false);
});

test('session tokens are random and hashed deterministically', () => {
  const t1 = generateSessionToken();
  const t2 = generateSessionToken();
  assert.notEqual(t1, t2);
  assert.equal(hashToken(t1), hashToken(t1));
  assert.notEqual(hashToken(t1), t1);
});

test('safeResolveInside blocks directory traversal attempts', () => {
  const base = path.join(os.tmpdir(), 'maw-uploads-check');
  assert.ok(safeResolveInside(base, 'file-1.txt'));
  assert.equal(safeResolveInside(base, '../secret.json'), null);
  assert.equal(safeResolveInside(base, '../../etc/passwd'), null);
});

test('rate limiter enforces max requests inside window', () => {
  const limiter = new SlidingWindowRateLimiter(2, 1000);
  assert.equal(limiter.check('ip1', 100).allowed, true);
  assert.equal(limiter.check('ip1', 200).allowed, true);
  assert.equal(limiter.check('ip1', 300).allowed, false);
  assert.equal(limiter.check('ip1', 1200).allowed, true);
});

test('store strictly enforces user ownership isolation across records and deletion', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'maw-store-test-'));
  try {
    const store = new LocalDataStore(tmpDir);
    const alice = store.createUser({
      email: 'alice@example.com',
      displayName: 'Alice',
      passwordHash: hashPassword('AlicePass1234'),
      role: 'owner',
    });
    const bob = store.createUser({
      email: 'bob@example.com',
      displayName: 'Bob',
      passwordHash: hashPassword('BobPass1234'),
      role: 'member',
    });

    const aliceProj = store.createProject(alice.id, {
      name: 'Alice Project',
      description: 'Private',
      contextInstructions: 'Secret context',
      defaultSpecialist: 'coding',
    });
    const aliceConv = store.createConversation(alice.id, {
      title: 'Alice Chat',
      specialistId: 'coding',
      projectId: aliceProj.id,
    });
    const aliceMem = store.createMemory(alice.id, {
      title: 'Alice Pref',
      content: 'Use TypeScript',
      category: 'preference',
      active: true,
    });
    const aliceFile = store.saveFile({
      userId: alice.id,
      originalName: 'notes.txt',
      mimeType: 'text/plain',
      extension: '.txt',
      buffer: Buffer.from('Hello Alice'),
      extractedText: 'Hello Alice',
    });

    // Cross-account reads/mutations must be denied.
    assert.equal(store.getConversation(bob.id, aliceConv.id), null);
    assert.equal(store.updateConversation(bob.id, aliceConv.id, { title: 'Hacked' }), null);
    assert.equal(store.deleteConversation(bob.id, aliceConv.id), false);
    assert.equal(store.getProject(bob.id, aliceProj.id), null);
    assert.equal(store.updateMemory(bob.id, aliceMem.id, { content: 'Hacked' }), null);
    assert.equal(store.deleteMemory(bob.id, aliceMem.id), false);
    assert.equal(store.getFile(bob.id, aliceFile.id), null);
    assert.equal(store.deleteFile(bob.id, aliceFile.id), false);

    // Owner CRUD succeeds and export excludes passwordHash.
    const exported = store.exportAccount(alice.id);
    assert.ok(exported);
    assert.equal('passwordHash' in exported.user, false);
    assert.equal(exported.conversations.length, 1);
    assert.equal(exported.projects.length, 1);
    assert.equal(exported.memories.length, 1);
    assert.equal(exported.files.length, 1);

    // Deleting project unassigns conversation without deleting it.
    assert.equal(store.deleteProject(alice.id, aliceProj.id), true);
    assert.equal(store.getConversation(alice.id, aliceConv.id)?.projectId, null);

    // Account deletion cleans up records and disk files.
    assert.equal(store.deleteAccount(alice.id), true);
    assert.equal(store.findUserById(alice.id), undefined);
    assert.equal(store.listFiles(alice.id).length, 0);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
