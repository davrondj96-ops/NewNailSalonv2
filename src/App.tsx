import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import { I18nProvider, useI18n } from './lib/i18n';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider, useBooking } from './context/BookingContext';
import { HolidayThemeProvider } from './context/HolidayThemeContext';
import { NeonBackground } from './components/common/NeonBackground';
import { HolidayBanner } from './components/home/HolidayBanner';
import { 
  fetchActiveServices, 
  fetchActiveMasters, 
  fetchInspirationItems, 
  fetchReviews, 
  fetchPublicSettings,
  fetchHomeBanners,
  fetchJournalArticles,
  fetchNews,
  isSupabaseConfigured,
  supabase,
  getMyReferral,
  applyReferralCode
} from './lib/supabase';
import { safeGet, safeSet, safeRemove } from './lib/safeStorage';
import { useAuth } from './context/AuthContext';
import { 
  Service, 
  Master, 
  InspirationItem, 
  Review, 
  PublicSettings,
  HomeBanner,
  Article,
  NewsItem
} from './types/database';

// Components
import { Header } from './components/common/Header';
import { BottomNav } from './components/common/BottomNav';
import { HeroSection } from './components/home/HeroSection';
import { ServicesSection } from './components/home/ServicesSection';
import { MastersSection } from './components/home/MastersSection';
import { PortfolioSection } from './components/home/PortfolioSection';
import { PhilosophySection } from './components/home/PhilosophySection';
import { SterilizationSection } from './components/home/SterilizationSection';
import { FaqSection } from './components/home/FaqSection';
import { FreeSlotsSection } from './components/home/FreeSlotsSection';
import { QuizSection } from './components/home/QuizSection';
import { ServicesMarquee } from './components/home/ServicesMarquee';
import { GiftSection } from './components/home/GiftSection';
import { LocationSection } from './components/home/LocationSection';
import { PromosSection } from './components/home/PromosSection';
import { FloatingBook } from './components/common/FloatingBook';
import { WelcomePopup } from './components/common/WelcomePopup';
import { readOffers } from './lib/offers';
import { DECOR_PARTICLES, HolidayParticles } from './components/holiday/HolidayParticles';
import { useHolidayTheme } from './context/HolidayThemeContext';
import { useTheme } from './context/ThemeContext';
import { getHomeCopy } from './lib/homeCopy';
import { ClubSection } from './components/home/ClubSection';
import { Footer } from './components/common/Footer';
import { ReviewsSection } from './components/home/ReviewsSection';
import { ArticlesHomeSection } from './components/home/ArticlesHomeSection';
import { NewsSection } from './components/home/NewsSection';
import { AppScreens } from './components/app/AppScreens';
import { ServiceDetailModal } from './components/service/ServiceDetailModal';
import { readDeepLink, syncTabToUrl, updateSeo, updateStructuredData } from './lib/seo';
import { bindTelegramBackButton } from './lib/telegram';
import { useMagneticButtons } from './lib/magnetic';
import { bindNativeBackButton } from './lib/native';
import { APP_LAYOUT, SECTION_TAB } from './lib/appLayout';
import type { HomeSectionId } from './lib/homeSections';

// Разделы, которые не нужны на главной, грузятся по требованию (меньше начальная загрузка)
const BookingFlowModal = lazy(() => import('./components/booking/BookingFlowModal').then((m) => ({ default: m.BookingFlowModal })));
const InspirationGallery = lazy(() => import('./components/inspo/InspirationGallery').then((m) => ({ default: m.InspirationGallery })));
const MyAppointments = lazy(() => import('./components/appointments/MyAppointments').then((m) => ({ default: m.MyAppointments })));
const ChatView = lazy(() => import('./components/chat/ChatView').then((m) => ({ default: m.ChatView })));
const ProfileView = lazy(() => import('./components/profile/ProfileView').then((m) => ({ default: m.ProfileView })));
const ContactsView = lazy(() => import('./components/contacts/ContactsView').then((m) => ({ default: m.ContactsView })));
const ArticlesView = lazy(() => import('./components/articles/ArticlesView').then((m) => ({ default: m.ArticlesView })));

function SectionFallback() {
  return (
    <div className="py-24 flex justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
    </div>
  );
}

