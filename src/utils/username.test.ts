import test from 'node:test';
import assert from 'node:assert/strict';
import { validateUsername } from './username';
import { parseStudentCsv } from './scoring';

test('validateUsername accepts valid lowercase usernames', () => {
  for (const valid of ['budi', 'nadia.putri', 'siswa_01', 'guru-sdn-1', 'a1b2', 'Budi.Santoso01']) {
    const res = validateUsername(valid);
    assert.equal(res.valid, true, `expected ${valid} to be valid`);
    assert.equal(res.username, valid.trim().toLowerCase());
  }
});

test('validateUsername rejects trailing dots, leading dots, consecutive dots, spaces, and invalid lengths', () => {
  const cases = [
    { input: '', label: 'empty' },
    { input: 'abc', label: 'too short' },
    { input: 'a'.repeat(33), label: 'too long' },
    { input: 'budi.', label: 'trailing dot' },
    { input: '.budi', label: 'leading dot' },
    { input: 'budi_', label: 'trailing underscore' },
    { input: '-budi', label: 'leading hyphen' },
    { input: 'budi..01', label: 'consecutive dots' },
    { input: 'budi santoso', label: 'internal space' },
    { input: 'budi@mail.com', label: 'contains @' },
    { input: 'budi!', label: 'special char' },
  ];

  for (const c of cases) {
    const res = validateUsername(c.input);
    assert.equal(res.valid, false, `expected ${c.label} (${c.input}) to be rejected`);
    assert.ok(res.error && res.error.length > 5);
  }
});

test('parseStudentCsv rejects rows with invalid usernames such as trailing dot', () => {
  const csv = `nama_lengkap,nisn,kelas,username,password_awal
"Siti Rahma",0012345678,6A,siti.rahma,belajar123
"Andi Pratama",0012345679,6A,andi.,belajar123
"Dina Sari",0012345680,6A,dina..sari,belajar123`;
  const parsed = parseStudentCsv(csv);
  assert.equal(parsed.rows.length, 1);
  assert.equal(parsed.rows[0].username, 'siti.rahma');
  assert.equal(parsed.errors.length, 2);
  assert.ok(parsed.errors[0].includes('diawali dan diakhiri'));
  assert.ok(parsed.errors[1].includes('dua titik berurutan'));
});
