import React from 'react';
import { useI18n } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { Container, Reveal, SectionCard, SectionHeading } from '../ui/Editorial';
import { sectionCounter } from '../../lib/homeSections';

/** «Почему клиенты возвращаются» — три принципа студии. */
export const PhilosophySection: React.FC = () => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  return (
    <SectionCard id="philosophy">
      <Container>
        <Reveal className="mb-14">
          <SectionHeading counter={sectionCounter('philosophy')} eyebrow={c.philosophyEyebrow} title={c.philosophyTitle} accent={c.philosophyAccent} />
        </Reveal>
        <Reveal className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {c.philosophyItems.map((item, i) => (
            <div
              key={item.title}
              className="p-8 md:p-10 rounded-3xl bg-[var(--card-tint)] min-h-[260px] flex flex-col"
            >
              <span className="font-serif italic text-3xl text-[var(--accent)]">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="font-serif text-2xl md:text-3xl text-[var(--text)] mt-auto pt-10 mb-3">{item.title}</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </Reveal>
      </Container>
    </SectionCard>
  );
};
