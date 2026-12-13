import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Clock, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  Lightbulb, 
  Calendar, 
  Share2, 
  X,
  Search,
  Check
} from 'lucide-react';
import { Article, Service } from '../../types/database';
import { useI18n, pickLang, translateCategoryOrTag } from '../../lib/i18n';
import { useBooking } from '../../context/BookingContext';
import { FormattedText } from '../common/FormattedText';
import { formatTashkentDate } from '../../lib/dateUtils';
import { useBackClose } from '../../lib/backStack';

interface ArticlesViewProps {
  articles: Article[];
  services: Service[];
  initialArticleId?: string | null;
}

export const ArticlesView: React.FC<ArticlesViewProps> = ({ 
  articles = [], 
  services, 
  initialArticleId 
}) => {
  const { t, language } = useI18n();
  const { openBookingModal } = useBooking();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  useBackClose(!!activeArticle, () => setActiveArticle(null));

  const getArticleTitle = (a: Article) => pickLang(language, a.title, a.title_uz, a.title_en);
  const getArticleSummary = (a: Article) => pickLang(language, a.summary, a.summary_uz, a.summary_en);
  const getArticleIntro = (a: Article) => pickLang(language, a.intro || a.summary, a.intro_uz || a.summary_uz, a.intro_en || a.summary_en);
  const getArticleContent = (a: Article) => pickLang(language, a.content, a.content_uz, a.content_en);
  const getArticleCategory = (a: Article) => {
    const raw = pickLang(language, a.category_label || a.category, a.category_label_uz || a.category_uz, a.category_label_en || a.category_en);
    return translateCategoryOrTag(raw, language);
  };

  // If initialArticleId is passed, open that article
  useEffect(() => {
    if (initialArticleId) {
      const found = articles.find((a) => a.id === initialArticleId);
      if (found) setActiveArticle(found);
    }
  }, [initialArticleId, articles]);

  // Close modal on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveArticle(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Build categories from actual articles in the database (+ 'all')
  const dynamicCategories = React.useMemo(() => {
    const set = new Set<string>();
    articles.forEach((a) => {
      if (a.category && a.category.trim() && a.category !== 'all') {
        set.add(a.category.trim());
      }
    });
    return ['all', ...Array.from(set)];
  }, [articles]);

  const filteredArticles = articles.filter((art) => {
    const matchesCategory = selectedCategory === 'all' || art.category === selectedCategory;
    const title = (getArticleTitle(art) || art.title || '').toLowerCase();
    const summary = (getArticleSummary(art) || art.summary || '').toLowerCase();
    const content = (getArticleContent(art) || art.content || '').toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || title.includes(q) || summary.includes(q) || content.includes(q);
    return matchesCategory && matchesSearch;
  });

  const featuredArticle = filteredArticles[0] || null;

  const handleShareArticle = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleBookRecommendedService = (serviceId?: string) => {
    const targetService = services.find((s) => s.id === serviceId) || services[0];
    setActiveArticle(null);
    openBookingModal(targetService);
  };

  return (
    <div className="py-8 max-w-6xl mx-auto px-5 sm:px-6 md:px-10 space-y-8">
      
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[var(--accent)] text-xs font-bold uppercase tracking-wider mb-2">
            <span className="neon-dot !w-1.5 !h-1.5" />
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t.journalTitle}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[var(--text)]">
            {t.articlesTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-2)] font-normal mt-1 max-w-2xl leading-relaxed">
            {t.articlesSub}
          </p>
        </div>

        {/* Search Bar */}
        {articles.length > 0 && (
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по статьям..."
              className="w-full glass rounded-full pl-10 pr-4 py-2.5 text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
            />
          </div>
        )}
      </div>

      {/* Dynamic Category Filter Pills */}
      {articles.length > 0 && dynamicCategories.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {dynamicCategories.map((cat) => {
            const isSelected = selectedCategory === cat;
            const label = cat === 'all' ? t.allArticles : translateCategoryOrTag(cat, language);
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'neon text-white font-semibold'
                    : 'glass text-[var(--text-2)] hover:text-[var(--text)] hover:border-[var(--glass-edge-top)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {articles.length === 0 ? (
        <div className="py-20 text-center glass rounded-3xl max-w-lg mx-auto p-8">
          <BookOpen className="w-10 h-10 text-[var(--text-muted)] opacity-50 mx-auto mb-3" />
          <h3 className="font-serif text-2xl font-medium text-[var(--text)] mb-2">
            {t.noArticlesAvailable}
          </h3>
          <p className="text-xs text-[var(--text-2)]">
            {t.articlesSub}
          </p>
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="py-16 text-center glass rounded-3xl max-w-lg mx-auto p-8">
          <Search className="w-8 h-8 text-[var(--text-muted)] opacity-50 mx-auto mb-2" />
          <h3 className="font-serif text-xl font-medium text-[var(--text)] mb-1">
            Ничего не найдено
          </h3>
          <p className="text-xs text-[var(--text-2)]">
            Попробуйте изменить поисковый запрос или выбрать другую категорию
          </p>
        </div>
      ) : (
        <>
          {/* Hero Featured Article (when on 'all' and no active search) */}
          {featuredArticle && selectedCategory === 'all' && !searchQuery && (
            <div 
              onClick={() => setActiveArticle(featuredArticle)}
              className="relative rounded-[32px] overflow-hidden glass-card cursor-pointer group"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
                <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto overflow-hidden bg-[var(--almond)]">
                  {featuredArticle.image_url ? (
                    <img
                      src={featuredArticle.image_url}
                      alt={getArticleTitle(featuredArticle)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[var(--glass-top)] to-[var(--glass-bottom)] flex items-center justify-center min-h-[260px]">
                      <BookOpen className="w-12 h-12 text-[var(--accent)] opacity-40" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent lg:hidden" />
                </div>

                <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full neon text-white text-xs font-semibold shadow-sm">
                        {getArticleCategory(featuredArticle) || 'Статья'}
                      </span>
                      {featuredArticle.read_time_min > 0 && (
                        <div className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                          <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
                          <span>{featuredArticle.read_time_min} {t.readingTime}</span>
                        </div>
                      )}
                    </div>

                    <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[var(--text)] group-hover:text-[var(--accent)] transition-colors leading-tight">
                      {getArticleTitle(featuredArticle)}
                    </h2>

                    <p className="text-xs sm:text-sm text-[var(--text-2)] font-normal leading-relaxed line-clamp-4">
                      {getArticleSummary(featuredArticle)}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[var(--glass-edge-bottom)] flex items-center justify-between">
                    <span className="text-xs text-[var(--text-muted)] font-medium">
                      {featuredArticle.author_name}
                    </span>

                    <span className="inline-flex items-center gap-2 text-xs font-bold text-[var(--accent-hi)] group-hover:translate-x-1 transition-transform uppercase tracking-wider">
                      <span>{t.readAction}</span>
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Grid of Other Articles */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(selectedCategory === 'all' && !searchQuery
              ? filteredArticles.slice(1)
              : filteredArticles
            ).map((art) => (
              <div
                key={art.id}
                onClick={() => setActiveArticle(art)}
                className="flex flex-col justify-between glass-card overflow-hidden group cursor-pointer"
              >
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden bg-[var(--almond)]">
                    {art.image_url ? (
                      <img
                        src={art.image_url}
                        alt={getArticleTitle(art)}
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
                        <span className="px-2.5 py-1 rounded-full chip-photo text-white text-[10px] font-semibold shadow-sm">
                          {getArticleCategory(art)}
                        </span>
                      </div>
                    )}

                    {art.read_time_min > 0 && (
                      <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-full chip-photo text-white text-[10px] flex items-center gap-1 shadow-sm">
                        <Clock className="w-3 h-3 text-[var(--accent)]" />
                        <span>{art.read_time_min} {t.readingTime}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-2">
                    <h3 className="font-serif text-xl font-medium text-[var(--text)] group-hover:text-[var(--accent)] transition-colors line-clamp-2">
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
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* FULL ARTICLE MODAL VIEW */}
      {activeArticle && (
        <div 
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveArticle(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[var(--overlay)] backdrop-blur-sm overflow-y-auto"
        >
          <div className="w-full max-w-3xl glass rounded-3xl sm:rounded-[36px] overflow-hidden my-auto relative max-h-[90vh] flex flex-col border border-[var(--glass-edge-top)]">
            
            {/* Modal Sticky Top Header */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[var(--glass-edge-bottom)] bg-[var(--glass-top)] shrink-0">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full neon text-white text-xs font-semibold shadow-sm">
                  {getArticleCategory(activeArticle) || 'Журнал'}
                </span>
                {activeArticle.read_time_min > 0 && (
                  <span className="text-xs text-[var(--text-muted)]">
                    {activeArticle.read_time_min} {t.readingTime}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShareArticle}
                  className="h-8 px-3 rounded-full glass hover:border-[var(--glass-edge-top)] text-xs font-medium text-[var(--text)] flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Поделиться"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Скопировано</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>Поделиться</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  aria-label={t.closeAction}
                  className="w-8 h-8 rounded-full glass hover:neon flex items-center justify-center text-[var(--text)] hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
              
              {/* Article Cover Image (if present, else neutral gradient) */}
              <div className="relative aspect-[21/9] rounded-2xl overflow-hidden glass bg-[var(--almond)]">
                {activeArticle.image_url ? (
                  <img
                    src={activeArticle.image_url}
                    alt={getArticleTitle(activeArticle)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[var(--glass-top)] to-[var(--glass-bottom)] flex items-center justify-center">
                    <BookOpen className="w-12 h-12 text-[var(--accent)] opacity-30" />
                  </div>
                )}
              </div>

              {/* Title & Author Meta */}
              <div className="space-y-4">
                <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-medium text-[var(--text)] leading-tight">
                  {getArticleTitle(activeArticle)}
                </h1>

                <div className="flex items-center justify-between flex-wrap gap-3 p-3.5 rounded-2xl glass">
                  <div>
                    <span className="text-xs font-bold text-[var(--text)] block">
                      {activeArticle.author_name}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {activeArticle.author_role}
                    </span>
                  </div>

                  {activeArticle.published_at && (
                    <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                      <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>{formatTashkentDate(activeArticle.published_at)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Intro / Excerpt Lead Paragraph if present */}
              {getArticleIntro(activeArticle) && (
                <div className="p-4 rounded-2xl glass border-l-4 border-l-[var(--accent)] text-sm text-[var(--text)] leading-relaxed italic">
                  {getArticleIntro(activeArticle)}
                </div>
              )}

              {/* Main Content: Parsed into Semantic Paragraphs & List Items */}
              <FormattedText content={getArticleContent(activeArticle) || getArticleSummary(activeArticle)} />

              {/* Legacy structured sections if present */}
              {activeArticle.sections && activeArticle.sections.length > 0 && (
                <div className="space-y-6 pt-4 border-t border-[var(--glass-edge-bottom)]">
                  {activeArticle.sections.map((sec, idx) => (
                    <div key={idx} className="space-y-2">
                      <h3 className="font-serif text-xl font-medium text-[var(--text)]">
                        {sec.title}
                      </h3>
                      <p className="text-sm text-[var(--text-2)] font-normal leading-relaxed">
                        {sec.body}
                      </p>
                      {sec.stylist_tip && (
                        <div className="p-4 rounded-2xl glass border border-[var(--glass-edge-top)] flex items-start gap-3 my-2">
                          <Lightbulb className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider block">
                              Совет мастера NailArtistry
                            </span>
                            <span className="text-xs text-[var(--text)] font-medium">
                              {sec.stylist_tip}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* DOs & DONTs (Render only if NOT empty) */}
              {((activeArticle.dos && activeArticle.dos.length > 0) || 
                (activeArticle.donts && activeArticle.donts.length > 0)) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[var(--glass-edge-bottom)]">
                  {activeArticle.dos && activeArticle.dos.length > 0 && (
                    <div className="p-5 rounded-2xl glass border border-emerald-500/30 space-y-3">
                      <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wide">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{t.dosTitle}</span>
                      </div>
                      <ul className="space-y-2">
                        {activeArticle.dos.map((item, i) => (
                          <li key={i} className="text-xs text-[var(--text)] flex items-start gap-2">
                            <span className="text-emerald-400 font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeArticle.donts && activeArticle.donts.length > 0 && (
                    <div className="p-5 rounded-2xl glass border border-rose-500/30 space-y-3">
                      <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wide">
                        <XCircle className="w-4 h-4" />
                        <span>{t.dontsTitle}</span>
                      </div>
                      <ul className="space-y-2">
                        {activeArticle.donts.map((item, i) => (
                          <li key={i} className="text-xs text-[var(--text)] flex items-start gap-2">
                            <span className="text-rose-400 font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Recommended Salon Treatment CTA if present */}
              {activeArticle.recommended_service_name && (
                <div className="p-6 rounded-3xl glass flex flex-col sm:flex-row items-center justify-between gap-4 border border-[var(--accent)]">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-[var(--accent)] font-semibold uppercase tracking-wider mb-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{t.recommendedService}</span>
                    </div>
                    <h4 className="font-serif text-xl sm:text-2xl font-medium text-[var(--text)]">
                      {activeArticle.recommended_service_name}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBookRecommendedService(activeArticle.recommended_service_id)}
                    className="w-full sm:w-auto px-6 py-3 rounded-full neon text-white text-xs font-bold uppercase tracking-wider shadow-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Записаться в салон</span>
                  </button>
                </div>
              )}

            </div>

          </div>
        </div>
      )}

    </div>
  );
};
