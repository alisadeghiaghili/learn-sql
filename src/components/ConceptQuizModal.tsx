import { useEffect, useState } from 'react';
import type { ConceptLesson } from '../concepts/conceptLessons';
import type { Locale } from '../i18n';
import { DEFAULT_LOCALE } from '../defaultLocale';

interface ConceptQuizModalProps {
  lesson: ConceptLesson | null;
  solved: boolean;
  onClose: () => void;
  onSolved: (lessonId: string) => void;
  locale?: Locale;
}

const LABELS: Record<
  Locale,
  {
    close: string;
    conceptTab: string;
    quizTab: string;
    nextToQuiz: string;
    backToConcept: string;
    checkAnswer: string;
    correct: string;
    tryAgain: string;
    completedBanner: string;
    done: string;
  }
> = {
  en: {
    close: 'Close',
    conceptTab: 'Concept',
    quizTab: 'Quick Quiz',
    nextToQuiz: 'Go to Quiz →',
    backToConcept: '← Review Concept',
    checkAnswer: 'Check',
    correct: 'Correct!',
    tryAgain: 'Not quite — try another option.',
    completedBanner: 'Concept mastered! Marked as completed.',
    done: 'Done',
  },
  fa: {
    close: 'بستن',
    conceptTab: 'مفهوم',
    quizTab: 'آزمون کوتاه',
    nextToQuiz: 'رفتن به آزمون ←',
    backToConcept: '→ مرور مفهوم',
    checkAnswer: 'بررسی',
    correct: 'درست است!',
    tryAgain: 'دقیق نیست — گزینه دیگری را امتحان کن.',
    completedBanner: 'مفهوم با موفقیت تکمیل شد!',
    done: 'اتمام',
  },
  de: {
    close: 'Schließen',
    conceptTab: 'Konzept',
    quizTab: 'Kurzes Quiz',
    nextToQuiz: 'Zum Quiz →',
    backToConcept: '← Konzept wiederholen',
    checkAnswer: 'Prüfen',
    correct: 'Richtig!',
    tryAgain: 'Noch nicht ganz — versuche eine andere Antwort.',
    completedBanner: 'Konzept gemeistert! Als abgeschlossen markiert.',
    done: 'Fertig',
  },
};

export function ConceptQuizModal({
  lesson,
  solved,
  onClose,
  onSolved,
  locale = DEFAULT_LOCALE,
}: ConceptQuizModalProps) {
  const [phase, setPhase] = useState<'concept' | 'quiz'>('concept');
  const [answers, setAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    setPhase('concept');
    setAnswers({});
  }, [lesson?.id]);

  useEffect(() => {
    if (!lesson) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lesson, onClose]);

  if (!lesson) return null;

  const isRtl = locale === 'fa';
  const ui = LABELS[locale];

  const allCorrect = lesson.questions.every((q, idx) => answers[idx] === q.correctIndex);

  const handleSelectOption = (questionIndex: number, optionIndex: number) => {
    const next = { ...answers, [questionIndex]: optionIndex };
    setAnswers(next);
    const nowAllCorrect = lesson.questions.every((q, idx) => next[idx] === q.correctIndex);
    if (nowAllCorrect && !solved) {
      onSolved(lesson.id);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-label={lesson.title[locale]}
        style={{ direction: isRtl ? 'rtl' : 'ltr', maxWidth: '680px' }}
      >
        <div className="modal-header">
          <div>
            <h2>{lesson.title[locale]}</h2>
            <div className="about" style={{ marginTop: '4px' }}>
              {lesson.subtitle[locale]}
            </div>
          </div>
          <button type="button" onClick={onClose}>
            {ui.close}
          </button>
        </div>

        <div className="modal-body">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <button
              type="button"
              className={phase === 'concept' ? 'primary' : ''}
              onClick={() => setPhase('concept')}
            >
              {ui.conceptTab}
            </button>
            <button
              type="button"
              className={phase === 'quiz' ? 'primary' : ''}
              onClick={() => setPhase('quiz')}
            >
              {ui.quizTab} ({lesson.questions.length})
            </button>
          </div>

          {phase === 'concept' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {lesson.steps.map((step, i) => (
                <div
                  key={i}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--border, #334155)',
                    background: 'var(--panel-bg, rgba(15, 23, 42, 0.35))',
                  }}
                >
                  <h3 style={{ margin: '0 0 6px 0', fontSize: '1rem' }}>
                    {step.heading[locale]}
                  </h3>
                  <p style={{ margin: 0, lineHeight: 1.65 }}>{step.body[locale]}</p>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {lesson.questions.map((q, qIdx) => {
                const chosen = answers[qIdx];
                const isCorrect = chosen === q.correctIndex;
                return (
                  <div
                    key={qIdx}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #334155)',
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: '10px' }}>
                      {qIdx + 1}. {q.prompt[locale]}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {q.options.map((opt, optIdx) => {
                        const selected = chosen === optIdx;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleSelectOption(qIdx, optIdx)}
                            style={{
                              textAlign: isRtl ? 'right' : 'left',
                              padding: '8px 12px',
                              borderRadius: '6px',
                              border: selected
                                ? isCorrect
                                  ? '1px solid #22c55e'
                                  : '1px solid #ef4444'
                                : '1px solid var(--border, #334155)',
                              cursor: 'pointer',
                            }}
                          >
                            {opt[locale]}
                          </button>
                        );
                      })}
                    </div>
                    {chosen !== undefined && (
                      <div
                        style={{
                          marginTop: '10px',
                          fontSize: '0.9rem',
                          color: isCorrect ? '#22c55e' : '#f87171',
                        }}
                      >
                        <strong>{isCorrect ? ui.correct : ui.tryAgain}</strong>{' '}
                        {isCorrect && <span>{q.explanation[locale]}</span>}
                      </div>
                    )}
                  </div>
                );
              })}

              {(allCorrect || solved) && (
                <div className="chip ok" style={{ alignSelf: 'flex-start', padding: '6px 12px' }}>
                  ✓ {ui.completedBanner}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between' }}>
          {phase === 'concept' ? (
            <>
              <button type="button" onClick={onClose}>
                {ui.close}
              </button>
              <button type="button" className="primary" onClick={() => setPhase('quiz')}>
                {ui.nextToQuiz}
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => setPhase('concept')}>
                {ui.backToConcept}
              </button>
              <button type="button" className="primary" onClick={onClose}>
                {ui.done}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