function MainLayout() {
  const { t, language } = useI18n();
  const { isAuthenticated } = useAuth();
  const { activeDetailService, closeServiceDetail, openBookingModal } = useBooking();
  useMagneticButtons();
  const { holidayTheme } = useHolidayTheme();
  const { theme } = useTheme();

  // Прямые ссылки: ?tab=chat, ?book=1&service=<id>&master=<id> (например, для Instagram)
  const deepLink = useRef(readDeepLink());
  const [currentTab, setCurrentTab] = useState<string>(deepLink.current.tab ?? 'home');
  const [services, setServices] = useState<Service[]>([]);
  const [masters, setMasters] = useState<Master[]>([]);
  const [inspos, setInspos] = useState<InspirationItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [banners, setBanners] = useState<HomeBanner[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [settings, setSettings] = useState<PublicSettings | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  // Праздничный баннер: «Идеи к празднику» (тег в «Идеях») и «Подарить сертификат» (окно в профиле)
  const [inspoTag, setInspoTag] = useState<string | null>(null);
  const [openGift, setOpenGift] = useState(false);

  // Переход к разделу главной (#prices, #faq…): с другой вкладки — сначала на главную
  const pendingSection = useRef<string | null>(null);
  const scrollToSection = (id: string) => {
    // Приложение: блок живёт в своём разделе бокового меню
    const targetTab = APP_LAYOUT ? SECTION_TAB[id as HomeSectionId] ?? 'home' : 'home';
    if (currentTab !== targetTab) {
      pendingSection.current = id;
      setCurrentTab(targetTab);
      return;
    }
    if (currentTab !== 'home' && !APP_LAYOUT) {
      pendingSection.current = id;
      setCurrentTab('home');
      return;
    }
    document.getElementById(id)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  // Toast State
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Тег «Идеи к празднику» и окно сертификата — только для перехода с баннера
  useEffect(() => {
    if (currentTab !== 'inspo') setInspoTag(null);
    if (currentTab !== 'profile') setOpenGift(false);
  }, [currentTab]);

  // Telegram Mini App: «Назад» в шапке Telegram возвращает на главную
  useEffect(() => bindTelegramBackButton(currentTab !== 'home', () => setCurrentTab('home')), [currentTab]);
  // Android-приложение: системная кнопка «Назад»
  const tabRef = useRef(currentTab);
  tabRef.current = currentTab;
  useEffect(() => bindNativeBackButton(() => tabRef.current === 'home', () => setCurrentTab('home')), []);

  // Ref for throttling tab return refetch (at most once every 60s)
  const lastVisibilityRefetch = useRef<number>(Date.now());

  // 1. Capture ?ref=CODE from URL
  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const refCode = urlParams.get('ref');
      if (refCode) {
        safeSet('nailartistry_ref', refCode.trim().toUpperCase());
        const cleanUrl = window.location.pathname + window.location.hash;
        window.history.replaceState({}, '', cleanUrl);
      }
    } catch (e) {
      console.warn('Error reading URL ref param:', e);
    }
  }, []);

  // 2. Auto-apply referral code after sign-in if available
  useEffect(() => {
    if (!isAuthenticated) return;
    const savedRef = safeGet('nailartistry_ref');
    if (savedRef) {
      getMyReferral().then(async (res) => {
        // ALWAYS remove saved code after checking/trying to apply so it doesn't repeat on every login
        safeRemove('nailartistry_ref');
        if (res.referral?.can_apply_code) {
          const applyRes = await applyReferralCode(savedRef);
          if (applyRes.success) {
            const percent = res.referral.new_percent || 10;
            setToastMessage({ text: t.referralAppliedToast(percent), type: 'success' });
          } else if (applyRes.error) {
            setToastMessage({ text: applyRes.error, type: 'error' });
          }
        }
      }).catch(() => {
        safeRemove('nailartistry_ref');
      });
    }
  }, [isAuthenticated, t]);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [srvs, mstrs, ins, revs, setts, bnnrs, arts, nws] = await Promise.all([
          fetchActiveServices(),
          fetchActiveMasters(),
          fetchInspirationItems(),
          fetchReviews(),
          fetchPublicSettings(),
          fetchHomeBanners(),
          fetchJournalArticles(),
          fetchNews(),
        ]);
        setServices(srvs);
        setMasters(mstrs);
        setInspos(ins);
        setReviews(revs);
        if (setts) setSettings(setts);
        setBanners(bnnrs);
        setArticles(arts);
        setNews(nws);
      } catch (e) {
        console.warn('Initial data load error:', e);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();

    // 1. Realtime subscription to home_banners and posts
    let channel: any = null;
    if (isSupabaseConfigured) {
      channel = supabase
        .channel('public-content-realtime')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'home_banners' },
          () => {
            fetchHomeBanners().then(setBanners);
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'posts' },
          () => {
            fetchJournalArticles().then(setArticles);
            fetchNews().then(setNews);
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'services' },
          () => {
            fetchActiveServices().then(setServices);
          }
        )
        .subscribe();
    }

    // 2. Refetch on visibilitychange (return to tab), throttled to at most once per minute
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const now = Date.now();
        if (now - lastVisibilityRefetch.current >= 60000) {
          lastVisibilityRefetch.current = now;
          fetchHomeBanners().then(setBanners);
          fetchJournalArticles().then(setArticles);
          fetchNews().then(setNews);
          // Проценты скидок и контакты из админки — без перезагрузки страницы
          fetchPublicSettings().then((st) => st && setSettings(st));
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Адрес страницы и заголовок вкладки браузера следуют за разделом
  useEffect(() => {
    syncTabToUrl(currentTab);
    updateSeo(currentTab, language, settings);
    const section = pendingSection.current;
    pendingSection.current = null;
    if (section && (currentTab === 'home' || APP_LAYOUT)) {
      requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView({ block: 'start' }));
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [currentTab, language, settings]);

  // Разметка для поисковиков: салон, адрес, телефон, рейтинг по отзывам
  useEffect(() => {
    const rated = reviews.filter((r) => r.rating > 0);
    const value = rated.length ? rated.reduce((s, r) => s + r.rating, 0) / rated.length : 0;
    updateStructuredData(settings, { value, count: rated.length });
  }, [settings, reviews]);

  // ?book=1 — сразу открыть запись (с услугой/мастером из ссылки, если указаны)
  useEffect(() => {
    const link = deepLink.current;
    if (!link.book || isLoading) return;
    link.book = false;
    const service = link.serviceId ? services.find((s) => s.id === link.serviceId) : undefined;
    const master = link.masterId ? masters.find((m) => m.id === link.masterId) : undefined;
    openBookingModal(service, master);
  }, [isLoading, services, masters, openBookingModal]);

  return (
    <div className="min-h-screen flex flex-col text-[var(--text)] selection:bg-[var(--accent)] selection:text-white pb-20 md:pb-0 relative">
      <NeonBackground />
      
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 max-w-sm px-4 py-3 rounded-2xl glass border border-[var(--glass-edge-top)] flex items-center gap-3 text-xs font-semibold animate-in fade-in slide-in-from-top-2">
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span className="flex-1 text-[var(--text)]">{toastMessage.text}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="p-1 rounded-lg hover:bg-[var(--almond)] text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {!isSupabaseConfigured && (
        <div className="bg-[var(--accent-deep)] text-white text-xs font-semibold py-2 px-4 text-center sticky top-0 z-50 shadow-md">
          Сайт не подключён к серверу
        </div>
      )}

      {/* Editorial Top Bar */}
      <Header currentTab={currentTab} setCurrentTab={setCurrentTab} onSection={scrollToSection} />

      {/* Main Content Area */}
      <main className="flex-1">
        <Suspense fallback={<SectionFallback />}>
        {APP_LAYOUT && (
          <AppScreens
            currentTab={currentTab}
            setCurrentTab={setCurrentTab}
            scrollToSection={scrollToSection}
            services={services}
            masters={masters}
            inspos={inspos}
            reviews={reviews}
            articles={articles}
            news={news}
            banners={banners}
            settings={settings}
            isLoading={isLoading}
            onGift={() => {
              setOpenGift(true);
              setCurrentTab('profile');
            }}
            onIdeas={(tag) => {
              setInspoTag(tag);
              setCurrentTab('inspo');
            }}
            onArticle={(id) => {
              setSelectedArticleId(id);
              setCurrentTab('articles');
            }}
          />
        )}

        {currentTab === 'home' && !APP_LAYOUT && (
          <div className="space-y-2.5">
            <div className="mx-2.5 md:mx-6 empty:hidden">
              <HolidayBanner
                onGift={() => {
                  setOpenGift(true);
                  setCurrentTab('profile');
                }}
                onIdeas={(tag) => {
                  setInspoTag(tag);
                  setCurrentTab('inspo');
                }}
                inspoTags={isLoading ? [] : inspos.flatMap((i) => [...(i.tags ?? []), i.category])}
              />
            </div>

            <HeroSection
              banners={banners}
              onCalculate={() => scrollToSection('prices')}
              address={settings?.salon_address}
              hours={settings?.salon_working_hours}
              onFind={() => scrollToSection('location')}
              firstVisitPercent={readOffers(settings).firstVisit}
            />
            <FreeSlotsSection services={services} masters={masters} isLoading={isLoading} />
            <LocationSection settings={settings} />
            <PhilosophySection />
            <ServicesMarquee services={services} />
            <PortfolioSection
              inspos={inspos}
              isLoading={isLoading}
              onExploreMore={() => setCurrentTab('inspo')}
            />
            <QuizSection services={services} inspos={inspos} />
            <PromosSection settings={settings} onSection={scrollToSection} />
            <ServicesSection services={services} isLoading={isLoading} />
            <MastersSection masters={masters} isLoading={isLoading} />
            <SterilizationSection />
            <ReviewsSection reviews={reviews} isLoading={isLoading} />
            <GiftSection onOpenProfile={() => setCurrentTab('profile')} />
            <ClubSection onOpenProfile={() => setCurrentTab('profile')} />
            <ArticlesHomeSection
              articles={articles}
              onExploreAll={() => {
                setSelectedArticleId(null);
                setCurrentTab('articles');
              }}
              onSelectArticle={(art) => {
                setSelectedArticleId(art.id);
                setCurrentTab('articles');
              }}
            />
            <NewsSection news={news} />
            <ServicesMarquee services={services} reverse />
            <FaqSection />
          </div>
        )}

        {currentTab === 'articles' && (
          <ArticlesView 
            articles={articles}
            services={services} 
            initialArticleId={selectedArticleId}
          />
        )}

        {currentTab === 'inspo' && (
          <InspirationGallery key={inspoTag ?? 'all'} masters={masters} initialTag={inspoTag} />
        )}

        {currentTab === 'appointments' && (
          <MyAppointments services={services} masters={masters} onNavigateTab={setCurrentTab} />
        )}

        {currentTab === 'chat' && (
          <ChatView />
        )}

        {currentTab === 'profile' && (
          <ProfileView openGift={openGift} onGiftOpened={() => setOpenGift(false)} />
        )}

        {currentTab === 'reviews' && !APP_LAYOUT && (
          <div className="py-6">
            <ReviewsSection reviews={reviews} isLoading={isLoading} />
          </div>
        )}

        {currentTab === 'contacts' && !APP_LAYOUT && (
          <ContactsView settings={settings} />
        )}
        </Suspense>
      </main>

      {!APP_LAYOUT && <Footer settings={settings} onNavigate={setCurrentTab} />}

      {holidayTheme && DECOR_PARTICLES[holidayTheme.decor] && (
        <HolidayParticles kind={DECOR_PARTICLES[holidayTheme.decor]!} dark={theme === 'dark'} />
      )}
      <FloatingBook label={getHomeCopy(language).floatBook} />
      <WelcomePopup
        enabled={currentTab === 'home'}
        percent={readOffers(settings).firstVisit}
        title={getHomeCopy(language).welcomeTitle}
        text={getHomeCopy(language).welcomeText}
        book={getHomeCopy(language).welcomeBook}
        later={getHomeCopy(language).welcomeLater}
        closeLabel={getHomeCopy(language).close}
        onBook={() => scrollToSection('slots')}
      />

      {/* Fixed Mobile Bottom Navigation */}
      <BottomNav currentTab={currentTab} setCurrentTab={setCurrentTab} />

      {/* Service Detail Modal */}
      {activeDetailService && (
        <ServiceDetailModal
          service={activeDetailService}
          masters={masters}
          onClose={closeServiceDetail}
        />
      )}

      {/* Global Booking Flow Modal */}
      <Suspense fallback={null}>
        <BookingFlowModal 
          services={services} 
          masters={masters}
          onSuccessRedirect={() => setCurrentTab('appointments')}
          onNavigateTab={setCurrentTab}
        />
      </Suspense>

    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <I18nProvider>
          <HolidayThemeProvider>
            <BookingProvider>
              <MainLayout />
            </BookingProvider>
          </HolidayThemeProvider>
        </I18nProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
