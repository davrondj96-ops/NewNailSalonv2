import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, RotateCcw } from 'lucide-react';
import { InspirationItem, Service } from '../../types/database';
import { useI18n, pickLang, formatMinutes, translateCategoryOrTag } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { sectionCounter } from '../../lib/homeSections';
import { useBooking } from '../../context/BookingContext';
import { Container, Reveal, SectionCard, SectionHeading, formatSum } from '../ui/Editorial';

interface QuizSectionProps {
  services: Service[];
  inspos: InspirationItem[];
}

/** Ключевые слова услуг для каждого ответа (ищутся в названии, описании и категории) */
const SERVICE_KEYWORDS: Record<string, string[]> = {
  bare: ['аппарат', 'гигиен', 'без покрыт', 'комбинир', 'классич', 'manicure'],
  lasting: ['гель', 'лак', 'покрыт', 'gel', 'polish'],
  length: ['наращ', 'длин', 'extension'],
  design: ['дизайн', 'френч', 'арт', 'design', 'french'],
  thin: ['укреп', 'strength'],
  short: ['наращ', 'укреп', 'extension'],
};

/** Ключевые слова идей для стиля (категория, теги, название) */
const STYLE_KEYWORDS: Record<string, string[]> = {
  nude: ['nude', 'нюд', 'молоч', 'беж', 'natural', 'минимал', 'minimal'],
  french: ['french', 'френч', 'classic', 'классик'],
  art: ['art', 'арт', 'anime', 'kpop', '3d', 'дизайн', 'genshin'],
  dark: ['gothic', 'goth', 'dark', 'black', 'тём', 'чёрн', 'chrome', 'хром', 'blood'],
};

const isRemoval = (s: Service) => /снят|remov/i.test(`${s.name} ${s.category}`);

const text = (s: Service) => `${s.name} ${s.description} ${s.category}`.toLowerCase();

