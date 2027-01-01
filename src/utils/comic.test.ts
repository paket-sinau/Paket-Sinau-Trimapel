import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildComicSteps,
  clampStepIndex,
  computeComicCompletion,
  enqueuePendingComicAnswer,
  findInteractionStepIndexById,
  findPanelStepIndexByOrder,
  getComicUnavailableCopy,
  getResumeStepIndex,
  isComicSubjectEligible,
  parsePendingComicQueue,
  removePendingComicAnswer,
  sanitizeStudentComicPayload,
  serializePendingComicQueue,
  validateManagedComicForm,
} from './comic';
import { isLabSubjectEligible } from './virtualLab';
import {
  BINDO_BAB1_SAMPLE_COMIC,
  COMIC_MODULES,
  getComicModuleByKey,
  getComicModuleForChapter,
  getComicSceneByKey,
  listAllRegisteredSceneKeys,
} from '../lib/comicRegistry';
import type { ChapterComicPayload, ComicPanel, StudentComicInteraction } from '../types/comic';

function buildSamplePayload(): ChapterComicPayload {
  const comicId = 'comic-b1';
  const panels: ComicPanel[] = BINDO_BAB1_SAMPLE_COMIC.panels.map((p, idx) => ({
    ...p,
    id: `p-${idx + 1}`,
    comicId,
  }));
  const interactions: StudentComicInteraction[] = BINDO_BAB1_SAMPLE_COMIC.interactions.map(
    (inter, idx) => ({
      id: `i-${idx + 1}`,
      comicId,
      afterPanelOrder: inter.afterPanelOrder,
      orderIndex: inter.orderIndex,
      interactionType: 'single_choice',
      promptCharacter: inter.promptCharacter,
      promptExpression: inter.promptExpression,
      question: inter.question,
      options: inter.options,
      isActive: true,
    })
  );
  return {
    available: true,
    chapterId: 'ch-bindo-1',
    comic: {
      id: comicId,
      chapterId: 'ch-bindo-1',
      schoolId: null,
      comicKey: BINDO_BAB1_SAMPLE_COMIC.comicKey,
      title: BINDO_BAB1_SAMPLE_COMIC.title,
      summary: BINDO_BAB1_SAMPLE_COMIC.summary,
      isActive: true,
    },
    panels,
    interactions,
    progress: {
      comicId,
      lastPanelOrder: 5,
      maxPanelOrder: 5,
      completed: false,
      completedAt: null,
      updatedAt: null,
    },
    interactionProgressById: {},
    masteredInteractionsCount: 0,
    totalInteractionsCount: interactions.length,
    comicCompleted: false,
    comicCompletedAt: null,
  };
}

