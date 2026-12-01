import React from 'react';
import { useI18n } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { Container, Reveal, SectionHeading } from '../ui/Editorial';

/** «Почему клиенты возвращаются» — три принципа студии. */
export const PhilosophySection: React.FC = () => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  return (
    <section id="philosophy" className="py-20 md:py-28 bg-[var(--bg-alt)] hairline-t hairline-b scroll-mt-28">
      <Container>
        <Reveal className="mb-14">
          <SectionHeading eyebrow={c.philosophyEyebrow} title={c.philosophyTitle} accent={c.philosophyAccent} />
        </Reveal>
        <Reveal className="grid grid-cols-1 md:grid-cols-3 hairline rounded-2xl bg-[var(--surface)] overflow-hidden">
          {c.philosophyItems.map((item, i) => (
            <div
              key={item.title}
              className={`p-8 md:p-10 ${i < c.philosophyItems.length - 1 ? 'border-b md:border-b-0 md:border-r border-[var(--hairline)]' : ''}`}
            >
              <span className="font-serif italic text-3xl text-[var(--accent)]">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="font-serif text-2xl text-[var(--text)] mt-4 mb-3">{item.title}</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </Reveal>
      </Container>
    </section>
  );
};
