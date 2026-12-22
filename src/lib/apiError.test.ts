import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, parseApiTarget, parseRpcError, toSupabaseAuthEmail } from './apiError';
import { resolveAssetUrl } from './assetUrl';
import { normalizeStoredFileRef } from '../utils/questionBank';

test('parseRpcError parses PS<status>|<message>', () => {
  const err = parseRpcError({ message: 'PS403|Akses ditolak untuk sekolah lain.' });
  assert.ok(err instanceof ApiError);
  assert.equal(err.status, 403);
  assert.equal(err.code, undefined);
  assert.equal(err.message, 'Akses ditolak untuk sekolah lain.');
});

test('parseRpcError parses PS<status>|<CODE>|<message>', () => {
  const err = parseRpcError({ message: 'PS409|USERNAME_TAKEN|Username sudah dipakai.' });
  assert.equal(err.status, 409);
  assert.equal(err.code, 'USERNAME_TAKEN');
  assert.equal(err.message, 'Username sudah dipakai.');
});

test('parseRpcError extracts PS error even with Postgres prefix', () => {
  const err = parseRpcError({ message: 'ERROR: PS401|UNAUTHORIZED|Sesi tidak valid.' });
  assert.equal(err.status, 401);
  assert.equal(err.code, 'UNAUTHORIZED');
  assert.equal(err.message, 'Sesi tidak valid.');
});

test('parseRpcError translates common Supabase Auth errors', () => {
  assert.equal(parseRpcError({ message: 'Invalid login credentials' }).message, 'Username atau kata sandi salah.');
  assert.equal(parseRpcError({ message: 'User already registered' }).status, 409);
  assert.equal(parseRpcError({ message: 'Password should be at least 6 characters.' }).status, 400);
});

test('toSupabaseAuthEmail converts username to @paketsinau.local', () => {
  assert.equal(toSupabaseAuthEmail('Budi.01'), 'budi.01@paketsinau.local');
  assert.equal(toSupabaseAuthEmail('admin@paketsinau.local'), 'admin@paketsinau.local');
  assert.equal(toSupabaseAuthEmail('   '), '');
});

test('parseApiTarget strips /api prefix and parses query object', () => {
  assert.deepEqual(parseApiTarget('/api/admin/logs?limit=60&schoolId=abc', 'get'), {
    method: 'GET',
    rpcPath: '/admin/logs',
    query: { limit: '60', schoolId: 'abc' },
  });
  assert.deepEqual(parseApiTarget('/api/admin/stats'), {
    method: 'GET',
    rpcPath: '/admin/stats',
    query: {},
  });
});

test('resolveAssetUrl works on root domain (/) and relative base (./)', () => {
  assert.equal(
    resolveAssetUrl('/assets/tka_2026/mtk/q1.png', '/'),
    '/assets/tka_2026/mtk/q1.png'
  );
  assert.equal(
    resolveAssetUrl('/src/assets/images/hero_welcome_3d_1796195365738.jpg', '/'),
    '/src/assets/images/hero_welcome_3d_1796195365738.jpg'
  );
  assert.equal(
    resolveAssetUrl('/assets/tka_2026/mtk/q1.png', './'),
    './assets/tka_2026/mtk/q1.png'
  );
  assert.equal(
    resolveAssetUrl('/assets/tka_2026/mtk/q1.png', '/subpath/'),
    '/subpath/assets/tka_2026/mtk/q1.png'
  );
  assert.equal(
    resolveAssetUrl('https://example.com/file.png', '/'),
    'https://example.com/file.png'
  );
  assert.equal(resolveAssetUrl(null, '/'), '');
});

test('normalizeStoredFileRef unwraps Supabase signed URLs back to storagePath', () => {
  assert.equal(
    normalizeStoredFileRef(
      'https://example-project.supabase.co/storage/v1/object/sign/paket-sinau-materi/questions/u1/img%201.png?token=eyJabc'
    ),
    'questions/u1/img 1.png'
  );
  assert.equal(
    normalizeStoredFileRef('ps-storage://paket-sinau-materi/materials/c1/doc.pdf'),
    'materials/c1/doc.pdf'
  );
  assert.equal(
    normalizeStoredFileRef('/api/files/view/legacy-123.png?exp=123&sig=abc'),
    'legacy-123.png'
  );
  assert.equal(
    normalizeStoredFileRef('/assets/math_sembagi/bab1.png'),
    '/assets/math_sembagi/bab1.png'
  );
});
