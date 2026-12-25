import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError } from './apiError';
import {
  buildPrivateStoragePath,
  formatFriendlyUploadError,
  MAX_FILE_SIZE_BYTES,
  resolveUploadContentType,
  validateUploadFile,
} from './storagePath';

const SAMPLE_UID = '11111111-2222-3333-4444-555555555555';
const SAMPLE_UUID = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';

test('buildPrivateStoragePath always roots paths at uploads/<uid>/...', () => {
  assert.equal(
    buildPrivateStoragePath({
      uid: SAMPLE_UID,
      folder: 'avatars',
      fileName: 'Profil Guru.JPG',
      uuid: SAMPLE_UUID,
    }),
    `uploads/${SAMPLE_UID}/avatars/${SAMPLE_UUID}.jpg`
  );

  assert.equal(
    buildPrivateStoragePath({
      uid: SAMPLE_UID,
      folder: 'questions',
      fileName: 'diagram.PNG',
      uuid: SAMPLE_UUID,
    }),
    `uploads/${SAMPLE_UID}/questions/${SAMPLE_UUID}.png`
  );

  assert.equal(
    buildPrivateStoragePath({
      uid: SAMPLE_UID,
      chapterId: 'BAB-MTK-01',
      fileName: 'Ringkasan.PDF',
      uuid: SAMPLE_UUID,
    }),
    `uploads/${SAMPLE_UID}/materials/bab-mtk-01/${SAMPLE_UUID}.pdf`
  );

  assert.equal(
    buildPrivateStoragePath({
      uid: SAMPLE_UID,
      fileName: 'catatan.txt',
      uuid: SAMPLE_UUID,
    }),
    `uploads/${SAMPLE_UID}/${SAMPLE_UUID}.txt`
  );
});

test('buildPrivateStoragePath strips traversal and duplicate uploads prefix', () => {
  const paths = [
    buildPrivateStoragePath({
      uid: SAMPLE_UID,
      folder: 'uploads/avatars',
      fileName: 'foto.webp',
      uuid: SAMPLE_UUID,
    }),
    buildPrivateStoragePath({
      uid: SAMPLE_UID,
      folder: '../admin/secret',
      fileName: 'x.png',
      uuid: SAMPLE_UUID,
    }),
    buildPrivateStoragePath({
      uid: SAMPLE_UID,
      folder: '/materials/../../other-user/',
      fileName: 'doc.pdf',
      uuid: SAMPLE_UUID,
    }),
  ];

  for (const p of paths) {
    const segs = p.split('/');
    assert.equal(segs[0], 'uploads');
    assert.equal(segs[1], SAMPLE_UID);
    assert.ok(!segs.includes('..'));
    assert.ok(!segs.includes('.'));
  }

  assert.equal(paths[0], `uploads/${SAMPLE_UID}/avatars/${SAMPLE_UUID}.webp`);
});

test('buildPrivateStoragePath rejects invalid uid values', () => {
  for (const badUid of ['', '   ', 'a/b', '..', 'a\\b']) {
    assert.throws(
      () =>
        buildPrivateStoragePath({
          uid: badUid,
          folder: 'avatars',
          fileName: 'a.jpg',
          uuid: SAMPLE_UUID,
        }),
      (err) => err instanceof ApiError && err.status === 401
    );
  }
});

test('validateUploadFile allows exact bucket formats up to 15 MB', () => {
  const allowed = ['a.pdf', 'a.doc', 'a.docx', 'a.txt', 'a.png', 'a.jpg', 'a.jpeg', 'a.webp'];
  for (const name of allowed) {
    assert.ok(validateUploadFile({ fileName: name, sizeBytes: 1024 }).startsWith('.'));
  }
  assert.equal(validateUploadFile({ fileName: 'ok.pdf', sizeBytes: MAX_FILE_SIZE_BYTES }), '.pdf');

  // Image-only folders reject documents
  assert.equal(validateUploadFile({ fileName: 'avatar.jpg', sizeBytes: 2048, folder: 'avatars' }), '.jpg');
  assert.equal(validateUploadFile({ fileName: 'q.webp', sizeBytes: 2048, folder: 'questions' }), '.webp');
  assert.throws(
    () => validateUploadFile({ fileName: 'avatar.pdf', sizeBytes: 2048, folder: 'avatars' }),
    (err) => err instanceof ApiError && err.status === 400
  );

  // Disallowed extensions, empty files, and >15 MB files are rejected
  for (const badName of ['bad.svg', 'bad.gif', 'bad.heic', 'bad.exe', 'noext']) {
    assert.throws(
      () => validateUploadFile({ fileName: badName, sizeBytes: 1024 }),
      (err) => err instanceof ApiError && err.status === 400
    );
  }
  assert.throws(
    () => validateUploadFile({ fileName: 'empty.png', sizeBytes: 0 }),
    (err) => err instanceof ApiError && err.status === 400
  );
  assert.throws(
    () => validateUploadFile({ fileName: 'big.pdf', sizeBytes: MAX_FILE_SIZE_BYTES + 1 }),
    (err) => err instanceof ApiError && err.status === 413
  );
});

test('resolveUploadContentType maps allowed extensions reliably', () => {
  assert.equal(resolveUploadContentType('foto.jpg', ''), 'image/jpeg');
  assert.equal(resolveUploadContentType('foto.JPG', 'image/jpg'), 'image/jpeg');
  assert.equal(resolveUploadContentType('modul.pdf', ''), 'application/pdf');
  assert.equal(
    resolveUploadContentType('materi.docx', 'application/octet-stream'),
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  );
});

test('formatFriendlyUploadError hides raw English RLS/storage errors with Indonesian copy', () => {
  const rlsAvatar = formatFriendlyUploadError(
    { message: 'new row violates row-level security policy' },
    { folder: 'avatars' }
  );
  assert.equal(rlsAvatar.status, 403);
  assert.ok(rlsAvatar.message.includes('Foto gagal diunggah'));
  assert.ok(!rlsAvatar.message.toLowerCase().includes('row-level security'));

  const rlsMaterial = formatFriendlyUploadError(
    { message: 'new row violates row-level security policy' },
    { chapterId: 'ch-1' }
  );
  assert.equal(rlsMaterial.status, 403);
  assert.ok(rlsMaterial.message.includes('Berkas gagal diunggah'));

  const mimeErr = formatFriendlyUploadError(
    { message: 'mime type image/svg+xml is not supported' },
    { folder: 'questions' }
  );
  assert.equal(mimeErr.status, 400);
  assert.ok(mimeErr.message.includes('Format gambar tidak didukung'));

  const sizeErr = formatFriendlyUploadError(
    { message: 'The object exceeded the maximum allowed size' },
    { folder: 'avatars' }
  );
  assert.equal(sizeErr.status, 413);
  assert.ok(sizeErr.message.includes('15 MB'));

  const rpcErr = formatFriendlyUploadError(
    { message: 'PS403|FORBIDDEN|Anda tidak berhak mengunggah ke bab ini.' },
    { chapterId: 'ch-1' }
  );
  assert.equal(rpcErr.status, 403);
  assert.equal(rpcErr.message, 'Anda tidak berhak mengunggah ke bab ini.');
});
