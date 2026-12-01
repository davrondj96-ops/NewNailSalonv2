import React from 'react';
import { useI18n } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { Container, Reveal, SectionCard, SectionHeading } from '../ui/Editorial';
import { sectionCounter } from '../../lib/homeSections';

const PHOTO = 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&w=900&q=85';

/** Стерильность: фото и три этапа обработки инструментов. */
export const SterilizationSection: React.FC = () => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  return (
    <SectionCard id="sterilization" tint>
      <Container>
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="arch-top overflow-hidden aspect-[4/5] bg-[var(--almond)] img-zoom-wrap">
              <img src={PHOTO} alt={c.sterilEyebrow} className="w-full h-full object-cover" loading="lazy" />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-8">
            <div>
              <SectionHeading
                counter={sectionCounter('sterilization')}
                eyebrow={c.sterilEyebrow}
                eyebrowClassName="!text-[var(--sage)]"
                title={c.sterilTitle}
                accent={c.sterilAccent}
              />
              <p className="text-[var(--text-muted)] text-sm md:text-base mt-4 leading-relaxed">{c.sterilText}</p>
            </div>
            <div className="space-y-4">
              {c.sterilSteps.map((step, i) => (
                <div key={step.title} className="p-5 rounded-2xl bg-[var(--card)] flex gap-4 items-start">
                  <span className="w-8 h-8 rounded-full bg-[var(--surface)] hairline flex items-center justify-center text-xs font-medium shrink-0 text-[var(--text)]">
                    {i + 1}
                  </span>
                  <div>
                    <h4 className="font-medium text-[var(--text)] text-sm">{step.title}</h4>
                    <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </Container>
    </SectionCard>
  );
};
