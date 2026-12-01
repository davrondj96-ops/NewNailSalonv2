import React, { useState } from 'react';
import { Star, MessageSquare, Quote, Plus, ShieldCheck, Lock, Image as ImageIcon, X } from 'lucide-react';
import { Review } from '../../types/database';
import { useI18n } from '../../lib/i18n';
import { useAuth } from '../../context/AuthContext';
import { submitMyReview, fetchReviews, uploadReviewPhoto, deleteReviewPhotos } from '../../lib/supabase';
import { PhoneAuthForm } from '../common/PhoneAuthForm';
import { parseSupabaseError } from '../../lib/errorUtils';

interface ReviewsSectionProps {
  reviews: Review[];
  isLoading: boolean;
}

// Compress image helper
async function compressImage(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const MAX = 1280;
        let w = img.width;
        let h = img.height;
        if (w > MAX || h > MAX) {
          if (w > h) {
            h = Math.round((h * MAX) / w);
            w = MAX;
          } else {
            w = Math.round((w * MAX) / h);
            h = MAX;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('Canvas context error'));
        }
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Canvas toBlob failed'));
          },
          'image/jpeg',
          0.85
        );
      };
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ reviews, isLoading }) => {
  const { t, language } = useI18n();
  const { isAuthenticated, user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [serverReviews, setServerReviews] = useState<Review[] | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // Lightbox modal state
  const [activePhotoUrl, setActivePhotoUrl] = useState<string | null>(null);

  const displayReviews = serverReviews || reviews;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const filesArr = Array.from(e.target.files);
    const combined = [...selectedFiles, ...filesArr].slice(0, 3);
    setSelectedFiles(combined);

    // Create object URLs for local preview
    const urls = combined.map((f) => URL.createObjectURL(f));
    setPreviewUrls(urls);
  };

  const handleRemoveFile = (index: number) => {
    const updatedFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(updatedFiles);
    const updatedUrls = updatedFiles.map((f) => URL.createObjectURL(f));
    setPreviewUrls(updatedUrls);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || isSubmitting) return;

    if (comment.trim().length < 3) {
      setReviewError('Отзыв слишком короткий (минимум 3 символа)');
      return;
    }

    if (selectedFiles.length > 3) {
      setReviewError(t.reviewPhotosLimit);
      return;
    }

    setIsSubmitting(true);
    setReviewError(null);

    const uploadedPaths: string[] = [];

    try {
      if (selectedFiles.length > 0 && user?.id) {
        for (const file of selectedFiles) {
          const compressedBlob = await compressImage(file);
          const uploadRes = await uploadReviewPhoto(user.id, compressedBlob);
          if (uploadRes.error || !uploadRes.path) {
            if (uploadedPaths.length > 0) {
              await deleteReviewPhotos(uploadedPaths);
            }
            setReviewError(uploadRes.error ? parseSupabaseError(uploadRes.error, language) : t.reviewPhotoInvalid);
            setIsSubmitting(false);
            return;
          }
          uploadedPaths.push(uploadRes.path);
        }
      }

      const result = await submitMyReview({
        rating,
        comment: comment.trim(),
        photoPaths: uploadedPaths,
      });

      setIsSubmitting(false);

      if (result.success) {
        const refreshed = await fetchReviews();
        setServerReviews(refreshed);
        setComment('');
        setSelectedFiles([]);
        setPreviewUrls([]);
        setSubmitted(true);
        setTimeout(() => {
          setSubmitted(false);
          setIsModalOpen(false);
        }, 1500);
      } else {
        setReviewError(result.error || t.genericError);
      }
    } catch (err: any) {
      if (uploadedPaths.length > 0) {
        await deleteReviewPhotos(uploadedPaths);
      }
      setIsSubmitting(false);
      setReviewError(parseSupabaseError(err, language));
    }
  };

  return (
    <section className="py-12 border-t border-[var(--glass-edge-bottom)]">
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-[var(--accent)] text-xs font-bold uppercase tracking-wider mb-2">
              <span className="neon-dot !w-1.5 !h-1.5" />
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Real Experiences</span>
            </div>
            <h2 className="font-['Unbounded'] text-2xl sm:text-3xl lg:text-4xl font-bold text-[var(--text)]">
              {t.reviewsTitle}
            </h2>
            <p className="text-sm text-[var(--text-2)] mt-1.5 max-w-xl font-normal">
              {t.reviewsSub}
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass hover:neon text-xs font-semibold text-[var(--text)] hover:text-white transition-all cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4 text-[var(--accent)]" />
            <span>Оставить отзыв</span>
          </button>
        </div>

        {/* Reviews Cards */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 rounded-[24px] glass animate-pulse" />
            ))}
          </div>
        ) : displayReviews.length === 0 ? (
          <div className="py-12 px-6 text-center glass rounded-[24px] max-w-lg mx-auto">
            <MessageSquare className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2 opacity-50" />
            <h3 className="font-['Unbounded'] text-base font-bold text-[var(--text)] mb-1">
              Пока нет отзывов
            </h3>
            <p className="text-xs text-[var(--text-2)] mb-4 font-normal">
              Поделитесь вашим впечатлением от визита в салон NailArtistry.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-2.5 rounded-full neon text-white text-xs font-semibold shadow-md transition-all cursor-pointer"
            >
              Написать первый отзыв
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayReviews.map((rev) => (
              <div
                key={rev.id}
                className="relative flex flex-col justify-between glass-card p-6 overflow-hidden"
              >
                <Quote className="w-8 h-8 text-[var(--accent)] opacity-20 absolute top-5 right-5" />

                <div>
                  {/* Rating Stars and Verified Badge */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < rev.rating
                              ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_4px_rgba(251,191,36,0.5)]'
                              : 'text-[var(--text-muted)]/30'
                          }`}
                        />
                      ))}
                    </div>

                    {rev.is_verified && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full glass border border-emerald-500/30 text-emerald-400 text-[10px] font-medium shadow-sm">
                        <ShieldCheck className="w-3 h-3 text-emerald-400" />
                        <span>Проверенный визит</span>
                      </span>
                    )}
                  </div>

                  {/* Comment */}
                  <p className="text-sm text-[var(--text)] leading-relaxed font-normal mb-4 italic">
                    "{rev.comment}"
                  </p>

                  {/* Review Photos Thumbnails */}
                  {rev.review_photos && rev.review_photos.length > 0 && (
                    <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
                      {rev.review_photos.map((photo) => (
                        <div
                          key={photo.id}
                          onClick={() => setActivePhotoUrl(photo.public_url || photo.image_path)}
                          className="w-16 h-16 rounded-xl overflow-hidden glass border border-white/10 shrink-0 cursor-pointer hover:scale-105 transition-transform"
                        >
                          <img
                            src={photo.public_url || photo.image_path}
                            alt="Отзыв"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Admin Reply block */}
                  {rev.admin_reply && (
                    <div className="mb-4 p-3 rounded-2xl glass border-l-2 border-l-[var(--accent)] text-xs text-[var(--text-2)] space-y-1">
                      <span className="font-semibold text-[var(--text)] block text-[11px]">Ответ студии:</span>
                      <p className="font-normal">{rev.admin_reply}</p>
                    </div>
                  )}
                </div>

                {/* Author Info */}
                <div className="flex items-center gap-3 pt-4 border-t border-[var(--glass-edge-bottom)]">
                  <div className="w-8 h-8 rounded-full neon flex items-center justify-center text-white font-bold text-xs shrink-0">
                    {rev.author_name ? rev.author_name[0].toUpperCase() : 'N'}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-xs font-semibold text-[var(--text)] truncate">
                      {rev.author_name || 'Гость салона'}
                    </span>
                    {(rev.service_name || rev.master_name) && (
                      <span className="text-[11px] text-[var(--text-muted)] truncate">
                        {rev.service_name || 'Маникюр'} {rev.master_name ? `· ${rev.master_name}` : ''}
                      </span>
                    )}
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>

      {/* Review Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md glass rounded-3xl p-6 shadow-2xl relative border border-[var(--glass-edge-top)] space-y-4">
            <h3 className="font-['Unbounded'] text-lg font-bold text-[var(--text)]">
              Ваш отзыв о визите
            </h3>
            <p className="text-xs text-[var(--text-2)] font-normal">
              Поделитесь впечатлением о мастере и атмосфере в NailArtistry Studio.
            </p>

            {!isAuthenticated ? (
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl glass flex items-center gap-2.5 text-xs text-[var(--text-2)]">
                  <Lock className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  <span>Для публикации отзыва необходимо войти в аккаунт</span>
                </div>
                <PhoneAuthForm />
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full py-2 text-xs text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                >
                  Отмена
                </button>
              </div>
            ) : submitted ? (
              <div className="py-8 text-center text-[var(--accent)] font-semibold text-sm">
                Спасибо за ваш отзыв! Мы ценим ваше доверие.
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                {reviewError && (
                  <div className="p-3.5 rounded-xl bg-red-950/80 border border-red-800 text-xs text-red-200">
                    {reviewError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-2">
                    Оценка
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1 cursor-pointer focus:outline-none"
                      >
                        <Star
                          className={`w-7 h-7 ${
                            star <= rating
                              ? 'fill-amber-400 text-amber-400 scale-110 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]'
                              : 'text-[var(--text-muted)]/30'
                          } transition-all`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-1.5 flex items-center justify-between">
                    <span>Ваш отзыв (3-1000 символов):</span>
                    <span className="text-[10px] text-[var(--text-muted)]">{comment.length}/1000</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={3}
                    maxLength={1000}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Напишите, как прошёл ваш визит..."
                    className="w-full bg-[var(--glass-bottom)] border border-[var(--glass-edge-bottom)] focus:border-[var(--accent)] rounded-2xl p-3.5 text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none transition-colors"
                  />
                </div>

                {/* Photo Upload Section */}
                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-1.5">
                    {t.attachPhotosBtn}
                  </label>
                  
                  {previewUrls.length < 3 && (
                    <label className="flex items-center justify-center gap-2 p-3 rounded-2xl glass border border-dashed border-[var(--glass-edge-top)] hover:border-[var(--accent)] text-xs text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer transition-colors mb-2">
                      <ImageIcon className="w-4 h-4 text-[var(--accent)]" />
                      <span>Выбрать фото (до 3 шт.)</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </label>
                  )}

                  {previewUrls.length > 0 && (
                    <div className="flex gap-2.5 overflow-x-auto pb-1">
                      {previewUrls.map((url, idx) => (
                        <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden glass border border-white/10 shrink-0">
                          <img src={url} alt="Preview" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveFile(idx)}
                            className="absolute top-1 right-1 p-0.5 rounded-full bg-black/70 text-white hover:bg-rose-500 cursor-pointer transition-colors"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-[10px] text-[var(--text-muted)] mt-1">{t.photosMaxLimitNote}</p>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-full glass text-xs font-medium text-[var(--text-2)] hover:text-[var(--text)] transition-colors cursor-pointer"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || comment.trim().length < 3}
                    className="px-6 py-2.5 rounded-full neon text-white text-xs font-semibold shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? t.loading : 'Опубликовать'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Lightbox photo modal */}
      {activePhotoUrl && (
        <div
          onClick={() => setActivePhotoUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md cursor-pointer"
        >
          <div className="relative max-w-2xl max-h-[85vh] overflow-hidden rounded-2xl">
            <img src={activePhotoUrl} alt="Фото отзыва" className="w-full h-full object-contain max-h-[85vh]" />
            <button
              onClick={() => setActivePhotoUrl(null)}
              className="absolute top-3 right-3 p-2 rounded-full glass text-white hover:bg-white/20 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

    </section>
  );
};
