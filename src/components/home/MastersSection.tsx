import React from 'react';
import { Star, Award, CalendarPlus, Heart } from 'lucide-react';
import { Master } from '../../types/database';
import { getHomeCopy } from '../../lib/homeCopy';
import { useI18n, pickLang } from '../../lib/i18n';
import { useBooking } from '../../context/BookingContext';
import { useAuth } from '../../context/AuthContext';
import { setMyFavoriteMaster } from '../../lib/supabase';
import { Container, Reveal, SectionCard, SectionHeading } from '../ui/Editorial';
import { DragSlider } from '../ui/DragSlider';
import { sectionCounter } from '../../lib/homeSections';

interface MastersSectionProps {
  masters: Master[];
  isLoading: boolean;
}

export const MastersSection: React.FC<MastersSectionProps> = ({ masters, isLoading }) => {
  const { t, language } = useI18n();
  const { openBookingModal } = useBooking();
  const { isAuthenticated, clientProfile, refreshProfile } = useAuth();

  const getMasterSpec = (m: Master) => pickLang(language, m.specialization, m.title_uz, m.title_en);
  const c = getHomeCopy(language);
  const getMasterBio = (m: Master) => pickLang(language, m.bio, m.bio_uz, m.bio_en);

  return (
    <SectionCard id="masters">
      <Container>
        <Reveal className="mb-8">
          <SectionHeading counter={sectionCounter('masters')} eyebrow={c.mastersEyebrow} title={t.ourMastersTitle} />
          <p className="text-sm text-[var(--text-muted)] mt-4 max-w-xl">{t.ourMastersSub}</p>
        </Reveal>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-80 rounded-[24px] glass animate-pulse" />
            ))}
          </div>
        ) : (
          <DragSlider hint={c.dragHint} prevLabel={c.prev} nextLabel={c.next}>
            {masters.map((master) => (
              <div
                key={master.id}
                className="group relative flex flex-col rounded-3xl bg-[var(--card-tint)] p-4 overflow-hidden shrink-0 snap-start w-[78%] sm:w-[42%] lg:w-[calc((100%-72px)/4)]"
              >
                {/* Photo & Rating */}
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[var(--almond)] mb-4">
                  <img
                    src={master.photo_url}
                    alt={master.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none"
                    loading="lazy"
                    draggable={false}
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
                      className="absolute top-2.5 left-2.5 p-2 rounded-full chip-photo text-white hover:scale-110 transition-transform cursor-pointer shadow-sm z-10"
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
                  <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full chip-photo text-[11px] font-semibold text-white flex items-center gap-1 shadow-sm">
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
                    <h3 className="font-serif text-xl font-medium text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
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
                    className="w-full py-2.5 rounded-xl bg-[var(--card)] hover:neon text-[var(--text)] text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>Записаться к мастеру</span>
                  </button>
                </div>

              </div>
            ))}
          </DragSlider>
        )}
      </Container>
    </SectionCard>
  );
};
