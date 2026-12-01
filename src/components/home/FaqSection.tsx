import React from 'react';
import { useI18n } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { Reveal, SectionCard, SectionHeading } from '../ui/Editorial';
import { sectionCounter } from '../../lib/homeSections';

/** Памятка перед визитом — раскрывающиеся вопросы. */
export const FaqSection: React.FC = () => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  return (
    <SectionCard id="faq">
      <Reveal className="max-w-3xl mx-auto px-5 sm:px-6 md:px-10">
        <SectionHeading counter={sectionCounter('faq')} eyebrow={c.faqEyebrow} title={c.faqTitle} accent={c.faqAccent} align="center" className="mb-12" />
        <div className="divide-y divide-[var(--hairline)] hairline-t hairline-b">
          {c.faq.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-medium text-[var(--text)] text-sm md:text-base [&::-webkit-details-marker]:hidden">
                <span>{item.q}</span>
                <span className="text-[var(--accent)] text-xl leading-none transition-transform duration-300 group-open:rotate-45">+</span>
              </summary>
              <p className="text-sm text-[var(--text-muted)] mt-3 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </Reveal>
    </SectionCard>
  );
};
