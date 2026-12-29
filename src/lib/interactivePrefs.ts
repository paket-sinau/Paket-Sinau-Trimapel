import type { InteractivePreferences, PendingCheckpointAnswer } from '../types/interactiveVideo';
import {
  enqueuePendingCheckpointAnswer,
  parsePendingQueue,
  removePendingCheckpointAnswer,
  serializePendingQueue,
} from '../utils/interactiveVideo';

const DEFAULT_PREFS: InteractivePreferences = {
  focusMode: false,
  soundEnabled: false, // Off by default as requested
  reduceMotion: false,
};

function prefsKey(userId: string): string {
  return `ps_interactive_prefs_v1:${userId}`;
}

function pendingQueueKey(userId: string): string {
  return `ps_interactive_pending_v1:${userId}`;
}

export function loadInteractivePrefs(userId?: string | null): InteractivePreferences {
  if (typeof window === 'undefined' || !userId) return { ...DEFAULT_PREFS };
  try {
    const raw = window.localStorage.getItem(prefsKey(userId));
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<InteractivePreferences>;
    return {
      focusMode: Boolean(parsed.focusMode),
      soundEnabled: Boolean(parsed.soundEnabled),
      reduceMotion: Boolean(parsed.reduceMotion),
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function saveInteractivePrefs(
  userId: string | null | undefined,
  next: InteractivePreferences
): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    window.localStorage.setItem(prefsKey(userId), JSON.stringify(next));
    // Apply global CSS class so .reduce-motion rules respond immediately
    applyReduceMotionClass(next.reduceMotion);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function applyReduceMotionClass(reduceMotion: boolean): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('ps-reduce-motion', reduceMotion);
}

export function prefersSystemReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function loadPendingCheckpointQueue(
  userId: string | null | undefined,
  chapterId?: string
): PendingCheckpointAnswer[] {
  if (typeof window === 'undefined' || !userId) return [];
  try {
    const all = parsePendingQueue(window.localStorage.getItem(pendingQueueKey(userId)));
    if (!chapterId) return all;
    return all.filter((item) => item.chapterId === chapterId);
  } catch {
    return [];
  }
}

export function savePendingCheckpointAnswerLocal(
  userId: string | null | undefined,
  item: PendingCheckpointAnswer
): PendingCheckpointAnswer[] {
  if (typeof window === 'undefined' || !userId) return [];
  try {
    const current = parsePendingQueue(window.localStorage.getItem(pendingQueueKey(userId)));
    const next = enqueuePendingCheckpointAnswer(current, item);
    window.localStorage.setItem(pendingQueueKey(userId), serializePendingQueue(next));
    return next;
  } catch {
    return [];
  }
}

export function removePendingCheckpointAnswerLocal(
  userId: string | null | undefined,
  checkpointId: string
): PendingCheckpointAnswer[] {
  if (typeof window === 'undefined' || !userId) return [];
  try {
    const current = parsePendingQueue(window.localStorage.getItem(pendingQueueKey(userId)));
    const next = removePendingCheckpointAnswer(current, checkpointId);
    window.localStorage.setItem(pendingQueueKey(userId), serializePendingQueue(next));
    return next;
  } catch {
    return [];
  }
}
