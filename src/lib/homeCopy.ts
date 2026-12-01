import { Language } from './i18n';

/**
 * Тексты разделов главной страницы в стиле «воздушного минимализма»:
 * первый экран, подход студии, портфолио, прайс с калькулятором, стерильность, вопросы.
 * Акцентное слово заголовка выделяется курсивом (поле *Accent).
 */
export interface HomeCopy {
  heroBadge: string;
  heroTitleStart: string;
  heroTitleAccent: string;
  heroTitleEnd: string;
  heroText: string;
  heroCtaBook: string;
  heroCtaCalc: string;
  heroFacts: { value: string; label: string }[];
  heroCardEyebrow: string;
  heroCardText: string;

  philosophyEyebrow: string;
  philosophyTitle: string;
  philosophyAccent: string;
  philosophyItems: { title: string; text: string }[];

  portfolioEyebrow: string;
  portfolioTitle: string;
  portfolioAccent: string;
  portfolioAll: string;
  portfolioMore: string;
  portfolioEmpty: string;
  portfolioBookLook: string;
  close: string;

  pricesEyebrow: string;
  pricesTitle: string;
  pricesAccent: string;
  pricesEmpty: string;
  calcTitle: string;
  calcBadge: string;
  calcBase: string;
  calcExtras: string;
  calcNoExtras: string;
  calcTime: string;
  calcBook: string;
  calcFrom: string;

  mastersEyebrow: string;

  sterilEyebrow: string;
  sterilTitle: string;
  sterilAccent: string;
  sterilText: string;
  sterilSteps: { title: string; text: string }[];

  reviewsEyebrow: string;

  faqEyebrow: string;
  faqTitle: string;
  faqAccent: string;
  faq: { q: string; a: string }[];

  footerAbout: string;
  footerLocation: string;
  footerBooking: string;
  footerBookOnline: string;
  footerTelegram: string;
  footerCall: string;
  footerRights: string;

  scrollHint: string;

  /** Названия разделов главной (шапка, меню, счётчики «03 / 07») */
  sectionNames: Record<string, string>;
  menu: string;
  menuSections: string;
  menuPages: string;
  dragHint: string;
  theme: string;
  themeLight: string;
  themeDark: string;
  language: string;
  prev: string;
  next: string;
}