/** Квиз «Какой маникюр подходит вам»: три вопроса → услуга из прайса и идеи в выбранном стиле. */
export const QuizSection: React.FC<QuizSectionProps> = ({ services, inspos }) => {
  const { t, language } = useI18n();
  const c = getHomeCopy(language);
  const { openBookingModal, attachedInspos, toggleAttachInspo } = useBooking();
  const [step, setStep] = useState(-1); // -1 — заставка, 0..2 — вопросы, 3 — результат
  const [answers, setAnswers] = useState<string[]>([]);
  const questions = c.quizQuestions;

  const result = useMemo(() => {
    if (answers.length < questions.length) return null;
    const [goal, nails, style] = answers;
    const candidates = services.filter((s) => !isRemoval(s));
    const pool = candidates.length ? candidates : services;
    const score = (s: Service) => {
      const tx = text(s);
      const hits = (id: string, w: number) => (SERVICE_KEYWORDS[id] ?? []).filter((k) => tx.includes(k)).length * w;
      return hits(goal, 2) + hits(nails, 1.5) + (goal !== 'bare' ? hits('lasting', 0.5) : 0);
    };
    const best = [...pool].sort((a, b) => score(b) - score(a))[0];
    const removal = nails === 'old' ? services.find(isRemoval) : undefined;
    const kw = STYLE_KEYWORDS[style] ?? [];
    const matched = inspos.filter((i) =>
      kw.some((k) => `${i.category} ${(i.tags ?? []).join(' ')} ${i.title}`.toLowerCase().includes(k))
    );
    const looks = (matched.length ? matched : inspos).slice(0, 3);
    return { best, removal, looks };
  }, [answers, questions.length, services, inspos]);

  const choose = (id: string) => {
    const next = [...answers.slice(0, step), id];
    setAnswers(next);
    setStep(step + 1);
  };

  const restart = () => {
    setAnswers([]);
    setStep(0);
  };

  return (
    <SectionCard id="quiz">
      <Container>
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <SectionHeading counter={sectionCounter('quiz')} eyebrow={c.quizEyebrow} title={c.quizTitle} accent={c.quizAccent} />
            <p className="text-sm text-[var(--text-muted)] mt-5 max-w-md leading-relaxed">{c.quizSub}</p>
            {step === -1 && (
              <button
                data-magnetic
                onClick={() => setStep(0)}
                className="mt-8 px-8 py-4 rounded-2xl neon text-sm font-medium tracking-wide cursor-pointer inline-flex items-center gap-3"
              >
                {c.quizStart}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="lg:col-span-7">
            {step === -1 && (
              <div className="grid grid-cols-2 gap-2.5" aria-hidden="true">
                {questions[0].options.map((o, i) => (
                  <div
                    key={o.id}
                    className={`rounded-3xl p-6 min-h-[120px] flex flex-col justify-end ${i % 3 === 0 ? 'bg-[var(--card-tint)]' : 'bg-[var(--almond)]'}`}
                  >
                    <span className="font-serif text-2xl text-[var(--text)]">{o.label}</span>
                    <span className="text-xs text-[var(--text-muted)] mt-1">{o.hint}</span>
                  </div>
                ))}
              </div>
            )}

            {step >= 0 && step < questions.length && (
              <div key={step} className="animate-fade-in">
                <div className="flex items-center justify-between mb-5">
                  <span className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    {c.quizQuestion} {step + 1} / {questions.length}
                  </span>
                  <div className="flex gap-1.5">
                    {questions.map((_, i) => (
                      <span
                        key={i}
                        className={`h-1 w-8 rounded-full transition-colors ${i <= step ? 'bg-[var(--accent)]' : 'bg-[var(--sand)]'}`}
                      />
                    ))}
                  </div>
                </div>
                <h3 className="font-serif text-3xl md:text-4xl text-[var(--text)] mb-6">{questions[step].q}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {questions[step].options.map((o) => {
                    const chosen = answers[step] === o.id;
                    return (
                      <button
                        key={o.id}
                        onClick={() => choose(o.id)}
                        className={`group text-left rounded-2xl p-5 transition-colors cursor-pointer border ${
                          chosen
                            ? 'bg-[var(--blush)] border-[var(--accent)]'
                            : 'bg-[var(--card-tint)] border-transparent hover:border-[var(--accent)]'
                        }`}
                      >
                        <span className="flex items-center justify-between gap-3">
                          <span className="font-medium text-[var(--text)]">{o.label}</span>
                          <ArrowRight className="w-4 h-4 text-[var(--accent)] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                        </span>
                        <span className="block text-xs text-[var(--text-muted)] mt-1">{o.hint}</span>
                      </button>
                    );
                  })}
                </div>
                {step > 0 && (
                  <button
                    onClick={() => setStep(step - 1)}
                    className="mt-5 inline-flex items-center gap-2 text-xs text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    {c.quizBack}
                  </button>
                )}
              </div>
            )}

            {step >= questions.length && result && (
              <div className="animate-fade-in space-y-5">
                {result.best ? (
                  <div className="rounded-3xl bg-[var(--card-tint)] p-6 sm:p-8">
                    <p className="eyebrow mb-3">{c.quizResult}</p>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                      <h3 className="font-serif text-3xl md:text-4xl text-[var(--text)]">
                        {pickLang(language, result.best.name, result.best.name_uz, result.best.name_en)}
                      </h3>
                      <span className="text-[var(--text)] font-medium tabular-nums">
                        {formatSum(result.best.price, t.currency)}
                        <span className="text-xs text-[var(--text-muted)] font-normal ml-2">
                          {formatMinutes(result.best.duration_minutes, language)}
                        </span>
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-muted)] mt-3 leading-relaxed">{c.quizWhy}</p>
                    {result.removal && (
                      <p className="text-sm text-[var(--text-2)] mt-3">
                        {c.quizRemoval}{' '}
                        <span className="font-medium">
                          {pickLang(language, result.removal.name, result.removal.name_uz, result.removal.name_en)} ·{' '}
                          {formatSum(result.removal.price, t.currency)}
                        </span>
                      </p>
                    )}
                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        data-magnetic
                onClick={() => openBookingModal(result.best)}
                        className="px-6 py-3.5 rounded-2xl neon text-sm font-medium cursor-pointer"
                      >
                        {c.quizBook}
                      </button>
                      <button
                        onClick={restart}
                        className="px-5 py-3.5 rounded-2xl hairline text-sm text-[var(--text)] hover:bg-[var(--almond)] inline-flex items-center gap-2 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        {c.quizRestart}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-muted)]">{c.slotsNoService}</p>
                )}

                {result.looks.length > 0 && (
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)] mb-3">{c.quizLooks}</p>
                    <div className="grid grid-cols-3 gap-2.5">
                      {result.looks.map((item) => {
                        const attached = attachedInspos.some((a) => a.id === item.id);
                        return (
                          <button
                            key={item.id}
                            onClick={() => toggleAttachInspo(item)}
                            className="group relative aspect-[4/5] rounded-2xl overflow-hidden bg-[var(--almond)] cursor-pointer"
                            aria-pressed={attached}
                            title={pickLang(language, item.title, item.title_uz, item.title_en)}
                          >
                            <img src={item.image_url} alt="" className="w-full h-full object-cover" loading="lazy" />
                            <span className="absolute left-2 bottom-2 px-2 py-0.5 rounded-full chip-photo text-[10px]">
                              {translateCategoryOrTag(item.category, language)}
                            </span>
                            <span
                              className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                                attached ? 'neon' : 'chip-photo'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] mt-2">{c.quizAttach}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </Reveal>
      </Container>
    </SectionCard>
  );
};