describe('Interactive Comics Stage 1 — registry, reader logic, security & validation', () => {
  it('Registry loads Bahasa Indonesia Bab 1 comic and resolves every registered sceneKey', () => {
    assert.equal(COMIC_MODULES.length, 1);
    const mod = getComicModuleByKey('bindo_bab1_komik_kosakata');
    assert.ok(mod);
    assert.equal(mod.subject, 'bahasa_indonesia');
    assert.equal(mod.chapterOrderIndex, 1);
    assert.equal(getComicModuleForChapter('bahasa_indonesia', 1)?.comicKey, 'bindo_bab1_komik_kosakata');
    assert.equal(getComicModuleForChapter('bahasa_indonesia', 2), null);
    assert.equal(getComicModuleForChapter('matematika', 1), null);
    assert.equal(getComicModuleForChapter('ipas', 1), null);

    const keys = listAllRegisteredSceneKeys();
    assert.equal(keys.length, 8);
    for (const p of BINDO_BAB1_SAMPLE_COMIC.panels) {
      const scene = getComicSceneByKey(p.sceneKey);
      assert.ok(scene, `Missing scene for ${p.sceneKey}`);
      assert.equal(scene.sceneKey, p.sceneKey);
    }
    assert.equal(getComicSceneByKey('adegan_tidak_ada'), null);
  });

  it('Builds exactly 8 panels and 3 interactive points placed after panels 2, 5, and 7', () => {
    const payload = buildSamplePayload();
    const steps = buildComicSteps(payload.panels, payload.interactions);
    assert.equal(steps.length, 11);

    const panelSteps = steps.filter((s) => s.kind === 'panel');
    const interSteps = steps.filter((s) => s.kind === 'interaction');
    assert.equal(panelSteps.length, 8);
    assert.equal(interSteps.length, 3);

    assert.deepEqual(
      interSteps.map((s) => (s.kind === 'interaction' ? s.parentPanelOrder : -1)),
      [2, 5, 7]
    );
    assert.equal(payload.panels[7].closingNarration, 'Tamat. Kamu sudah membaca komik Bab 1!');
  });

  it('Navigates across panels safely and resumes from last read panel order', () => {
    const payload = buildSamplePayload();
    const steps = buildComicSteps(payload.panels, payload.interactions);

    assert.equal(clampStepIndex(-5, steps.length), 0);
    assert.equal(clampStepIndex(99, steps.length), steps.length - 1);

    const resumeIdx = getResumeStepIndex(steps, 5);
    assert.equal(steps[resumeIdx].kind, 'panel');
    assert.equal(steps[resumeIdx].kind === 'panel' ? steps[resumeIdx].panel.orderIndex : 0, 5);

    assert.equal(findPanelStepIndexByOrder(steps, 1), 0);
    assert.ok(findInteractionStepIndexById(steps, 'i-2') > resumeIdx);
  });

  it('Allows skipping interactive points and completing comic only after all panels read and all answered correctly', () => {
    const payload = buildSamplePayload();
    const skippedProgress = {
      'i-1': {
        interactionId: 'i-1',
        status: 'skipped' as const,
        attemptsCount: 0,
        lastOptionKey: null,
        explanation: null,
        answeredAt: null,
        updatedAt: null,
      },
      'i-2': {
        interactionId: 'i-2',
        status: 'correct' as const,
        attemptsCount: 1,
        lastOptionKey: 'stetoskop',
        explanation: 'Benar',
        answeredAt: '2027-01-01T00:00:00Z',
        updatedAt: '2027-01-01T00:00:00Z',
      },
      'i-3': {
        interactionId: 'i-3',
        status: 'correct' as const,
        attemptsCount: 2,
        lastOptionKey: 'kendaraan',
        explanation: 'Benar',
        answeredAt: '2027-01-01T00:00:00Z',
        updatedAt: '2027-01-01T00:00:00Z',
      },
    };
    const notDone = computeComicCompletion({
      totalPanels: 8,
      maxPanelOrderRead: 8,
      interactions: payload.interactions,
      progressById: skippedProgress,
    });
    assert.equal(notDone.masteredCount, 2);
    assert.equal(notDone.completed, false);

    const done = computeComicCompletion({
      totalPanels: 8,
      maxPanelOrderRead: 8,
      interactions: payload.interactions,
      progressById: {
        ...skippedProgress,
        'i-1': { ...skippedProgress['i-1'], status: 'correct', attemptsCount: 1, lastOptionKey: 'kucing' },
      },
    });
    assert.equal(done.masteredCount, 3);
    assert.equal(done.completed, true);
  });

  it('Enforces subject separation: Bahasa Indonesia -> comic only, Math/IPAS -> lab only', () => {
    assert.equal(isComicSubjectEligible('bahasa_indonesia'), true);
    assert.equal(isComicSubjectEligible('matematika'), false);
    assert.equal(isComicSubjectEligible('ipas'), false);

    assert.equal(isLabSubjectEligible('bahasa_indonesia'), false);
    assert.equal(isLabSubjectEligible('matematika'), true);
    assert.equal(isLabSubjectEligible('ipas'), true);

    assert.equal(getComicUnavailableCopy('backend_unavailable').title, 'Komik bab ini sedang disiapkan');
    assert.equal(getComicUnavailableCopy('not_registered').title, 'Komik bab ini sedang disiapkan');
    assert.equal(getComicUnavailableCopy('no_comic').title, 'Komik bab ini sedang disiapkan');
  });

  it('Sanitizer strips correctOptionKey, hint, and pre-completion explanation from student payloads', () => {
    const raw = buildSamplePayload();
    // Simulate accidental server leak
    (raw.interactions[0] as unknown as Record<string, unknown>).correctOptionKey = 'kucing';
    (raw.interactions[0] as unknown as Record<string, unknown>).hint = 'Rahasia hint';
    (raw.interactions[0] as unknown as Record<string, unknown>).explanation = 'Rahasia pembahasan';
    raw.interactionProgressById = {
      'i-1': {
        interactionId: 'i-1',
        status: 'wrong',
        attemptsCount: 1,
        lastOptionKey: 'hewan',
        explanation: 'Jangan bocor sebelum benar!',
        answeredAt: null,
        updatedAt: null,
      },
      'i-2': {
        interactionId: 'i-2',
        status: 'correct',
        attemptsCount: 1,
        lastOptionKey: 'stetoskop',
        explanation: 'Pembahasan boleh tampil karena sudah benar.',
        answeredAt: '2027-01-01T00:00:00Z',
        updatedAt: '2027-01-01T00:00:00Z',
      },
    };

    const safe = sanitizeStudentComicPayload(raw);
    const interObj = safe.interactions[0] as unknown as Record<string, unknown>;
    assert.equal('correctOptionKey' in interObj, false);
    assert.equal('hint' in interObj, false);
    assert.equal('explanation' in interObj, false);
    assert.equal(safe.interactionProgressById['i-1'].explanation, null);
    assert.equal(
      safe.interactionProgressById['i-2'].explanation,
      'Pembahasan boleh tampil karena sudah benar.'
    );
  });

  it('Validates Admin/Guru comic form rules and accepts canonical Bab 1 template', () => {
    const sceneKeys = listAllRegisteredSceneKeys();
    assert.deepEqual(validateManagedComicForm(BINDO_BAB1_SAMPLE_COMIC, sceneKeys), []);

    const bad = {
      ...BINDO_BAB1_SAMPLE_COMIC,
      panels: BINDO_BAB1_SAMPLE_COMIC.panels.slice(0, 3),
      interactions: [
        {
          ...BINDO_BAB1_SAMPLE_COMIC.interactions[0],
          options: [
            { key: 'a', label: 'Sama' },
            { key: 'b', label: 'sama' },
          ],
          correctOptionKey: 'tidak_ada',
        },
      ],
    };
    const errs = validateManagedComicForm(bad, sceneKeys);
    assert.ok(errs.some((e) => e.includes('6–10')));
    assert.ok(errs.some((e) => e.includes('2–3')));
    assert.ok(errs.some((e) => e.includes('minimal 3 pilihan')));
  });

  it('Offline pending answer queue deduplicates, serializes, and clears sent entries', () => {
    let q = enqueuePendingComicAnswer([], {
      interactionId: 'i-1',
      comicId: 'comic-b1',
      chapterId: 'ch-bindo-1',
      optionKey: 'hewan',
      savedAt: '2027-01-01T00:00:00Z',
    });
    q = enqueuePendingComicAnswer(q, {
      interactionId: 'i-1',
      comicId: 'comic-b1',
      chapterId: 'ch-bindo-1',
      optionKey: 'kucing',
      savedAt: '2027-01-01T00:01:00Z',
    });
    assert.equal(q.length, 1);
    assert.equal(q[0].optionKey, 'kucing');

    const parsed = parsePendingComicQueue(serializePendingComicQueue(q));
    assert.deepEqual(parsed, q);

    const cleared = removePendingComicAnswer(parsed, 'i-1');
    assert.equal(cleared.length, 0);
  });
});