const ru: HomeCopy = {
  heroBadge: 'Свободные окна на эту неделю · Ташкент',
  heroTitleStart: 'Безопасный маникюр с идеальным ',
  heroTitleAccent: 'нюдом',
  heroTitleEnd: ' и тонкой архитектурой',
  heroText:
    'Бережная работа без пропилов и перегрева, гипоаллергенные базы и покрытие, которое носится до 4 недель без отслоек.',
  heroCtaBook: 'Выбрать время онлайн',
  heroCtaCalc: 'Рассчитать стоимость',
  heroFacts: [
    { value: '100%', label: 'Стерилизация по СанПиН' },
    { value: '90 мин', label: 'Среднее время комплекса' },
    { value: '180+', label: 'Нюдовых и базовых оттенков' },
  ],
  heroCardEyebrow: 'Гарантия качества',
  heroCardText: '7 дней на покрытие и бесплатный ремонт',

  philosophyEyebrow: 'Эстетика и забота',
  philosophyTitle: 'Почему клиенты возвращаются ',
  philosophyAccent: 'каждые 3 недели',
  philosophyItems: [
    {
      title: 'Тонкое и прочное укрепление',
      text: 'Работаем твёрдыми гелями и полигелями. Ногти выглядят естественно и изящно, но не ломаются и не скручиваются.',
    },
    {
      title: 'Палитра «тихой роскоши»',
      text: 'Молочные, полупрозрачные и камуфлирующие базы, деликатные шиммеры — подбираем под подтон кожи.',
    },
    {
      title: 'Атмосфера отдыха',
      text: 'Удобное кресло, чай или свежий кофе, спокойная музыка и никакой спешки во время процедуры.',
    },
  ],

  portfolioEyebrow: 'Портфолио',
  portfolioTitle: 'Избранные ',
  portfolioAccent: 'работы',
  portfolioAll: 'Все работы',
  portfolioMore: 'Смотреть все идеи',
  portfolioEmpty: 'Работы скоро появятся',
  portfolioBookLook: 'Записаться на такой же образ',
  close: 'Закрыть',

  pricesEyebrow: 'Услуги и стоимость',
  pricesTitle: 'Прозрачный прайс без ',
  pricesAccent: 'скрытых доплат',
  pricesEmpty: 'Прайс скоро появится',
  calcTitle: 'Калькулятор визита',
  calcBadge: 'Онлайн-расчёт',
  calcBase: '1. Основная услуга',
  calcExtras: '2. Дополнительно',
  calcNoExtras: 'К этой услуге нет дополнений',
  calcTime: 'Примерное время',
  calcBook: 'Записаться',
  calcFrom: 'от',

  mastersEyebrow: 'Команда',

  sterilEyebrow: 'Безопасность без компромиссов',
  sterilTitle: '3 этапа стерилизации и ',
  sterilAccent: 'одноразовые',
  sterilText:
    'Каждый набор инструментов проходит полный цикл обработки. Индивидуальный крафт-пакет с индикатором вскрывается при вас перед началом процедуры.',
  sterilSteps: [
    { title: 'Дезинфекция и УЗ-мойка', text: 'Погружение в сертифицированный раствор и очистка в ультразвуковой ванне.' },
    { title: 'Сухожаровой шкаф (180 °C)', text: 'Термическая стерилизация 60 минут с контролем индикаторов.' },
    { title: 'Одноразовые пилки и бафы', text: 'Сменные файлы, апельсиновые палочки и безворсовые салфетки утилизируются сразу после визита.' },
  ],

  reviewsEyebrow: 'Впечатления',

  faqEyebrow: 'Частые вопросы',
  faqTitle: 'Памятка ',
  faqAccent: 'перед визитом',
  faq: [
    {
      q: 'Как подготовиться к процедуре?',
      a: 'Специальная подготовка не нужна. Просим лишь не наносить жирный крем или масло на руки за 2–3 часа до визита — так база лучше сцепляется с ногтем.',
    },
    {
      q: 'Что делать, если я опаздываю или нужно перенести запись?',
      a: 'Перенести или отменить запись можно в разделе «Мои записи» или в чате с салоном. Если опаздываете больше чем на 15 минут, напишите нам — подскажем, что успеем сделать.',
    },
    {
      q: 'Работаете ли вы с ослабленными и «клюющими» ногтями?',
      a: 'Да. Поднимаем клюющий свободный край полигелем, восстанавливаем уголки и выстраиваем правильную архитектуру без утолщения.',
    },
    {
      q: 'Можно ли записаться на конкретный дизайн?',
      a: 'Да. В портфолио или в разделе «Идеи» нажмите «Записаться на такой же образ» — фото прикрепится к записи, и мастер подготовится заранее.',
    },
  ],

  footerAbout: 'Камерная студия эстетичного маникюра и безопасного ухода за ногтями. Работаем по предварительной записи.',
  footerLocation: 'Локация',
  footerBooking: 'Запись',
  footerBookOnline: 'Записаться онлайн',
  footerTelegram: 'Написать в Telegram',
  footerCall: 'Позвонить',
  footerRights: 'Все права защищены.',
  scrollHint: 'Листайте, чтобы увидеть больше',
  sectionNames: { philosophy: 'Подход', portfolio: 'Портфолио', prices: 'Прайс', masters: 'Мастера', sterilization: 'Стерильность', reviews: 'Отзывы', faq: 'Вопросы' },
  menu: 'Меню',
  menuSections: 'Разделы главной',
  menuPages: 'Страницы',
  dragHint: 'Тяните',
  theme: 'Тема',
  themeLight: 'Светлая',
  themeDark: 'Тёмная',
  language: 'Язык',
  prev: 'Назад',
  next: 'Вперёд',
};

