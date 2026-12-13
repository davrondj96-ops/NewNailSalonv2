import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Heart, 
  Check, 
  Plus, 
  Calendar,
  Tag as TagIcon
} from 'lucide-react';
import { InspirationItem } from '../../types/database';
import { useI18n, pickLang, translateCategoryOrTag } from '../../lib/i18n';
import { useBooking } from '../../context/BookingContext';
import { safeGet, safeSet } from '../../lib/safeStorage';
import { useBackClose } from '../../lib/backStack';

export const FAVORITES_STORAGE_KEY = 'nailartistry_favorite_inspo_ids';

interface InspirationViewerProps {
  item: InspirationItem | null;
  onClose: () => void;
  isLiked?: boolean;
  onToggleFavorite?: (id: string, e: React.MouseEvent) => void;
}

export const InspirationViewer: React.FC<InspirationViewerProps> = ({
  item,
  onClose,
  isLiked: externalIsLiked,
  onToggleFavorite: externalToggleFavorite,
}) => {
  const { t, language } = useI18n();
  const { attachedInspos, toggleAttachInspo, openBookingModal } = useBooking();

  const [currentIndex, setCurrentIndex] = useState(0);

  // Internal favorites fallback if not provided externally
  const [internalLiked, setInternalLiked] = useState<boolean>(() => {
    if (!item) return false;
    if (externalIsLiked !== undefined) return externalIsLiked;
    const saved = safeGet(FAVORITES_STORAGE_KEY);
    if (saved) {
      try {
        const set = new Set<string>(JSON.parse(saved));
        return set.has(item.id);
      } catch {}
    }
    return false;
  });

  // номер фото сбрасываем только когда открыли другую идею
  useEffect(() => {
    setCurrentIndex(0);
  }, [item?.id]);

  // сердечко синхронизируем отдельно
  useEffect(() => {
    if (!item) return;
    if (externalIsLiked !== undefined) {
      setInternalLiked(externalIsLiked);
    } else {
      const saved = safeGet(FAVORITES_STORAGE_KEY);
      try {
        setInternalLiked(saved ? new Set<string>(JSON.parse(saved)).has(item.id) : false);
      } catch {
        setInternalLiked(false);
      }
    }
  }, [item?.id, externalIsLiked]);

  // Lock background scroll when open
  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [item]);

  // Extract photos list
  const photos = React.useMemo(() => {
    if (!item) return [];
    if (Array.isArray(item.photos) && item.photos.length > 0) {
      return item.photos;
    }
    return item.image_url ? [item.image_url] : [];
  }, [item]);

  useEffect(() => {
    if (currentIndex > photos.length - 1) {
      setCurrentIndex(Math.max(0, photos.length - 1));
    }
  }, [photos.length, currentIndex]);

  const hasMultiplePhotos = photos.length > 1;

  // Preload adjacent photos for seamless transitions
  useEffect(() => {
    if (!hasMultiplePhotos) return;
    const prevIdx = (currentIndex - 1 + photos.length) % photos.length;
    const nextIdx = (currentIndex + 1) % photos.length;

    if (photos[prevIdx]) {
      const imgPrev = new Image();
      imgPrev.src = photos[prevIdx];
    }
    if (photos[nextIdx]) {
      const imgNext = new Image();
      imgNext.src = photos[nextIdx];
    }
  }, [currentIndex, photos, hasMultiplePhotos]);

  // Keyboard navigation
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && hasMultiplePhotos) {
        setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length);
      } else if (e.key === 'ArrowRight' && hasMultiplePhotos) {
        setCurrentIndex((prev) => (prev + 1) % photos.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, hasMultiplePhotos, photos.length, onClose]);

  // Touch swipe handling for mobile
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diffX = e.changedTouches[0].clientX - touchStartX.current;
    const diffY = e.changedTouches[0].clientY - (touchStartY.current ?? 0);

    // Swipe threshold: 40px, mainly horizontal
    if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX > 0 && hasMultiplePhotos) {
        // Swipe right -> previous photo
        setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length);
      } else if (diffX < 0 && hasMultiplePhotos) {
        // Swipe left -> next photo
        setCurrentIndex((prev) => (prev + 1) % photos.length);
      }
    }

    touchStartX.current = null;
    touchStartY.current = null;
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!item) return;

    if (externalToggleFavorite) {
      externalToggleFavorite(item.id, e);
      setInternalLiked(!internalLiked);
    } else {
      const saved = safeGet(FAVORITES_STORAGE_KEY);
      let set = new Set<string>();
      if (saved) {
        try {
          set = new Set<string>(JSON.parse(saved));
        } catch {}
      }
      if (set.has(item.id)) {
        set.delete(item.id);
        setInternalLiked(false);
      } else {
        set.add(item.id);
        setInternalLiked(true);
      }
      safeSet(FAVORITES_STORAGE_KEY, JSON.stringify(Array.from(set)));
      window.dispatchEvent(new Event('favorites-updated'));
    }
  };

  useBackClose(!!item, onClose);
  if (!item) return null;

  const isAttached = attachedInspos.some((att) => att.id === item.id);
  const currentPhotoUrl = photos[currentIndex] || item.image_url;
  const title = pickLang(language, item.title, item.title_uz, item.title_en);
  const desc = pickLang(language, item.description, item.description_uz, item.description_en);
  const cat = translateCategoryOrTag(item.category, language);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-3xl max-h-[92vh] flex flex-col rounded-[28px] sm:rounded-[32px] glass bg-[var(--bg)]/95 overflow-hidden border border-[var(--glass-edge-top)] text-[var(--text)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header / Close & Counter */}
        <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 flex items-center gap-2">
          {hasMultiplePhotos && (
            <span className="text-xs font-bold text-white px-3 py-1.5 rounded-full chip-photo bg-black/50 border border-white/10 shadow-sm backdrop-blur-md">
              {currentIndex + 1} / {photos.length}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full chip-photo bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition-transform hover:scale-110 cursor-pointer shadow-md border border-white/10"
            title={t.closeAction || t.close}
            aria-label={t.closeAction || t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Large Photo Section */}
        <div 
          className="relative w-full aspect-[4/3] sm:aspect-[16/10] max-h-[58vh] bg-neutral-950 flex items-center justify-center overflow-hidden select-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <img
            key={currentPhotoUrl}
            src={currentPhotoUrl}
            alt={title}
            className="w-full h-full object-contain transition-opacity duration-300"
          />

          {/* Navigation Arrows (‹ ›) - only when multiple photos */}
          {hasMultiplePhotos && (
            <>
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full chip-photo bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition-transform hover:scale-110 cursor-pointer shadow-lg border border-white/10"
                title={t.prevPhoto}
                aria-label={t.prevPhoto}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => (prev + 1) % photos.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full chip-photo bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition-transform hover:scale-110 cursor-pointer shadow-lg border border-white/10"
                title={t.nextPhoto}
                aria-label={t.nextPhoto}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Bottom Dots Indicator - only when multiple photos */}
          {hasMultiplePhotos && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full chip-photo bg-black/50 border border-white/10 shadow-sm backdrop-blur-md">
              {photos.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`transition-all cursor-pointer ${
                    idx === currentIndex
                      ? 'w-5 h-2 rounded-full bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]'
                      : 'w-2 h-2 rounded-full bg-white/40 hover:bg-white/70'
                  }`}
                  aria-label={`Photo ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Desktop Thumbnail Row - only when multiple photos */}
        {hasMultiplePhotos && (
          <div className="hidden sm:flex items-center gap-2 px-5 py-2.5 overflow-x-auto border-b border-[var(--glass-edge-bottom)] bg-black/30 no-scrollbar">
            {photos.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer bg-neutral-900 ${
                  idx === currentIndex
                    ? 'border-[var(--accent)] scale-105 shadow-md opacity-100 ring-2 ring-[var(--accent)]/30'
                    : 'border-white/10 opacity-60 hover:opacity-100'
                }`}
              >
                <img src={p} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Content Under Photo */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full glass text-[11px] font-semibold text-[var(--accent-hi)] inline-flex items-center gap-1.5 border border-[var(--glass-edge-top)]">
              {cat}
            </span>

            {item.tags && item.tags.map((tg) => (
              <span
                key={tg}
                className="px-2.5 py-0.5 rounded-full glass text-[10px] text-[var(--text-muted)] flex items-center gap-1"
              >
                <TagIcon className="w-2.5 h-2.5 text-[var(--accent)]" />
                <span>{translateCategoryOrTag(tg, language)}</span>
              </span>
            ))}
          </div>

          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-medium text-[var(--text)]">
              {title}
            </h3>
            {desc && (
              <p className="text-xs sm:text-sm text-[var(--text-2)] mt-1.5 leading-relaxed font-normal">
                {desc}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            {/* Attach to Booking */}
            <button
              type="button"
              onClick={() => toggleAttachInspo(item)}
              className={`flex-1 sm:flex-none py-2.5 px-5 rounded-full text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                isAttached
                  ? 'neon text-white'
                  : 'glass hover:border-[var(--glass-edge-top)] text-[var(--text)]'
              }`}
            >
              {isAttached ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>{t.attachedToBooking}</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 text-[var(--accent)]" />
                  <span>{t.attachToBooking}</span>
                </>
              )}
            </button>

            {/* Book Now */}
            <button
              type="button"
              onClick={() => {
                onClose();
                openBookingModal();
              }}
              className="flex-1 sm:flex-none py-2.5 px-5 rounded-full neon text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>{t.bookNow}</span>
            </button>

            {/* Favorite Heart Button */}
            <button
              type="button"
              onClick={handleFavoriteClick}
              className="w-10 h-10 rounded-full glass flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ml-auto"
              title={t.addToFavorites}
              aria-label={t.addToFavorites}
            >
              <Heart
                className={`w-4 h-4 ${
                  internalLiked
                    ? 'fill-rose-500 text-rose-500 drop-shadow-[0_0_6px_rgba(244,63,94,0.6)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
