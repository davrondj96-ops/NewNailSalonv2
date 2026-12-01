import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Heart, 
  Check, 
  Sparkles, 
  Plus,
  Tag
} from 'lucide-react';
import { InspirationItem, Master } from '../../types/database';
import { useI18n, pickLang, translateCategoryOrTag } from '../../lib/i18n';
import { useBooking } from '../../context/BookingContext';
import { fetchInspirationItems } from '../../lib/supabase';
import { getHomeCopy } from '../../lib/homeCopy';
import { SwipeIdeas } from './SwipeIdeas';
import { safeGet, safeSet } from '../../lib/safeStorage';
import { InspirationViewer, FAVORITES_STORAGE_KEY } from './InspirationViewer';

interface InspirationGalleryProps {
  masters: Master[];
  /** Сразу выбранный тег (кнопка «Идеи к празднику» на праздничном баннере). */
  initialTag?: string | null;
}

export const InspirationGallery: React.FC<InspirationGalleryProps> = ({ masters, initialTag }) => {
  const { t, language } = useI18n();
  const { attachedInspos, toggleAttachInspo, openBookingModal } = useBooking();

  const [inspos, setInspos] = useState<InspirationItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>(initialTag?.trim() || 'all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<InspirationItem | null>(null);
  const [swipeOpen, setSwipeOpen] = useState(false);

  // Local device favorites
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => {
    const saved = safeGet(FAVORITES_STORAGE_KEY);
    if (saved) {
      try {
        return new Set<string>(JSON.parse(saved));
      } catch {}
    }
    return new Set<string>();
  });

  useEffect(() => {
    const handleFavoritesUpdate = () => {
      const saved = safeGet(FAVORITES_STORAGE_KEY);
      if (saved) {
        try {
          setFavoriteIds(new Set<string>(JSON.parse(saved)));
        } catch {}
      }
    };
    window.addEventListener('favorites-updated', handleFavoritesUpdate);
    return () => window.removeEventListener('favorites-updated', handleFavoritesUpdate);
  }, []);

  const curatedTags = ['Blood Night', 'French', 'Japanese Jelly', 'Chrome 3D', 'Velvet', 'Cat-Eye', 'Minimalist', 'Nude'];

  useEffect(() => {
    setIsLoading(true);
    fetchInspirationItems().then((items) => {
      setInspos(items);
      setIsLoading(false);
    });
  }, []);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      safeSet(FAVORITES_STORAGE_KEY, JSON.stringify(Array.from(next)));
      window.dispatchEvent(new Event('favorites-updated'));
      return next;
    });
  };

  const filteredItems = inspos.filter((item) => {
    const matchesSearch = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.tags && item.tags.some((tg) => tg.toLowerCase().includes(searchQuery.toLowerCase())));

    const matchesTag = 
      selectedTag === 'all' || 
      (item.tags && item.tags.some((tg) => tg.toLowerCase() === selectedTag.toLowerCase())) ||
      item.category.toLowerCase() === selectedTag.toLowerCase();

    return matchesSearch && matchesTag;
  });

  return (
    <div className="py-8 max-w-6xl mx-auto px-5 sm:px-6 md:px-10 space-y-8">
      
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[var(--glass-edge-bottom)]">
        <div>
          <div className="flex items-center gap-2 text-[var(--accent)] text-xs font-bold uppercase tracking-wider mb-2">
            <span className="neon-dot !w-1.5 !h-1.5" />
            <Sparkles className="w-3.5 h-3.5" />
            <span>NailArtistry Lookbook</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-medium text-[var(--text)]">
            {t.inspoTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-2)] font-normal mt-1 max-w-xl">
            Коллекция авторских дизайнов NailArtistry. Сохраняйте понравившиеся идеи и прикрепляйте к записи.
          </p>
        </div>

        {/* Selected Inspos Counter & Quick Book Button */}
        <button
          onClick={() => setSwipeOpen(true)}
          disabled={inspos.length === 0}
          className="self-start md:self-end px-6 py-3.5 rounded-2xl neon text-sm font-medium cursor-pointer inline-flex items-center gap-2 shrink-0"
        >
          <Heart className="w-4 h-4" />
          {getHomeCopy(language).swipeOpen}
        </button>

        {attachedInspos.length > 0 && (
          <div className="p-4 rounded-3xl glass flex items-center gap-4 border border-[var(--glass-edge-top)]">
            <div className="text-xs">
              <span className="text-[var(--text)] font-semibold block">
                Выбрано референсов: {attachedInspos.length}
              </span>
              <span className="text-[10px] text-[var(--text-muted)]">Будут добавлены к комментарию записи</span>
            </div>
            <button
              onClick={() => openBookingModal()}
              className="px-4 py-2 rounded-full neon text-white text-xs font-bold uppercase transition-all shadow-md cursor-pointer"
            >
              {t.quickBookBtn}
            </button>
          </div>
        )}
      </div>

      {/* Search and Filter Row */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-3.5 left-4 z-10 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по названию или стилю (хром, френч, бархат...)"
              className="w-full glass rounded-full py-3 pl-11 pr-4 text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
            />
          </div>
        </div>

        {/* Curated Tags */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <button
            onClick={() => setSelectedTag('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
              selectedTag === 'all'
                ? 'neon text-white font-semibold'
                : 'glass text-[var(--text-2)] hover:text-[var(--text)]'
            }`}
          >
            {translateCategoryOrTag('Все стили', language)}
          </button>
          {/* Тег праздника может не входить в готовый список — показываем его, чтобы фильтр был виден */}
          {(selectedTag !== 'all' && !curatedTags.some((tg) => tg.toLowerCase() === selectedTag.toLowerCase())
            ? [selectedTag, ...curatedTags]
            : curatedTags
          ).map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(selectedTag === tag ? 'all' : tag)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedTag === tag
                  ? 'neon text-white font-semibold'
                  : 'glass text-[var(--text-2)] hover:text-[var(--text)]'
              }`}
            >
              <Tag className="w-3 h-3 text-[var(--accent)]" />
              <span>{translateCategoryOrTag(tag, language)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Gallery Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="aspect-[3/4] rounded-[24px] glass animate-pulse" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="py-20 text-center glass rounded-3xl p-8 max-w-md mx-auto">
          <Sparkles className="w-8 h-8 text-[var(--text-muted)] opacity-50 mx-auto mb-2" />
          <h3 className="font-serif text-xl font-medium text-[var(--text)] mb-1">
            Ничего не найдено
          </h3>
          <p className="text-xs text-[var(--text-2)]">
            Попробуйте изменить поисковый запрос или сбросить фильтры
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredItems.map((item) => {
            const isAttached = attachedInspos.some((att) => att.id === item.id);
            const isLiked = favoriteIds.has(item.id);
            const title = pickLang(language, item.title, item.title_uz, item.title_en);
            const desc = pickLang(language, item.description, item.description_uz, item.description_en);
            const cat = translateCategoryOrTag(item.category, language);
            const coverUrl = item.photos?.[0] ?? item.image_url;
            const photoCount = item.photos ? item.photos.length : 1;

            return (
              <div
                key={item.id}
                className="group relative rounded-[24px] overflow-hidden glass-card flex flex-col"
              >
                {/* Image */}
                <div 
                  onClick={() => setSelectedItem(item)}
                  className="aspect-[3/4] w-full overflow-hidden bg-[var(--almond)] relative cursor-pointer"
                >
                  <img
                    src={coverUrl}
                    alt={title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />

                  {/* Favorite Heart Button (Local storage) */}
                  <button
                    type="button"
                    onClick={(e) => toggleFavorite(item.id, e)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full chip-photo flex items-center justify-center transition-transform hover:scale-110 cursor-pointer shadow-sm z-10"
                    title={t.addToFavorites}
                    aria-label={t.addToFavorites}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isLiked
                          ? 'fill-rose-500 text-rose-500 drop-shadow-[0_0_6px_rgba(244,63,94,0.6)]'
                          : 'text-white'
                      }`}
                    />
                  </button>

                  {/* Category Pill */}
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full chip-photo text-[10px] text-white font-medium shadow-sm z-10">
                    {cat}
                  </div>

                  {/* Multiple photos count badge: 📷 N */}
                  {photoCount > 1 && (
                    <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full chip-photo text-[10px] text-white font-medium shadow-sm flex items-center gap-1 z-10 backdrop-blur-md border border-white/10">
                      <span>📷</span>
                      <span className="font-mono font-bold">{photoCount}</span>
                    </div>
                  )}

                  {/* Bottom Image Overlay Details */}
                  <div className={`absolute bottom-3 left-3 ${photoCount > 1 ? 'right-16' : 'right-3'} z-10 pointer-events-none`}>
                    <h3 className="text-xs sm:text-sm font-semibold text-white line-clamp-1">
                      {title}
                    </h3>
                    {desc && (
                      <p className="text-[11px] text-white/80 line-clamp-1 font-normal">
                        {desc}
                      </p>
                    )}
                  </div>
                </div>

                {/* Bottom Action: Attach to Booking */}
                <div className="p-3 bg-[var(--glass-bottom)] border-t border-[var(--glass-edge-bottom)]">
                  <button
                    type="button"
                    onClick={() => toggleAttachInspo(item)}
                    className={`w-full py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      isAttached
                        ? 'neon text-white'
                        : 'glass hover:border-[var(--glass-edge-top)] text-[var(--text)]'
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
            );
          })}
        </div>
      )}

      {/* Full-view Modal */}
      <InspirationViewer
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        isLiked={selectedItem ? favoriteIds.has(selectedItem.id) : false}
        onToggleFavorite={toggleFavorite}
      />

      <SwipeIdeas inspos={inspos} open={swipeOpen} onClose={() => setSwipeOpen(false)} />
    </div>
  );
};