const uz: HomeCopy = {
  heroBadge: 'Shu hafta uchun bo‘sh vaqtlar · Toshkent',
  heroTitleStart: 'Mukammal ',
  heroTitleAccent: 'nyud',
  heroTitleEnd: ' va nozik arxitekturali xavfsiz manikyur',
  heroText:
    'Tirnoqni qizdirmasdan va shikastlamasdan ehtiyotkor ish, gipoallergen bazalar va 4 haftagacha ko‘chmasdan turadigan qoplama.',
  heroCtaBook: 'Onlayn vaqt tanlash',
  heroCtaCalc: 'Narxni hisoblash',
  heroFacts: [
    { value: '100%', label: 'SanPiN bo‘yicha sterilizatsiya' },
    { value: '90 daq', label: 'Kompleksning o‘rtacha vaqti' },
    { value: '180+', label: 'Nyud va bazaviy ranglar' },
  ],
  heroCardEyebrow: 'Sifat kafolati',
  heroCardText: 'Qoplamaga 7 kun kafolat va bepul tuzatish',

  philosophyEyebrow: 'Estetika va g‘amxo‘rlik',
  philosophyTitle: 'Mijozlar nega ',
  philosophyAccent: 'har 3 haftada qaytadi',
  philosophyItems: [
    {
      title: 'Nozik va mustahkam',
      text: 'Qattiq gel va poligel bilan ishlaymiz. Tirnoqlar tabiiy va nafis ko‘rinadi, lekin sinmaydi va qayrilmaydi.',
    },
    {
      title: '«Sokin hashamat» palitrasi',
      text: 'Sutli, yarim shaffof va kamuflyaj bazalar, nozik shimmerlar — teri tusiga qarab tanlaymiz.',
    },
    {
      title: 'Dam olish muhiti',
      text: 'Qulay kreslo, choy yoki yangi qahva, sokin musiqa va muolaja vaqtida shoshilmaslik.',
    },
  ],

  portfolioEyebrow: 'Portfolio',
  portfolioTitle: 'Tanlangan ',
  portfolioAccent: 'ishlar',
  portfolioAll: 'Barcha ishlar',
  portfolioMore: 'Barcha g‘oyalarni ko‘rish',
  portfolioEmpty: 'Ishlar tez orada paydo bo‘ladi',
  portfolioBookLook: 'Xuddi shunday obrazga yozilish',
  close: 'Yopish',

  pricesEyebrow: 'Xizmatlar va narxlar',
  pricesTitle: 'Yashirin to‘lovlarsiz ',
  pricesAccent: 'shaffof narxlar',
  pricesEmpty: 'Narxlar tez orada paydo bo‘ladi',
  calcTitle: 'Tashrif kalkulyatori',
  calcBadge: 'Onlayn hisob',
  calcBase: '1. Asosiy xizmat',
  calcExtras: '2. Qo‘shimcha',
  calcNoExtras: 'Bu xizmatga qo‘shimchalar yo‘q',
  calcTime: 'Taxminiy vaqt',
  calcBook: 'Yozilish',
  calcFrom: 'dan',

  mastersEyebrow: 'Jamoa',

  sterilEyebrow: 'Murosasiz xavfsizlik',
  sterilTitle: 'Sterilizatsiyaning 3 bosqichi va ',
  sterilAccent: 'bir martalik',
  sterilText:
    'Har bir asboblar to‘plami to‘liq ishlov siklidan o‘tadi. Indikatorli kraft-paket muolaja oldidan sizning ko‘z o‘ngingizda ochiladi.',
  sterilSteps: [
    { title: 'Dezinfeksiya va UT-yuvish', text: 'Sertifikatlangan eritmaga botirish va ultratovushli vannada tozalash.' },
    { title: 'Quruq issiqlik shkafi (180 °C)', text: 'Indikatorlar nazorati bilan 60 daqiqalik termik sterilizatsiya.' },
    { title: 'Bir martalik egov va baflar', text: 'Almashtiriladigan fayllar, apelsin tayoqchalari va salfetkalar tashrifdan keyin darhol utilizatsiya qilinadi.' },
  ],

  reviewsEyebrow: 'Taassurotlar',

  faqEyebrow: 'Ko‘p beriladigan savollar',
  faqTitle: 'Tashrifdan ',
  faqAccent: 'oldin eslatma',
  faq: [
    {
      q: 'Muolajaga qanday tayyorlanish kerak?',
      a: 'Maxsus tayyorgarlik kerak emas. Faqat tashrifdan 2–3 soat oldin qo‘llarga yog‘li krem yoki moy surtmang — baza tirnoqqa yaxshiroq yopishadi.',
    },
    {
      q: 'Kechiksam yoki yozuvni ko‘chirish kerak bo‘lsa-chi?',
      a: 'Yozuvni «Mening yozuvlarim» bo‘limida yoki salon bilan chatda ko‘chirish yoki bekor qilish mumkin. 15 daqiqadan ko‘proq kechiksangiz, bizga yozing.',
    },
    {
      q: 'Zaif va pastga egilgan tirnoqlar bilan ishlaysizmi?',
      a: 'Ha. Erkin chetni poligel bilan ko‘taramiz, burchaklarni tiklaymiz va qalinlashtirmasdan to‘g‘ri arxitektura quramiz.',
    },
    {
      q: 'Muayyan dizaynga yozilsa bo‘ladimi?',
      a: 'Ha. Portfolio yoki «G‘oyalar» bo‘limida «Xuddi shunday obrazga yozilish» tugmasini bosing — rasm yozuvga biriktiriladi.',
    },
  ],

  footerAbout: 'Estetik manikyur va tirnoqlarni xavfsiz parvarishlash studiyasi. Oldindan yozilish bo‘yicha ishlaymiz.',
  footerLocation: 'Manzil',
  footerBooking: 'Yozilish',
  footerBookOnline: 'Onlayn yozilish',
  footerTelegram: 'Telegramda yozish',
  footerCall: 'Qo‘ng‘iroq qilish',
  footerRights: 'Barcha huquqlar himoyalangan.',
  scrollHint: 'Ko‘proq ko‘rish uchun pastga suring',
  sectionNames: { philosophy: 'Yondashuv', portfolio: 'Portfolio', prices: 'Narxlar', masters: 'Ustalar', sterilization: 'Sterillik', reviews: 'Sharhlar', faq: 'Savollar' },
  menu: 'Menyu',
  menuSections: 'Bosh sahifa bo‘limlari',
  menuPages: 'Sahifalar',
  dragHint: 'Torting',
  theme: 'Mavzu',
  themeLight: 'Yorug‘',
  themeDark: 'Qorong‘i',
  language: 'Til',
  prev: 'Orqaga',
  next: 'Oldinga',
};

