export type AssignmentFilterStatus = 'all' | 'assigned' | 'unassigned';

export function togglePackageSelection(selectedIds: string[], packageId: string): string[] {
  if (!packageId) return selectedIds;
  if (selectedIds.includes(packageId)) {
    return selectedIds.filter((id) => id !== packageId);
  }
  return [...selectedIds, packageId];
}

export function resolvePackagesToAssign(selectedIds: string[], fallbackPackageId: string): string[] {
  const uniqueSelected = Array.from(new Set(selectedIds.map((id) => id.trim()).filter(Boolean)));
  if (uniqueSelected.length > 0) return uniqueSelected;
  const fallback = fallbackPackageId.trim();
  return fallback ? [fallback] : [];
}

export function isPackageAssignedToTarget(
  assignments: Array<{ class_id?: string | null }>,
  targetClassId: string
): boolean {
  const normalizedTarget = targetClassId.trim();
  return assignments.some((a) => {
    const assignedClass = (a.class_id ?? '').trim();
    return assignedClass === normalizedTarget;
  });
}

export function hasPackageAssignment(
  assignments: Array<{ class_id?: string | null }>,
  targetClassId: string
): boolean {
  if (assignments.length === 0) return false;
  const normalizedTarget = targetClassId.trim();
  if (!normalizedTarget) {
    return true;
  }
  return assignments.some((a) => {
    const assignedClass = (a.class_id ?? '').trim();
    return assignedClass === normalizedTarget || assignedClass === '';
  });
}

export function filterPackagesByAssignmentStatus<
  T extends { assignments: Array<{ class_id?: string | null }> }
>(packages: T[], status: AssignmentFilterStatus, targetClassId: string): T[] {
  if (status === 'all') return packages;
  return packages.filter((pkg) => {
    const assigned = hasPackageAssignment(pkg.assignments, targetClassId);
    return status === 'assigned' ? assigned : !assigned;
  });
}

export function summarizeAssignmentCounts<
  T extends { assignments: Array<{ class_id?: string | null }> }
>(
  packages: T[],
  targetClassId: string
): { total: number; assigned: number; unassigned: number } {
  let assigned = 0;
  for (const pkg of packages) {
    if (hasPackageAssignment(pkg.assignments, targetClassId)) {
      assigned += 1;
    }
  }
  return {
    total: packages.length,
    assigned,
    unassigned: packages.length - assigned,
  };
}
