// @vitest-environment jsdom
import { describe, expect, it, beforeEach } from 'vitest';
import {
  CONCEPT_LESSONS,
  CONCEPT_PLACEMENTS,
  getConceptLesson,
  getConceptsForSequence,
} from './conceptLessons';
import { loadSolvedConcepts, markConceptSolved } from './conceptStorage';
import { sequences } from '../levels/all';

const LOCALES = ['en', 'fa', 'de'] as const;

describe('concept lessons', () => {
  it('defines unique lesson IDs with complete trilingual copy and valid quiz answers', () => {
    const ids = new Set<string>();
    for (const lesson of CONCEPT_LESSONS) {
      expect(ids.has(lesson.id)).toBe(false);
      ids.add(lesson.id);

      for (const loc of LOCALES) {
        expect(lesson.title[loc].trim().length).toBeGreaterThan(0);
        expect(lesson.subtitle[loc].trim().length).toBeGreaterThan(0);
      }

      expect(lesson.steps.length).toBeGreaterThan(0);
      for (const step of lesson.steps) {
        for (const loc of LOCALES) {
          expect(step.heading[loc].trim().length).toBeGreaterThan(0);
          expect(step.body[loc].trim().length).toBeGreaterThan(0);
        }
      }

      expect(lesson.questions.length).toBeGreaterThan(0);
      for (const q of lesson.questions) {
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        for (const loc of LOCALES) {
          expect(q.prompt[loc].trim().length).toBeGreaterThan(0);
          expect(q.explanation[loc].trim().length).toBeGreaterThan(0);
          for (const opt of q.options) {
            expect(opt[loc].trim().length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('places every concept lesson on an existing sequence', () => {
    const validSequenceIds = new Set(sequences.map((s) => s.id));
    for (const placement of CONCEPT_PLACEMENTS) {
      expect(getConceptLesson(placement.lessonId)).toBeDefined();
      expect(validSequenceIds.has(placement.sequenceId)).toBe(true);
    }
    expect(getConceptsForSequence('intro', 'before').length).toBe(2);
    expect(getConceptsForSequence('intro', 'after').length).toBe(1);
    expect(getConceptsForSequence('performance', 'before').length).toBe(1);
  });
});

describe('concept storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('persists solved concept IDs in localStorage', () => {
    expect(loadSolvedConcepts().size).toBe(0);
    const updated = markConceptSolved('concept-exec-order');
    expect(updated.has('concept-exec-order')).toBe(true);
    expect(loadSolvedConcepts().has('concept-exec-order')).toBe(true);
  });
});