const en: HomeCopy = {
  heroBadge: 'Open slots this week · Tashkent',
  heroTitleStart: 'Safe manicure with the perfect ',
  heroTitleAccent: 'nude',
  heroTitleEnd: ' and refined architecture',
  heroText:
    'Gentle work with no overheating or filing damage, hypoallergenic bases and a finish that lasts up to 4 weeks without lifting.',
  heroCtaBook: 'Book a time online',
  heroCtaCalc: 'Estimate the price',
  heroFacts: [
    { value: '100%', label: 'Medical-grade sterilisation' },
    { value: '90 min', label: 'Average full-service visit' },
    { value: '180+', label: 'Nude and base shades' },
  ],
  heroCardEyebrow: 'Quality guarantee',
  heroCardText: '7-day finish guarantee with free repair',

  philosophyEyebrow: 'Aesthetics and care',
  philosophyTitle: 'Why clients come back ',
  philosophyAccent: 'every 3 weeks',
  philosophyItems: [
    {
      title: 'Thin yet strong overlays',
      text: 'We work with hard gels and polygels. Nails look natural and delicate, yet they don’t break or curl.',
    },
    {
      title: 'A “quiet luxury” palette',
      text: 'Milky, sheer and camouflage bases plus delicate shimmers, matched to your skin undertone.',
    },
    {
      title: 'A place to unwind',
      text: 'A comfortable chair, tea or fresh coffee, calm music and no rush during your appointment.',
    },
  ],

  portfolioEyebrow: 'Portfolio',
  portfolioTitle: 'Selected ',
  portfolioAccent: 'work',
  portfolioAll: 'All work',
  portfolioMore: 'See all ideas',
  portfolioEmpty: 'Work coming soon',
  portfolioBookLook: 'Book this look',
  close: 'Close',

  pricesEyebrow: 'Services and prices',
  pricesTitle: 'Transparent prices with ',
  pricesAccent: 'no hidden extras',
  pricesEmpty: 'Prices coming soon',
  calcTitle: 'Visit calculator',
  calcBadge: 'Instant estimate',
  calcBase: '1. Main service',
  calcExtras: '2. Extras',
  calcNoExtras: 'No extras for this service',
  calcTime: 'Approximate time',
  calcBook: 'Book',
  calcFrom: 'from',

  mastersEyebrow: 'Our team',

  sterilEyebrow: 'Safety without compromise',
  sterilTitle: '3 stages of sterilisation and ',
  sterilAccent: 'single-use',
  sterilText:
    'Every tool set goes through a full processing cycle. Your sealed kraft pouch with an indicator is opened in front of you.',
  sterilSteps: [
    { title: 'Disinfection and ultrasonic cleaning', text: 'Soaking in a certified solution and cleaning in an ultrasonic bath.' },
    { title: 'Dry-heat cabinet (180 °C)', text: '60 minutes of thermal sterilisation with indicator control.' },
    { title: 'Single-use files and buffers', text: 'Replaceable files, orange sticks and lint-free wipes are disposed of right after your visit.' },
  ],

  reviewsEyebrow: 'Impressions',

  faqEyebrow: 'FAQ',
  faqTitle: 'Before ',
  faqAccent: 'your visit',
  faq: [
    {
      q: 'How should I prepare?',
      a: 'No special preparation is needed. Just avoid rich hand cream or oil 2–3 hours before your visit so the base bonds better.',
    },
    {
      q: 'What if I’m running late or need to reschedule?',
      a: 'You can reschedule or cancel in “My bookings” or in the salon chat. If you’re more than 15 minutes late, message us and we’ll tell you what we can still do.',
    },
    {
      q: 'Do you work with weak or downward-curving nails?',
      a: 'Yes. We lift the free edge with polygel, rebuild corners and create the right architecture without bulk.',
    },
    {
      q: 'Can I book a specific design?',
      a: 'Yes. In the portfolio or Ideas section tap “Book this look” — the photo is attached to your booking so the artist can prepare.',
    },
  ],

  footerAbout: 'An intimate studio for aesthetic manicure and safe nail care. By appointment only.',
  footerLocation: 'Location',
  footerBooking: 'Booking',
  footerBookOnline: 'Book online',
  footerTelegram: 'Message on Telegram',
  footerCall: 'Call us',
  footerRights: 'All rights reserved.',
  scrollHint: 'Scroll to see more',
  sectionNames: { philosophy: 'Approach', portfolio: 'Portfolio', prices: 'Prices', masters: 'Artists', sterilization: 'Hygiene', reviews: 'Reviews', faq: 'FAQ' },
  menu: 'Menu',
  menuSections: 'On this page',
  menuPages: 'Pages',
  dragHint: 'Drag',
  theme: 'Theme',
  themeLight: 'Light',
  themeDark: 'Dark',
  language: 'Language',
  prev: 'Previous',
  next: 'Next',
};

const copy: Record<Language, HomeCopy> = { ru, uz, en };

export function getHomeCopy(lang: Language): HomeCopy {
  return copy[lang] || ru;
}
