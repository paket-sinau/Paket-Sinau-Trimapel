import { normalizeSubjectKey, type ExamPackage, type SubjectKey } from '../types/domain';
import { parseTimestampMs } from './date';

export type ExamAssignmentTab = 'all' | 'assigned';

export function isExamAssigned(pkg: Pick<ExamPackage, 'assignmentId'>): boolean {
  return Boolean(pkg.assignmentId && String(pkg.assignmentId).trim());
}

export function isAssignedExamCompleted(
  pkg: Pick<ExamPackage, 'assignmentId' | 'latestResult'>
): boolean {
  return isExamAssigned(pkg) && Boolean(pkg.latestResult);
}

export function countAssignedExams(exams: Array<Pick<ExamPackage, 'assignmentId'>>): number {
  return exams.reduce((sum, pkg) => sum + (isExamAssigned(pkg) ? 1 : 0), 0);
}

export function countPendingAssignedExams(
  exams: Array<Pick<ExamPackage, 'assignmentId' | 'latestResult'>>
): number {
  return exams.reduce(
    (sum, pkg) => sum + (isExamAssigned(pkg) && !pkg.latestResult ? 1 : 0),
    0
  );
}

/**
 * Places teacher-assigned packages (`assignmentId` present) at the top of the list
 * while preserving the original server order within each group.
 */
export function sortStudentExamsByAssignment<T extends Pick<ExamPackage, 'assignmentId'>>(
  exams: T[]
): T[] {
  const assigned: T[] = [];
  const others: T[] = [];
  for (const pkg of exams) {
    if (isExamAssigned(pkg)) {
      assigned.push(pkg);
    } else {
      others.push(pkg);
    }
  }
  return [...assigned, ...others];
}

export function filterAndSortStudentExams<
  T extends Pick<ExamPackage, 'assignmentId' | 'subject'>
>(
  exams: T[],
  options: { assignmentTab: ExamAssignmentTab; subjectFilter: 'all' | SubjectKey }
): T[] {
  const filtered = exams.filter((pkg) => {
    if (options.assignmentTab === 'assigned' && !isExamAssigned(pkg)) {
      return false;
    }
    if (
      options.subjectFilter !== 'all' &&
      normalizeSubjectKey(pkg.subject) !== options.subjectFilter
    ) {
      return false;
    }
    return true;
  });
  return sortStudentExamsByAssignment(filtered);
}

/**
 * Formats a server `dueAt` timestamp into long Indonesian format (e.g. "30 Desember 2026").
 * Returns `null` when empty or invalid so callers omit the due-date line.
 */
export function formatIndonesianDueDate(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const ms = parseTimestampMs(raw);
  if (!ms) return null;
  return new Date(ms).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
