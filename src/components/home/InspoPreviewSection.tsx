import React, { useState } from 'react';
import { Sparkles, Plus, Check, ArrowRight } from 'lucide-react';
import { InspirationItem } from '../../types/database';
import { useI18n, pickLang } from '../../lib/i18n';
import { useBooking } from '../../context/BookingContext';
import { InspirationViewer } from '../inspo/InspirationViewer';

interface InspoPreviewSectionProps {
  inspos: InspirationItem[];
  isLoading: boolean;
  onExploreMore: () => void;
}

export const InspoPreviewSection: React.FC<InspoPreviewSectionProps> = ({
  inspos,
  isLoading,
  onExploreMore,
}) => {
  const { t, language } = useI18n();
  const { attachedInspos, toggleAttachInspo } = useBooking();
  const [selectedInspo, setSelectedInspo] = useState<InspirationItem | null>(null);

  return (
    <section className="py-12 border-t border-[var(--glass-edge-bottom)]">
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-[var(--accent)] text-xs font-bold uppercase tracking-wider mb-2">
              <span className="neon-dot !w-1.5 !h-1.5" />
              <Sparkles className="w-3.5 h-3.5" />
              <span>Reference Lab</span>
            </div>
            <h2 className="font-['Unbounded'] text-2xl sm:text-3xl lg:text-4xl font-bold text-[var(--text)]">
              {t.inspoFeedTitle}
            </h2>
            <p className="text-sm text-[var(--text-2)] mt-1.5 max-w-xl font-normal">
              {t.inspoFeedSub}
            </p>
          </div>

          <button
            onClick={onExploreMore}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text)] hover:text-[var(--accent)] transition-colors cursor-pointer group"
          >
            <span>Смотреть всю коллекцию</span>
            <ArrowRight className="w-4 h-4 text-[var(--accent)] group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Lookbook Cards Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] rounded-[24px] glass animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {inspos.slice(0, 4).map((item) => {
              const isAttached = attachedInspos.some((att) => att.id === item.id);
              const title = pickLang(language, item.title, item.title_uz, item.title_en);
              const coverUrl = item.photos?.[0] ?? item.image_url;
              const photoCount = item.photos ? item.photos.length : 1;

              return (
                <div
                  key={item.id}
                  className="group relative rounded-[24px] overflow-hidden glass-card cursor-pointer"
                  onClick={() => setSelectedInspo(item)}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/10">
                    <img
                      src={coverUrl}
                      alt={title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none" />

                    {/* Multiple photos count badge: 📷 N */}
                    {photoCount > 1 && (
                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full glass text-[10px] text-white font-medium shadow-sm flex items-center gap-1 z-10 backdrop-blur-md border border-white/10">
                        <span>📷</span>
                        <span className="font-mono font-bold">{photoCount}</span>
                      </div>
                    )}

                    {/* Bottom action bar */}
                    <div className="absolute bottom-3 left-3 right-3 flex flex-col gap-2 z-10">
                      <h4 className="text-xs sm:text-sm font-semibold text-white truncate">
                        {title}
                      </h4>
                      
                      {/* Attach to booking trigger */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleAttachInspo(item);
                        }}
                        className={`w-full py-2 px-3 rounded-full text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          isAttached
                            ? 'neon text-white shadow-md'
                            : 'glass hover:border-[var(--glass-edge-top)] text-white'
                        }`}
                      >
                        {isAttached ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>{t.attachedToBooking}</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5 text-[var(--accent)]" />
                            <span>{t.attachToBooking}</span>
                          </>
                        )}
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal Inspiration Viewer */}
        <InspirationViewer
          item={selectedInspo}
          onClose={() => setSelectedInspo(null)}
        />

      </div>
    </section>
  );
};
