import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Heart, X } from 'lucide-react';
import { InspirationItem } from '../../types/database';
import { useI18n, pickLang, translateCategoryOrTag } from '../../lib/i18n';
import { getHomeCopy } from '../../lib/homeCopy';
import { useBooking } from '../../context/BookingContext';
import { Container, Reveal, SectionCard, SectionHeading } from '../ui/Editorial';
import { DragSlider } from '../ui/DragSlider';
import { SwipeIdeas } from '../inspo/SwipeIdeas';
import { sectionCounter } from '../../lib/homeSections';
import { useBackClose } from '../../lib/backStack';

interface PortfolioSectionProps {
  inspos: InspirationItem[];
  isLoading: boolean;
  onExploreMore: () => void;
}

const MAX_ITEMS = 12;

/** Портфолио: фильтр по категориям «Идей», карточки 4:5 и окно «Записаться на такой же образ». */
export const PortfolioSection: React.FC<PortfolioSectionProps> = ({ inspos, isLoading, onExploreMore }) => {
  const { language } = useI18n();
  const c = getHomeCopy(language);
  const { attachedInspos, toggleAttachInspo, openBookingModal } = useBooking();
  const [filter, setFilter] = useState('all');
  const [opened, setOpened] = useState<InspirationItem | null>(null);
  const [swipeOpen, setSwipeOpen] = useState(false);
  useBackClose(!!opened, () => setOpened(null));

  const categories = useMemo(
    () => Array.from(new Set(inspos.map((i) => i.category).filter(Boolean))).slice(0, 5),
    [inspos]
  );
  const visible = (filter === 'all' ? inspos : inspos.filter((i) => i.category === filter)).slice(0, MAX_ITEMS);

  useEffect(() => {
    if (!opened) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpened(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [opened]);

  const bookLook = (item: InspirationItem) => {
    if (!attachedInspos.some((a) => a.id === item.id)) toggleAttachInspo(item);
    setOpened(null);
    openBookingModal();
  };

  const chip = (active: boolean) =>
    `px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
      active ? 'bg-[var(--text)] text-[var(--bg)]' : 'bg-[var(--almond)] text-[var(--text-muted)] hover:text-[var(--text)]'
    }`;

  return (
    <SectionCard id="portfolio">
      <Container>
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <SectionHeading counter={sectionCounter('portfolio')} eyebrow={c.portfolioEyebrow} title={c.portfolioTitle} accent={c.portfolioAccent} />
          {categories.length > 1 && (
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setFilter('all')} className={chip(filter === 'all')}>
                {c.portfolioAll}
              </button>
              {categories.map((cat) => (
                <button key={cat} onClick={() => setFilter(cat)} className={chip(filter === cat)}>
                  {translateCategoryOrTag(cat, language)}
                </button>
              ))}
            </div>
          )}
        </Reveal>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-[68px]">
            {[1, 2, 3].map((i) => (
              <div key={i} className="aspect-[4/5] rounded-3xl bg-[var(--almond)] animate-pulse" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <p className="py-16 text-center text-sm text-[var(--text-muted)] hairline rounded-2xl">{c.portfolioEmpty}</p>
        ) : (
          <DragSlider key={filter} hint={c.dragHint} prevLabel={c.prev} nextLabel={c.next}>
            {visible.map((item) => {
              const title = pickLang(language, item.title, item.title_uz, item.title_en);
              return (
                <button
                  key={item.id}
                  onClick={() => setOpened(item)}
                  className="group text-left cursor-pointer rounded-3xl overflow-hidden bg-[var(--card-tint)] shrink-0 snap-start w-[80%] sm:w-[46%] lg:w-[calc((100%-48px)/3)]"
                >
                  <div className="aspect-[4/5] overflow-hidden img-zoom-wrap bg-[var(--almond)]">
                    <img src={item.image_url} alt={title} className="w-full h-full object-cover pointer-events-none" loading="lazy" draggable={false} />
                  </div>
                  <div className="p-5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-widest text-[var(--accent)] truncate">
                        {translateCategoryOrTag(item.category, language)}
                      </p>
                      <h3 className="font-serif text-xl text-[var(--text)] mt-0.5 group-hover:text-[var(--accent)] transition-colors truncate">
                        {title}
                      </h3>
                    </div>
                    <span className="w-9 h-9 shrink-0 rounded-xl hairline flex items-center justify-center text-[var(--text-muted)] group-hover:bg-[var(--btn)] group-hover:text-white group-hover:border-[var(--btn)] transition-all">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </DragSlider>
        )}

        {inspos.length > 0 && (
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <button
              data-magnetic
                onClick={() => setSwipeOpen(true)}
              className="px-7 py-3.5 rounded-2xl neon text-sm font-medium cursor-pointer inline-flex items-center gap-2"
            >
              <Heart className="w-4 h-4" />
              {c.swipeOpen}
            </button>
            <button
              onClick={onExploreMore}
              className="px-7 py-3.5 rounded-2xl hairline hover:bg-[var(--almond)] text-[var(--text)] text-sm font-medium transition-colors cursor-pointer"
            >
              {c.portfolioMore}
            </button>
          </div>
        )}
      </Container>

      {opened && (
        <div
          onClick={() => setOpened(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay)] backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--bg)] rounded-3xl hairline max-w-2xl w-full overflow-hidden shadow-2xl relative"
          >
            <button
              onClick={() => setOpened(null)}
              aria-label={c.close}
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-[var(--frost-top)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <img
                src={opened.image_url}
                alt={pickLang(language, opened.title, opened.title_uz, opened.title_en)}
                className="w-full h-72 sm:h-96 object-cover bg-[var(--almond)]"
              />
              <div className="p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-[var(--accent)]">
                    {translateCategoryOrTag(opened.category, language)}
                  </span>
                  <h4 className="font-serif text-2xl text-[var(--text)] mt-2">
                    {pickLang(language, opened.title, opened.title_uz, opened.title_en)}
                  </h4>
                  <p className="text-xs text-[var(--text-muted)] mt-3 leading-relaxed">
                    {pickLang(language, opened.description, opened.description_uz, opened.description_en)}
                  </p>
                </div>
                <div className="pt-6 space-y-2">
                  <button
                    onClick={() => bookLook(opened)}
                    className="w-full py-3 rounded-full neon text-xs font-medium cursor-pointer"
                  >
                    {c.portfolioBookLook}
                  </button>
                  <button
                    onClick={() => setOpened(null)}
                    className="w-full py-2.5 text-xs text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    {c.close}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <SwipeIdeas inspos={inspos} open={swipeOpen} onClose={() => setSwipeOpen(false)} />
    </SectionCard>
  );
};
