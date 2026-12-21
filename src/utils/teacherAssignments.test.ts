import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterPackagesByAssignmentStatus,
  hasPackageAssignment,
  isPackageAssignedToTarget,
  resolvePackagesToAssign,
  summarizeAssignmentCounts,
  togglePackageSelection,
} from './teacherAssignments';

test('togglePackageSelection adds and removes package IDs cleanly', () => {
  const step1 = togglePackageSelection([], 'pkg-1');
  assert.deepEqual(step1, ['pkg-1']);
  const step2 = togglePackageSelection(step1, 'pkg-2');
  assert.deepEqual(step2, ['pkg-1', 'pkg-2']);
  const step3 = togglePackageSelection(step2, 'pkg-1');
  assert.deepEqual(step3, ['pkg-2']);
});

test('resolvePackagesToAssign prefers checked packages and falls back to dropdown package', () => {
  assert.deepEqual(resolvePackagesToAssign(['pkg-2', 'pkg-3', 'pkg-2'], 'pkg-1'), ['pkg-2', 'pkg-3']);
  assert.deepEqual(resolvePackagesToAssign([], 'pkg-1'), ['pkg-1']);
  assert.deepEqual(resolvePackagesToAssign([], ''), []);
});

test('isPackageAssignedToTarget matches school-wide vs class-specific assignments', () => {
  const schoolWideOnly = [{ class_id: null }];
  assert.equal(isPackageAssignedToTarget(schoolWideOnly, ''), true);
  assert.equal(isPackageAssignedToTarget(schoolWideOnly, 'cls-6a'), false);

  const classSpecific = [{ class_id: 'cls-6a' }];
  assert.equal(isPackageAssignedToTarget(classSpecific, ''), false);
  assert.equal(isPackageAssignedToTarget(classSpecific, 'cls-6a'), true);
});

test('hasPackageAssignment, filterPackagesByAssignmentStatus, and summarizeAssignmentCounts work across targets', () => {
  const samplePackages = [
    { id: 'p-school', assignments: [{ class_id: null }] },
    { id: 'p-6a', assignments: [{ class_id: 'cls-6a' }] },
    { id: 'p-none', assignments: [] },
  ];

  assert.equal(hasPackageAssignment(samplePackages[1].assignments, ''), true);
  assert.equal(hasPackageAssignment(samplePackages[1].assignments, 'cls-6b'), false);
  assert.equal(hasPackageAssignment(samplePackages[0].assignments, 'cls-6b'), true);

  // School-wide target ('')
  assert.deepEqual(summarizeAssignmentCounts(samplePackages, ''), {
    total: 3,
    assigned: 2,
    unassigned: 1,
  });
  assert.deepEqual(
    filterPackagesByAssignmentStatus(samplePackages, 'assigned', '').map((p) => p.id),
    ['p-school', 'p-6a']
  );
  assert.deepEqual(
    filterPackagesByAssignmentStatus(samplePackages, 'unassigned', '').map((p) => p.id),
    ['p-none']
  );

  // Specific class 'cls-6b'
  assert.deepEqual(summarizeAssignmentCounts(samplePackages, 'cls-6b'), {
    total: 3,
    assigned: 1,
    unassigned: 2,
  });
  assert.deepEqual(
    filterPackagesByAssignmentStatus(samplePackages, 'assigned', 'cls-6b').map((p) => p.id),
    ['p-school']
  );
  assert.deepEqual(
    filterPackagesByAssignmentStatus(samplePackages, 'unassigned', 'cls-6b').map((p) => p.id),
    ['p-6a', 'p-none']
  );
});
