import React, { useState, useEffect, useRef } from 'react';
import { Newspaper, Calendar, X, ArrowRight, Sparkles } from 'lucide-react';
import { NewsItem } from '../../types/database';
import { useI18n, pickLang, translateCategoryOrTag } from '../../lib/i18n';
import { formatTashkentDate } from '../../lib/dateUtils';
import { FormattedText } from '../common/FormattedText';

interface NewsSectionProps {
  news?: NewsItem[];
}

export const NewsSection: React.FC<NewsSectionProps> = ({ news = [] }) => {
  const { t, language } = useI18n();
  const [activeNews, setActiveNews] = useState<NewsItem | null>(null);

  const getNewsTitle = (n: NewsItem) => pickLang(language, n.title, n.title_uz, n.title_en);
  const getNewsExcerpt = (n: NewsItem) => pickLang(language, n.excerpt, n.excerpt_uz, n.excerpt_en);
  const getNewsContent = (n: NewsItem) => pickLang(language, n.content, n.content_uz, n.content_en);
  const getNewsCategory = (n: NewsItem) => {
    const raw = pickLang(language, n.category, n.category_uz, n.category_en);
    return translateCategoryOrTag(raw, language);
  };
  
  // Track trigger element to restore focus when modal closes
  const triggerRefMap = useRef<Map<string, HTMLButtonElement>>(new Map());

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeNews) {
        closeModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeNews]);

  const openNewsModal = (item: NewsItem) => {
    setActiveNews(item);
  };

  const closeModal = () => {
    const closedId = activeNews?.id;
    setActiveNews(null);
    if (closedId && triggerRefMap.current.has(closedId)) {
      setTimeout(() => {
        triggerRefMap.current.get(closedId)?.focus();
      }, 50);
    }
  };

  // If no news, do not show the section
  if (!news || news.length === 0) {
    return null;
  }

  // Up to 5 latest news
  const displayNews = news.slice(0, 5);

  return (
    <section className="py-12 border-t border-[var(--glass-edge-bottom)]">
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-[var(--accent)] text-xs font-bold uppercase tracking-wider mb-2">
            <span className="neon-dot !w-1.5 !h-1.5" />
            <Newspaper className="w-3.5 h-3.5" />
            <span>Studio Updates</span>
          </div>
          <h2 className="font-['Unbounded'] text-2xl sm:text-3xl lg:text-4xl font-bold text-[var(--text)]">
            {t.newsTitle}
          </h2>
        </div>

        {/* News Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayNews.map((item) => {
            const title = getNewsTitle(item);
            const excerpt = getNewsExcerpt(item);
            const cat = getNewsCategory(item);

            return (
              <button
                key={item.id}
                ref={(el) => {
                  if (el) triggerRefMap.current.set(item.id, el);
                  else triggerRefMap.current.delete(item.id);
                }}
                type="button"
                onClick={() => openNewsModal(item)}
                className="flex flex-col justify-between text-left glass-card overflow-hidden group cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              >
                <div className="w-full">
                  {/* News Image Cover (or neon gradient) */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/10">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[var(--glass-top)] to-[var(--glass-bottom)] flex items-center justify-center">
                        <Sparkles className="w-8 h-8 text-[var(--accent)] opacity-40" />
                      </div>
                    )}

                    {/* Category badge */}
                    {cat && (
                      <div className="absolute top-3 left-3">
                        <span className="px-2.5 py-1 rounded-full glass text-white text-[10px] font-semibold tracking-wide shadow-sm">
                          {cat}
                        </span>
                      </div>
                    )}

                    {/* Date badge */}
                    <div className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full glass text-white text-[10px] font-mono flex items-center gap-1.5 shadow-sm">
                      <Calendar className="w-3 h-3 text-[var(--accent)]" />
                      <span>{formatTashkentDate(item.publishedAt)}</span>
                    </div>
                  </div>

                  {/* News Copy */}
                  <div className="p-5 space-y-2">
                    <h3 className="font-['Unbounded'] text-base font-bold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors line-clamp-2">
                      {title}
                    </h3>
                    {excerpt && (
                      <p className="text-xs text-[var(--text-2)] font-normal line-clamp-2 leading-relaxed">
                        {excerpt}
                      </p>
                    )}
                  </div>
                </div>

                {/* Bottom Card Footer */}
                <div className="w-full px-5 pb-4 pt-3 border-t border-[var(--glass-edge-bottom)] flex items-center justify-between text-xs font-semibold text-[var(--accent-hi)]">
                  <span>{t.readAction}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>

      </div>

      {/* FULL NEWS MODAL */}
      {activeNews && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xl overflow-y-auto"
        >
          <div className="w-full max-w-2xl glass rounded-3xl sm:rounded-[36px] overflow-hidden shadow-2xl my-auto relative max-h-[90vh] flex flex-col border border-[var(--glass-edge-top)]">
            
            {/* Header with category and close */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[var(--glass-edge-bottom)] bg-[var(--glass-top)] shrink-0">
              <div className="flex items-center gap-2">
                {getNewsCategory(activeNews) && (
                  <span className="px-3 py-1 rounded-full neon text-white text-xs font-semibold shadow-sm">
                    {getNewsCategory(activeNews)}
                  </span>
                )}
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] font-mono">
                  <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>{formatTashkentDate(activeNews.publishedAt)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label={t.closeAction}
                className="w-8 h-8 rounded-full glass hover:neon flex items-center justify-center text-[var(--text)] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Modal Content */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
              
              {/* Optional Cover Image */}
              {activeNews.imageUrl && (
                <div className="relative aspect-[16/9] rounded-2xl overflow-hidden glass bg-black/10">
                  <img
                    src={activeNews.imageUrl}
                    alt={getNewsTitle(activeNews)}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Title */}
              <h2 
                id="news-modal-title"
                className="font-['Unbounded'] text-xl sm:text-2xl font-bold text-[var(--text)] leading-tight"
              >
                {getNewsTitle(activeNews)}
              </h2>

              {/* Excerpt if present */}
              {getNewsExcerpt(activeNews) && (
                <div className="p-4 rounded-2xl glass border-l-4 border-l-[var(--accent)] text-sm text-[var(--text)] leading-relaxed italic">
                  {getNewsExcerpt(activeNews)}
                </div>
              )}

              {/* Main Text Content */}
              <FormattedText content={getNewsContent(activeNews) || getNewsExcerpt(activeNews) || ''} />

            </div>

          </div>
        </div>
      )}
    </section>
  );
};
