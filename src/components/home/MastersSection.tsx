import React from 'react';
import { Star, Award, CalendarPlus, Heart } from 'lucide-react';
import { Master } from '../../types/database';
import { useI18n, pickLang } from '../../lib/i18n';
import { useBooking } from '../../context/BookingContext';
import { useAuth } from '../../context/AuthContext';
import { setMyFavoriteMaster } from '../../lib/supabase';

interface MastersSectionProps {
  masters: Master[];
  isLoading: boolean;
}

export const MastersSection: React.FC<MastersSectionProps> = ({ masters, isLoading }) => {
  const { t, language } = useI18n();
  const { openBookingModal } = useBooking();
  const { isAuthenticated, clientProfile, refreshProfile } = useAuth();

  const getMasterSpec = (m: Master) => pickLang(language, m.specialization, m.title_uz, m.title_en);
  const getMasterBio = (m: Master) => pickLang(language, m.bio, m.bio_uz, m.bio_en);

  return (
    <section className="py-12 border-t border-[var(--glass-edge-bottom)]">
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-[var(--accent)] text-xs font-bold uppercase tracking-wider mb-2">
              <span className="neon-dot !w-1.5 !h-1.5" />
              <span>Haute Artisans</span>
            </div>
            <h2 className="font-['Unbounded'] text-2xl sm:text-3xl lg:text-4xl font-bold text-[var(--text)]">
              {t.ourMastersTitle}
            </h2>
            <p className="text-sm text-[var(--text-2)] mt-1.5 max-w-xl font-normal">
              {t.ourMastersSub}
            </p>
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-80 rounded-[24px] glass animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {masters.map((master) => (
              <div
                key={master.id}
                className="group relative flex flex-col glass-card p-4 overflow-hidden"
              >
                {/* Photo & Rating */}
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-black/10 mb-4">
                  <img
                    src={master.photo_url}
                    alt={master.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                  
                  {/* Heart button for favorite master */}
                  {isAuthenticated && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const isFav = clientProfile?.favorite_master_id === master.id;
                        setMyFavoriteMaster(isFav ? null : master.id).then(() => refreshProfile());
                      }}
                      className="absolute top-2.5 left-2.5 p-2 rounded-full glass text-white hover:scale-110 transition-transform cursor-pointer shadow-sm z-10"
                      title={clientProfile?.favorite_master_id === master.id ? 'Убрать из избранного' : 'В избранное'}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 transition-colors ${
                          clientProfile?.favorite_master_id === master.id
                            ? 'fill-rose-500 text-rose-500'
                            : 'text-white/80 hover:text-rose-400'
                        }`}
                      />
                    </button>
                  )}

                  {/* Rating pill top right */}
                  <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full glass text-[11px] font-semibold text-white flex items-center gap-1 shadow-sm">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>{master.rating.toFixed(2)}</span>
                    <span className="text-white/70 font-normal">({master.reviews_count})</span>
                  </div>

                  {/* Experience badge bottom left */}
                  <div className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full neon text-white text-[10px] font-bold tracking-wide uppercase">
                    {master.experience_years} лет опыта
                  </div>
                </div>

                {/* Master Details */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-['Unbounded'] text-base font-bold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                      {master.name}
                    </h3>
                    <p className="text-xs text-[var(--accent-hi)] font-semibold mt-0.5 mb-2">
                      {getMasterSpec(master)}
                    </p>
                    {getMasterBio(master) && (
                      <p className="text-xs text-[var(--text-2)] line-clamp-2 leading-relaxed mb-4 font-normal">
                        {getMasterBio(master)}
                      </p>
                    )}
                  </div>

                  {/* Booking CTA */}
                  <button
                    onClick={() => openBookingModal(undefined, master)}
                    className="w-full py-2.5 rounded-full glass hover:neon text-[var(--text)] hover:text-white text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>Записаться к мастеру</span>
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
};
