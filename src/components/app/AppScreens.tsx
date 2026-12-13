import React from 'react';
import { ArrowUpRight, Scissors, Images, Users, Gift, Info, MapPin } from 'lucide-react';
import type { Service, Master, InspirationItem, Review, PublicSettings, HomeBanner, Article, NewsItem } from '../../types/database';
import { useI18n } from '../../lib/i18n';
import { AppTab, appTabLabel } from '../../lib/appLayout';
import { readOffers } from '../../lib/offers';
import { HolidayBanner } from '../home/HolidayBanner';
import { HeroSection } from '../home/HeroSection';
import { FreeSlotsSection } from '../home/FreeSlotsSection';
import { PromosSection } from '../home/PromosSection';
import { ServicesSection } from '../home/ServicesSection';
import { QuizSection } from '../home/QuizSection';
import { PortfolioSection } from '../home/PortfolioSection';
import { MastersSection } from '../home/MastersSection';
import { ReviewsSection } from '../home/ReviewsSection';
import { GiftSection } from '../home/GiftSection';
import { ClubSection } from '../home/ClubSection';
import { PhilosophySection } from '../home/PhilosophySection';
import { SterilizationSection } from '../home/SterilizationSection';
import { NewsSection } from '../home/NewsSection';
import { FaqSection } from '../home/FaqSection';
import { LocationSection } from '../home/LocationSection';
import { ArticlesHomeSection } from '../home/ArticlesHomeSection';

interface AppScreensProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  scrollToSection: (id: string) => void;
  services: Service[];
  masters: Master[];
  inspos: InspirationItem[];
  reviews: Review[];
  articles: Article[];
  news: NewsItem[];
  banners: HomeBanner[];
  settings: PublicSettings | null;
  isLoading: boolean;
  onGift: () => void;
  onIdeas: (tag: string) => void;
  onArticle: (id: string | null) => void;
}

const TILES: { tab: AppTab; Icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
  { tab: 'services', Icon: Scissors },
  { tab: 'portfolio', Icon: Images },
  { tab: 'masters', Icon: Users },
  { tab: 'gifts', Icon: Gift },
  { tab: 'about', Icon: Info },
  { tab: 'contacts', Icon: MapPin },
];

/**
 * Экраны приложения: короткая главная и разделы бокового меню.
 * Те же блоки, что на сайте, только разнесены по разделам.
 */
export const AppScreens: React.FC<AppScreensProps> = (p) => {
  const { language } = useI18n();
  const tab = p.currentTab;

  if (tab === 'home') {
    return (
      <div className="space-y-2.5">
        <div className="mx-2.5 md:mx-6 empty:hidden">
          <HolidayBanner
            onGift={p.onGift}
            onIdeas={p.onIdeas}
            inspoTags={p.isLoading ? [] : p.inspos.flatMap((i) => [...(i.tags ?? []), i.category])}
          />
        </div>
        <HeroSection
          banners={p.banners}
          onCalculate={() => p.scrollToSection('prices')}
          address={p.settings?.salon_address}
          hours={p.settings?.salon_working_hours}
          onFind={() => p.scrollToSection('location')}
          firstVisitPercent={readOffers(p.settings).firstVisit}
        />

        {/* Быстрые переходы в разделы */}
        <div className="mx-2.5 md:mx-6 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {TILES.map(({ tab: t, Icon }) => (
            <button
              key={t}
              onClick={() => p.setCurrentTab(t)}
              className="section-card !mx-0 text-left p-4 min-h-[104px] flex flex-col justify-between cursor-pointer"
            >
              <span className="flex items-center justify-between w-full">
                <Icon className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.6} />
                <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)]" />
              </span>
              <span className="font-serif text-lg leading-tight text-[var(--text)]">{appTabLabel(language, t)}</span>
            </button>
          ))}
        </div>

        <FreeSlotsSection services={p.services} masters={p.masters} isLoading={p.isLoading} />
        <PromosSection settings={p.settings} onSection={p.scrollToSection} />
      </div>
    );
  }

  if (tab === 'services') {
    return (
      <div className="space-y-2.5">
        <ServicesSection services={p.services} isLoading={p.isLoading} />
        <QuizSection services={p.services} inspos={p.inspos} />
      </div>
    );
  }

  if (tab === 'portfolio') {
    return (
      <div className="space-y-2.5">
        <PortfolioSection inspos={p.inspos} isLoading={p.isLoading} onExploreMore={() => p.setCurrentTab('inspo')} />
      </div>
    );
  }

  if (tab === 'masters') {
    return <MastersSection masters={p.masters} isLoading={p.isLoading} />;
  }

  if (tab === 'reviews') {
    return <ReviewsSection reviews={p.reviews} isLoading={p.isLoading} />;
  }

  if (tab === 'gifts') {
    return (
      <div className="space-y-2.5">
        <GiftSection onOpenProfile={() => p.setCurrentTab('profile')} />
        <ClubSection onOpenProfile={() => p.setCurrentTab('profile')} />
      </div>
    );
  }

  if (tab === 'about') {
    return (
      <div className="space-y-2.5">
        <PhilosophySection />
        <SterilizationSection />
        <NewsSection news={p.news} />
        <ArticlesHomeSection
          articles={p.articles}
          onExploreAll={() => p.onArticle(null)}
          onSelectArticle={(art) => p.onArticle(art.id)}
        />
        <FaqSection />
      </div>
    );
  }

  if (tab === 'contacts') {
    return <LocationSection settings={p.settings} />;
  }

  return null;
};
