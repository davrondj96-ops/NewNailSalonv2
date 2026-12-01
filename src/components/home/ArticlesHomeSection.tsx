import React from 'react';
import { BookOpen, Clock, ArrowRight, ChevronRight } from 'lucide-react';
import { Article } from '../../types/database';
import { useI18n, pickLang, translateCategoryOrTag } from '../../lib/i18n';

interface ArticlesHomeSectionProps {
  articles: Article[];
  onExploreAll: () => void;
  onSelectArticle?: (article: Article) => void;
}

export const ArticlesHomeSection: React.FC<ArticlesHomeSectionProps> = ({ 
  articles = [], 
  onExploreAll,
  onSelectArticle
}) => {
  const { t, language } = useI18n();

  const getArticleTitle = (a: Article) => pickLang(language, a.title, a.title_uz, a.title_en);
  const getArticleSummary = (a: Article) => pickLang(language, a.summary, a.summary_uz, a.summary_en);
  const getArticleCategory = (a: Article) => {
    const raw = pickLang(language, a.category_label || a.category, a.category_label_uz || a.category_uz, a.category_label_en || a.category_en);
    return translateCategoryOrTag(raw, language);
  };

  // If there are no articles, do not show the journal block on the home page
  if (!articles || articles.length === 0) {
    return null;
  }

  const previewArticles = articles.slice(0, 3);

  return (
    <section className="py-12 border-t border-[var(--glass-edge-bottom)]">
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-[var(--accent)] text-xs font-bold uppercase tracking-wider mb-2">
              <span className="neon-dot !w-1.5 !h-1.5" />
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t.journalTitle}</span>
            </div>
            <h2 className="font-['Unbounded'] text-2xl sm:text-3xl lg:text-4xl font-bold text-[var(--text)]">
              {t.articlesTitle}
            </h2>
            <p className="text-sm text-[var(--text-2)] mt-1.5 max-w-xl font-normal">
              {t.articlesSub}
            </p>
          </div>

          <button
            onClick={onExploreAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass hover:neon text-xs font-semibold text-[var(--text)] hover:text-white transition-all cursor-pointer self-start md:self-auto shadow-sm"
          >
            <span>{t.allArticles}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 3 Featured Article Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {previewArticles.map((art) => (
            <div
              key={art.id}
              onClick={() => {
                if (onSelectArticle) {
                  onSelectArticle(art);
                } else {
                  onExploreAll();
                }
              }}
              className="flex flex-col justify-between glass-card overflow-hidden group cursor-pointer"
            >
              <div>
                <div className="relative aspect-[16/10] overflow-hidden bg-black/10">
                  {art.image_url ? (
                    <img
                      src={art.image_url}
                      alt={art.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[var(--glass-top)] to-[var(--glass-bottom)] flex items-center justify-center">
                      <BookOpen className="w-8 h-8 text-[var(--accent)] opacity-40" />
                    </div>
                  )}

                  {getArticleCategory(art) && (
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-full glass text-white text-[10px] font-semibold shadow-sm">
                        {getArticleCategory(art)}
                      </span>
                    </div>
                  )}

                  {art.read_time_min > 0 && (
                    <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-full glass text-white text-[10px] font-mono flex items-center gap-1 shadow-sm">
                      <Clock className="w-3 h-3 text-[var(--accent)]" />
                      <span>{art.read_time_min} {t.readingTime}</span>
                    </div>
                  )}
                </div>

                <div className="p-5 space-y-2">
                  <h3 className="font-['Unbounded'] text-base font-bold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors line-clamp-2">
                    {getArticleTitle(art)}
                  </h3>
                  <p className="text-xs text-[var(--text-2)] font-normal line-clamp-3 leading-relaxed">
                    {getArticleSummary(art)}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-4 pt-3 border-t border-[var(--glass-edge-bottom)] flex items-center justify-between">
                <span className="text-[11px] text-[var(--text-muted)] font-medium">
                  {art.author_name}
                </span>

                <span className="text-xs font-semibold text-[var(--accent-hi)] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  <span>{t.readAction}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
