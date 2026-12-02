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
  // Свободные окна
  slotsEyebrow: string;
  slotsTitle: string;
  slotsAccent: string;
  slotsSub: string;
  slotsToday: string;
  slotsTomorrow: string;
  slotsEmpty: string;
  slotsNoService: string;
  slotsHint: string;
  slotsNearest: string;

  // Квиз
  quizEyebrow: string;
  quizTitle: string;
  quizAccent: string;
  quizSub: string;
  quizStart: string;
  quizQuestion: string;
  quizBack: string;
  quizQuestions: { q: string; options: { id: string; label: string; hint: string }[] }[];
  quizResult: string;
  quizWhy: string;
  quizRemoval: string;
  quizLooks: string;
  quizBook: string;
  quizRestart: string;
  quizAttach: string;

  // Свайп по идеям
  swipeOpen: string;
  swipeTitle: string;
  swipeHint: string;
  swipeLike: string;
  swipeNope: string;
  swipeUndo: string;
  swipeDone: (n: number) => string;
  swipeDoneEmpty: string;
  swipeBook: string;
  swipeAgain: string;
  swipeAttached: string;
  // Сертификат
  giftEyebrow: string;
  giftTitle: string;
  giftAccent: string;
  giftSub: string;
  giftDesign: string;
  giftDesigns: Record<string, string>;
  giftAmount: string;
  giftOther: string;
  giftTo: string;
  giftToPlaceholder: string;
  giftPhone: string;
  giftWish: string;
  giftWishPlaceholder: string;
  giftCardLabel: string;
  giftCardFrom: string;
  giftSend: string;
  giftLoginFirst: string;
  giftHow: string;

  // Клуб: лояльность и «когда на коррекцию»
  clubEyebrow: string;
  clubTitle: string;
  clubAccent: string;
  loyaltyTitle: string;
  loyaltyVisits: (n: number) => string;
  loyaltyLeft: (n: number, percent: number) => string;
  loyaltyReady: (percent: number) => string;
  loyaltyGuest: string;
  loyaltyLogin: string;
  loyaltyOff: string;
  loyaltyInvite: (percent: number) => string;
  loyaltyCopy: string;
  loyaltyCopied: string;
  nextTitle: string;
  nextSub: string;
  nextLast: string;
  nextLastAuto: string;
  nextEvery: string;
  nextWeeks: (n: number) => string;
  nextDate: string;
  nextIn: (days: number) => string;
  nextOverdue: string;
  nextCalendar: string;
  nextGoogle: string;
  nextBook: string;
  nextEventTitle: string;
  // Как нас найти
  findEyebrow: string;
  findTitle: string;
  findAccent: string;
  findAddress: string;
  findHours: string;
  findPhone: string;
  findOpenNow: (until: string) => string;
  findClosedNow: (from: string) => string;
  findRouteYandex: string;
  findRouteGoogle: string;
  findOpenMap: string;
  findCopy: string;
  findCopied: string;
  findHeroChip: string;
  // Круглая кнопка, плавающая запись, акции, окно «Впервые у нас?»
  ringText: (percent: number) => string;
  ringTextNoDiscount: string;
  ringBook: string;
  floatBook: string;
  promoEyebrow: string;
  promoTitle: string;
  promoAccent: string;
  promoFirstTitle: (p: number) => string;
  promoFirstText: string;
  promoLoyaltyTitle: (every: number, p: number) => string;
  promoLoyaltyText: string;
  promoReferralTitle: (newP: number, invP: number) => string;
  promoReferralText: string;
  promoGiftTitle: string;
  promoGiftText: string;
  promoHolidayText: (p: number) => string;
  promoBook: string;
  promoMore: string;
  promoInvite: string;
  promoGiftCta: string;
  welcomeTitle: string;
  welcomeText: (p: number) => string;
  welcomeBook: string;
  welcomeLater: string;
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
  sectionNames: { slots: 'Свободное время', location: 'Как нас найти', philosophy: 'Подход', portfolio: 'Портфолио', quiz: 'Подбор', promos: 'Акции', prices: 'Прайс', masters: 'Мастера', sterilization: 'Стерильность', reviews: 'Отзывы', gift: 'Сертификат', club: 'Клуб', faq: 'Вопросы' },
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
  slotsEyebrow: 'Онлайн-запись',
  slotsTitle: 'Свободное ',
  slotsAccent: 'время',
  slotsSub: 'Выберите услугу и день — нажмите на время, и запись откроется с уже выбранным окном.',
  slotsToday: 'Сегодня',
  slotsTomorrow: 'Завтра',
  slotsEmpty: 'На этот день свободных окон нет — выберите другой день.',
  slotsNoService: 'Услуги скоро появятся',
  slotsHint: 'Время по Ташкенту',
  slotsNearest: 'Ближайшее окно',

  quizEyebrow: 'Подбор за 30 секунд',
  quizTitle: 'Какой маникюр ',
  quizAccent: 'подходит вам',
  quizSub: 'Три вопроса — и мы подскажем услугу и идеи в вашем стиле.',
  quizStart: 'Пройти подбор',
  quizQuestion: 'Вопрос',
  quizBack: 'Назад',
  quizQuestions: [
    {
      q: 'Что для вас важнее всего?',
      options: [
        { id: 'bare', label: 'Ухоженный вид', hint: 'Без покрытия, просто аккуратно' },
        { id: 'lasting', label: 'Стойкий цвет', hint: 'Чтобы держалось 3–4 недели' },
        { id: 'length', label: 'Длина и форма', hint: 'Хочу длиннее и ровнее' },
        { id: 'design', label: 'Дизайн', hint: 'Френч, рисунки, акценты' },
      ],
    },
    {
      q: 'Какие у вас сейчас ногти?',
      options: [
        { id: 'strong', label: 'Крепкие', hint: 'Растут ровно, не ломаются' },
        { id: 'thin', label: 'Тонкие', hint: 'Слоятся и ломаются' },
        { id: 'short', label: 'Короткие', hint: 'Хочется добавить длину' },
        { id: 'old', label: 'Старое покрытие', hint: 'Нужно снять перед процедурой' },
      ],
    },
    {
      q: 'Какой стиль вам ближе?',
      options: [
        { id: 'nude', label: 'Нежный нюд', hint: 'Молочные и бежевые оттенки' },
        { id: 'french', label: 'Френч и классика', hint: 'Тонкая линия улыбки' },
        { id: 'art', label: 'Яркий арт', hint: 'Рисунки, персонажи, 3D' },
        { id: 'dark', label: 'Тёмный и дерзкий', hint: 'Чёрный, готика, хром' },
      ],
    },
  ],
  quizResult: 'Вам подойдёт',
  quizWhy: 'Подобрали по вашим ответам. Детали можно обсудить с мастером в чате.',
  quizRemoval: 'Перед процедурой понадобится снятие старого покрытия:',
  quizLooks: 'Идеи в вашем стиле',
  quizBook: 'Записаться на эту услугу',
  quizRestart: 'Пройти заново',
  quizAttach: 'Нажмите на фото, чтобы прикрепить его к записи — мастер увидит референс заранее.',

  swipeOpen: 'Подобрать свайпом',
  swipeTitle: 'Нравится или нет?',
  swipeHint: 'Вправо — нравится, влево — пропустить',
  swipeLike: 'Нравится',
  swipeNope: 'Пропустить',
  swipeUndo: 'Вернуть',
  swipeDone: (n) => `Вам понравилось: ${n}`,
  swipeDoneEmpty: 'Ничего не приглянулось — загляните в раздел «Идеи», там больше работ.',
  swipeBook: 'Записаться с этими идеями',
  swipeAgain: 'Ещё раз',
  swipeAttached: 'Понравившиеся фото прикреплены к записи — мастер увидит их заранее.',

  giftEyebrow: 'Подарок',
  giftTitle: 'Подарочный ',
  giftAccent: 'сертификат',
  giftSub: 'Соберите открытку: оформление, сумма и пожелание. Оплатить можно в студии — код сертификата появится в профиле.',
  giftDesign: 'Оформление',
  giftDesigns: { nude: 'Нюд', marble: 'Мрамор', night: 'Вечер', holiday: 'Праздник' },
  giftAmount: 'Сумма',
  giftOther: 'Другая',
  giftTo: 'Кому',
  giftToPlaceholder: 'Имя получателя',
  giftPhone: 'Телефон получателя (необязательно)',
  giftWish: 'Пожелание',
  giftWishPlaceholder: 'Например: «С днём рождения! Пусть руки радуют каждый день»',
  giftCardLabel: 'Подарочный сертификат',
  giftCardFrom: 'для',
  giftSend: 'Оформить сертификат',
  giftLoginFirst: 'Войдите по номеру телефона, чтобы оформить сертификат — так он сохранится в вашем профиле.',
  giftHow: 'Минимальная сумма — 50 000 сум. Сертификат действует на все услуги студии.',

  clubEyebrow: 'Для своих',
  clubTitle: 'Клуб ',
  clubAccent: 'NailArtistry',
  loyaltyTitle: 'Ваши визиты',
  loyaltyVisits: (n) => `Визитов в студии: ${n}`,
  loyaltyLeft: (n, p) => `До скидки ${p}% — ${n} ${n === 1 ? 'визит' : n < 5 ? 'визита' : 'визитов'}`,
  loyaltyReady: (p) => `Следующий визит — со скидкой ${p}%`,
  loyaltyGuest: 'Каждый постоянный визит приближает вас к скидке. Войдите, чтобы видеть свой прогресс и бонусы.',
  loyaltyLogin: 'Войти по номеру телефона',
  loyaltyOff: 'Программа лояльности скоро заработает.',
  loyaltyInvite: (p) => `Приглашайте подруг — у них скидка ${p}% на первый визит`,
  loyaltyCopy: 'Скопировать ссылку',
  loyaltyCopied: 'Ссылка скопирована',
  nextTitle: 'Когда на коррекцию',
  nextSub: 'Покрытие лучше обновлять каждые 3–4 недели — так ногти остаются ровными и крепкими.',
  nextLast: 'Последний визит',
  nextLastAuto: 'по вашей истории визитов',
  nextEvery: 'Как часто',
  nextWeeks: (n) => `${n} нед.`,
  nextDate: 'Следующий визит',
  nextIn: (d) => (d === 0 ? 'сегодня' : `через ${d} ${d % 10 === 1 && d % 100 !== 11 ? 'день' : [2, 3, 4].includes(d % 10) && ![12, 13, 14].includes(d % 100) ? 'дня' : 'дней'}`),
  nextOverdue: 'пора обновить покрытие',
  nextCalendar: 'В календарь (.ics)',
  nextGoogle: 'Google Календарь',
  nextBook: 'Записаться на эту дату',
  nextEventTitle: 'Маникюр в NailArtistry',
  findEyebrow: 'Локация',
  findTitle: 'Как нас ',
  findAccent: 'найти',
  findAddress: 'Адрес',
  findHours: 'Часы работы',
  findPhone: 'Телефон',
  findOpenNow: (until) => `Открыто до ${until}`,
  findClosedNow: (from) => `Закрыто · откроется в ${from}`,
  findRouteYandex: 'Маршрут в Яндекс Картах',
  findRouteGoogle: 'Google Maps',
  findOpenMap: 'Открыть карту',
  findCopy: 'Скопировать адрес',
  findCopied: 'Адрес скопирован',
  findHeroChip: 'Как добраться',
  ringText: (p) => `−${p}% на первый визит ✦ −${p}% на первый визит ✦ `,
  ringTextNoDiscount: 'Онлайн-запись 24/7 ✦ Ташкент ✦ Онлайн-запись 24/7 ✦ Ташкент ✦ ',
  ringBook: 'Записаться',
  floatBook: 'Онлайн-запись',
  promoEyebrow: 'Предложения',
  promoTitle: 'Акции ',
  promoAccent: 'месяца',
  promoFirstTitle: (p) => `−${p}% на первый визит`,
  promoFirstText: 'Для новых клиентов. Скидка применится сама при онлайн-записи — без промокодов.',
  promoLoyaltyTitle: (n, p) => `Каждый ${n}-й визит −${p}%`,
  promoLoyaltyText: 'Мы считаем визиты за вас — скидка подставится в запись автоматически.',
  promoReferralTitle: (a, b) => `Подруге −${a}%, вам −${b}%`,
  promoReferralText: 'Поделитесь своей ссылкой: подруге скидка на первый визит, вам — на следующий, когда она придёт.',
  promoGiftTitle: 'Подарочный сертификат',
  promoGiftText: 'Любая сумма от 50 000 сум, красивая открытка. Оплата в студии.',
  promoHolidayText: (p) => `Праздничная скидка ${p}% на все услуги — успейте записаться.`,
  promoBook: 'Записаться',
  promoMore: 'Подробнее',
  promoInvite: 'Пригласить',
  promoGiftCta: 'Оформить',
  welcomeTitle: 'Впервые у нас?',
  welcomeText: (p) => `Дарим −${p}% на первый визит. Скидка применится автоматически, когда вы запишетесь онлайн.`,
  welcomeBook: 'Выбрать время',
  welcomeLater: 'Не сейчас',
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
  sectionNames: { slots: 'Bo‘sh vaqt', location: 'Manzil', philosophy: 'Yondashuv', portfolio: 'Portfolio', quiz: 'Tanlov', promos: 'Aksiyalar', prices: 'Narxlar', masters: 'Ustalar', sterilization: 'Sterillik', reviews: 'Sharhlar', gift: 'Sertifikat', club: 'Klub', faq: 'Savollar' },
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
  slotsEyebrow: 'Onlayn yozilish',
  slotsTitle: 'Bo‘sh ',
  slotsAccent: 'vaqtlar',
  slotsSub: 'Xizmat va kunni tanlang — vaqtni bossangiz, yozilish shu vaqt bilan ochiladi.',
  slotsToday: 'Bugun',
  slotsTomorrow: 'Ertaga',
  slotsEmpty: 'Bu kunga bo‘sh vaqt yo‘q — boshqa kunni tanlang.',
  slotsNoService: 'Xizmatlar tez orada paydo bo‘ladi',
  slotsHint: 'Toshkent vaqti bilan',
  slotsNearest: 'Eng yaqin vaqt',

  quizEyebrow: '30 soniyada tanlov',
  quizTitle: 'Sizga qaysi ',
  quizAccent: 'manikyur mos',
  quizSub: 'Uchta savol — va biz xizmat hamda uslubingizga mos g‘oyalarni taklif qilamiz.',
  quizStart: 'Tanlovni boshlash',
  quizQuestion: 'Savol',
  quizBack: 'Orqaga',
  quizQuestions: [
    {
      q: 'Siz uchun eng muhimi nima?',
      options: [
        { id: 'bare', label: 'Ozoda ko‘rinish', hint: 'Qoplamasiz, shunchaki tartibli' },
        { id: 'lasting', label: 'Chidamli rang', hint: '3–4 hafta tursin' },
        { id: 'length', label: 'Uzunlik va shakl', hint: 'Uzunroq va tekisroq' },
        { id: 'design', label: 'Dizayn', hint: 'Frenç, rasmlar, aksentlar' },
      ],
    },
    {
      q: 'Hozir tirnoqlaringiz qanday?',
      options: [
        { id: 'strong', label: 'Mustahkam', hint: 'Tekis o‘sadi, sinmaydi' },
        { id: 'thin', label: 'Yupqa', hint: 'Qatlanadi va sinadi' },
        { id: 'short', label: 'Kalta', hint: 'Uzunlik qo‘shgim keladi' },
        { id: 'old', label: 'Eski qoplama', hint: 'Avval olib tashlash kerak' },
      ],
    },
    {
      q: 'Qaysi uslub sizga yaqin?',
      options: [
        { id: 'nude', label: 'Nozik nyud', hint: 'Sutli va bej ranglar' },
        { id: 'french', label: 'Frenç va klassika', hint: 'Nozik chiziq' },
        { id: 'art', label: 'Yorqin art', hint: 'Rasmlar, personajlar, 3D' },
        { id: 'dark', label: 'To‘q va jasur', hint: 'Qora, gotika, xrom' },
      ],
    },
  ],
  quizResult: 'Sizga mos keladi',
  quizWhy: 'Javoblaringiz bo‘yicha tanladik. Tafsilotlarni chatda usta bilan kelishish mumkin.',
  quizRemoval: 'Muolajadan oldin eski qoplamani olib tashlash kerak bo‘ladi:',
  quizLooks: 'Uslubingizdagi g‘oyalar',
  quizBook: 'Shu xizmatga yozilish',
  quizRestart: 'Qaytadan',
  quizAttach: 'Rasmni bosing — u yozuvga biriktiriladi va usta uni oldindan ko‘radi.',

  swipeOpen: 'Surib tanlash',
  swipeTitle: 'Yoqdimi yoki yo‘qmi?',
  swipeHint: 'O‘ngga — yoqdi, chapga — o‘tkazib yuborish',
  swipeLike: 'Yoqdi',
  swipeNope: 'O‘tkazish',
  swipeUndo: 'Qaytarish',
  swipeDone: (n) => `Sizga yoqdi: ${n}`,
  swipeDoneEmpty: 'Hech narsa yoqmadimi — «G‘oyalar» bo‘limida ko‘proq ishlar bor.',
  swipeBook: 'Shu g‘oyalar bilan yozilish',
  swipeAgain: 'Yana bir bor',
  swipeAttached: 'Yoqqan rasmlar yozuvga biriktirildi — usta ularni oldindan ko‘radi.',

  giftEyebrow: 'Sovg‘a',
  giftTitle: 'Sovg‘a ',
  giftAccent: 'sertifikati',
  giftSub: 'Otkritkani yig‘ing: bezak, summa va tilak. To‘lov studiyada — sertifikat kodi profilingizda paydo bo‘ladi.',
  giftDesign: 'Bezak',
  giftDesigns: { nude: 'Nyud', marble: 'Marmar', night: 'Kechki', holiday: 'Bayram' },
  giftAmount: 'Summa',
  giftOther: 'Boshqa',
  giftTo: 'Kimga',
  giftToPlaceholder: 'Oluvchining ismi',
  giftPhone: 'Oluvchining telefoni (ixtiyoriy)',
  giftWish: 'Tilak',
  giftWishPlaceholder: 'Masalan: «Tug‘ilgan kuningiz bilan!»',
  giftCardLabel: 'Sovg‘a sertifikati',
  giftCardFrom: 'uchun',
  giftSend: 'Sertifikatni rasmiylashtirish',
  giftLoginFirst: 'Sertifikatni rasmiylashtirish uchun telefon raqami bilan kiring — u profilingizda saqlanadi.',
  giftHow: 'Minimal summa — 50 000 so‘m. Sertifikat studiyaning barcha xizmatlariga amal qiladi.',

  clubEyebrow: 'O‘zimiznikilar uchun',
  clubTitle: 'Klub ',
  clubAccent: 'NailArtistry',
  loyaltyTitle: 'Tashriflaringiz',
  loyaltyVisits: (n) => `Studiyaga tashriflar: ${n}`,
  loyaltyLeft: (n, p) => `${p}% chegirmagacha — ${n} ta tashrif`,
  loyaltyReady: (p) => `Keyingi tashrif — ${p}% chegirma bilan`,
  loyaltyGuest: 'Har bir tashrif sizni chegirmaga yaqinlashtiradi. Natijangizni ko‘rish uchun kiring.',
  loyaltyLogin: 'Telefon raqami bilan kirish',
  loyaltyOff: 'Sodiqlik dasturi tez orada ishga tushadi.',
  loyaltyInvite: (p) => `Dugonalaringizni taklif qiling — birinchi tashrifga ${p}% chegirma`,
  loyaltyCopy: 'Havolani nusxalash',
  loyaltyCopied: 'Havola nusxalandi',
  nextTitle: 'Qachon tuzatishga',
  nextSub: 'Qoplamani har 3–4 haftada yangilash yaxshi — tirnoqlar tekis va mustahkam bo‘ladi.',
  nextLast: 'Oxirgi tashrif',
  nextLastAuto: 'tashriflar tarixingiz bo‘yicha',
  nextEvery: 'Qanchalik tez-tez',
  nextWeeks: (n) => `${n} hafta`,
  nextDate: 'Keyingi tashrif',
  nextIn: (d) => (d === 0 ? 'bugun' : `${d} kundan keyin`),
  nextOverdue: 'qoplamani yangilash vaqti',
  nextCalendar: 'Kalendarga (.ics)',
  nextGoogle: 'Google Kalendar',
  nextBook: 'Shu sanaga yozilish',
  nextEventTitle: 'NailArtistry’da manikyur',
  findEyebrow: 'Manzil',
  findTitle: 'Bizni qanday ',
  findAccent: 'topish mumkin',
  findAddress: 'Manzil',
  findHours: 'Ish vaqti',
  findPhone: 'Telefon',
  findOpenNow: (until) => `${until} gacha ochiq`,
  findClosedNow: (from) => `Yopiq · ${from} da ochiladi`,
  findRouteYandex: 'Yandex Xaritada yo‘nalish',
  findRouteGoogle: 'Google Maps',
  findOpenMap: 'Xaritani ochish',
  findCopy: 'Manzilni nusxalash',
  findCopied: 'Manzil nusxalandi',
  findHeroChip: 'Qanday borish mumkin',
  ringText: (p) => `Birinchi tashrifga −${p}% ✦ birinchi tashrifga −${p}% ✦ `,
  ringTextNoDiscount: 'Onlayn yozilish 24/7 · Toshkent · Onlayn yozilish 24/7 · Toshkent · ',
  ringBook: 'Yozilish',
  floatBook: 'Onlayn yozilish',
  promoEyebrow: 'Takliflar',
  promoTitle: 'Oy ',
  promoAccent: 'aksiyalari',
  promoFirstTitle: (p) => `Birinchi tashrifga −${p}%`,
  promoFirstText: 'Yangi mijozlar uchun. Chegirma onlayn yozilishda o‘zi qo‘llanadi — promokodsiz.',
  promoLoyaltyTitle: (n, p) => `Har ${n}-tashrif −${p}%`,
  promoLoyaltyText: 'Tashriflarni biz sanaymiz — chegirma yozuvga avtomatik qo‘shiladi.',
  promoReferralTitle: (a, b) => `Dugonangizga −${a}%, sizga −${b}%`,
  promoReferralText: 'Havolangizni ulashing: dugonangizga birinchi tashrifga, sizga — keyingisiga chegirma.',
  promoGiftTitle: 'Sovg‘a sertifikati',
  promoGiftText: '50 000 so‘mdan istalgan summa, chiroyli otkritka. To‘lov studiyada.',
  promoHolidayText: (p) => `Barcha xizmatlarga ${p}% bayram chegirmasi.`,
  promoBook: 'Yozilish',
  promoMore: 'Batafsil',
  promoInvite: 'Taklif qilish',
  promoGiftCta: 'Rasmiylashtirish',
  welcomeTitle: 'Birinchi marta keldingizmi?',
  welcomeText: (p) => `Birinchi tashrifga −${p}% sovg‘a. Onlayn yozilganingizda chegirma avtomatik qo‘llanadi.`,
  welcomeBook: 'Vaqt tanlash',
  welcomeLater: 'Hozir emas',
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
  sectionNames: { slots: 'Open slots', location: 'Location', philosophy: 'Approach', portfolio: 'Portfolio', quiz: 'Match', promos: 'Offers', prices: 'Prices', masters: 'Artists', sterilization: 'Hygiene', reviews: 'Reviews', gift: 'Gift card', club: 'Club', faq: 'FAQ' },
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
  slotsEyebrow: 'Online booking',
  slotsTitle: 'Open ',
  slotsAccent: 'slots',
  slotsSub: 'Pick a service and a day — tap a time and booking opens with that slot already selected.',
  slotsToday: 'Today',
  slotsTomorrow: 'Tomorrow',
  slotsEmpty: 'No open slots that day — try another day.',
  slotsNoService: 'Services coming soon',
  slotsHint: 'Tashkent time',
  slotsNearest: 'Next available',

  quizEyebrow: '30-second match',
  quizTitle: 'Which manicure ',
  quizAccent: 'suits you',
  quizSub: 'Three questions and we’ll suggest a service and ideas in your style.',
  quizStart: 'Start',
  quizQuestion: 'Question',
  quizBack: 'Back',
  quizQuestions: [
    {
      q: 'What matters most to you?',
      options: [
        { id: 'bare', label: 'A neat look', hint: 'No polish, just well-groomed' },
        { id: 'lasting', label: 'Lasting colour', hint: 'Should last 3–4 weeks' },
        { id: 'length', label: 'Length and shape', hint: 'Longer and more even' },
        { id: 'design', label: 'Design', hint: 'French, nail art, accents' },
      ],
    },
    {
      q: 'What are your nails like now?',
      options: [
        { id: 'strong', label: 'Strong', hint: 'Grow evenly, don’t break' },
        { id: 'thin', label: 'Thin', hint: 'Peel and break' },
        { id: 'short', label: 'Short', hint: 'I’d like more length' },
        { id: 'old', label: 'Old polish', hint: 'Needs removing first' },
      ],
    },
    {
      q: 'Which style is closer to you?',
      options: [
        { id: 'nude', label: 'Soft nude', hint: 'Milky and beige shades' },
        { id: 'french', label: 'French and classic', hint: 'A fine smile line' },
        { id: 'art', label: 'Bold art', hint: 'Drawings, characters, 3D' },
        { id: 'dark', label: 'Dark and daring', hint: 'Black, gothic, chrome' },
      ],
    },
  ],
  quizResult: 'Our pick for you',
  quizWhy: 'Matched to your answers. You can discuss the details with the artist in chat.',
  quizRemoval: 'You’ll also need your old polish removed first:',
  quizLooks: 'Ideas in your style',
  quizBook: 'Book this service',
  quizRestart: 'Start over',
  quizAttach: 'Tap a photo to attach it to your booking so the artist sees it in advance.',

  swipeOpen: 'Swipe to choose',
  swipeTitle: 'Love it or skip it?',
  swipeHint: 'Right — love it, left — skip',
  swipeLike: 'Love it',
  swipeNope: 'Skip',
  swipeUndo: 'Undo',
  swipeDone: (n) => `You liked: ${n}`,
  swipeDoneEmpty: 'Nothing caught your eye — see the Ideas section for more work.',
  swipeBook: 'Book with these ideas',
  swipeAgain: 'Again',
  swipeAttached: 'Your favourites are attached to the booking so the artist sees them in advance.',

  giftEyebrow: 'A gift',
  giftTitle: 'Gift ',
  giftAccent: 'certificate',
  giftSub: 'Design the card: style, amount and a message. Pay at the studio — the code will appear in your profile.',
  giftDesign: 'Style',
  giftDesigns: { nude: 'Nude', marble: 'Marble', night: 'Evening', holiday: 'Holiday' },
  giftAmount: 'Amount',
  giftOther: 'Other',
  giftTo: 'To',
  giftToPlaceholder: 'Recipient’s name',
  giftPhone: 'Recipient’s phone (optional)',
  giftWish: 'Message',
  giftWishPlaceholder: 'E.g. “Happy birthday! Treat yourself”',
  giftCardLabel: 'Gift certificate',
  giftCardFrom: 'for',
  giftSend: 'Request certificate',
  giftLoginFirst: 'Sign in with your phone number to request a certificate — it will be saved in your profile.',
  giftHow: 'Minimum amount — 50,000 UZS. Valid for any service at the studio.',

  clubEyebrow: 'For regulars',
  clubTitle: 'NailArtistry ',
  clubAccent: 'club',
  loyaltyTitle: 'Your visits',
  loyaltyVisits: (n) => `Visits to the studio: ${n}`,
  loyaltyLeft: (n, p) => `${n} more ${n === 1 ? 'visit' : 'visits'} to ${p}% off`,
  loyaltyReady: (p) => `Your next visit is ${p}% off`,
  loyaltyGuest: 'Every visit brings you closer to a discount. Sign in to see your progress and rewards.',
  loyaltyLogin: 'Sign in with phone',
  loyaltyOff: 'The loyalty programme is coming soon.',
  loyaltyInvite: (p) => `Invite friends — they get ${p}% off their first visit`,
  loyaltyCopy: 'Copy link',
  loyaltyCopied: 'Link copied',
  nextTitle: 'When to come back',
  nextSub: 'Refresh your manicure every 3–4 weeks to keep nails even and strong.',
  nextLast: 'Last visit',
  nextLastAuto: 'from your visit history',
  nextEvery: 'How often',
  nextWeeks: (n) => `${n} wk`,
  nextDate: 'Next visit',
  nextIn: (d) => (d === 0 ? 'today' : `in ${d} ${d === 1 ? 'day' : 'days'}`),
  nextOverdue: 'time for a refresh',
  nextCalendar: 'Add to calendar (.ics)',
  nextGoogle: 'Google Calendar',
  nextBook: 'Book for this date',
  nextEventTitle: 'Manicure at NailArtistry',
  findEyebrow: 'Location',
  findTitle: 'How to ',
  findAccent: 'find us',
  findAddress: 'Address',
  findHours: 'Opening hours',
  findPhone: 'Phone',
  findOpenNow: (until) => `Open until ${until}`,
  findClosedNow: (from) => `Closed · opens at ${from}`,
  findRouteYandex: 'Route in Yandex Maps',
  findRouteGoogle: 'Google Maps',
  findOpenMap: 'Open map',
  findCopy: 'Copy address',
  findCopied: 'Address copied',
  findHeroChip: 'Directions',
  ringText: (p) => `${p}% off your first visit ✦ ${p}% off your first visit ✦ `,
  ringTextNoDiscount: 'Online booking 24/7 · Tashkent · Online booking 24/7 · Tashkent · ',
  ringBook: 'Book',
  floatBook: 'Book online',
  promoEyebrow: 'Offers',
  promoTitle: 'This month’s ',
  promoAccent: 'offers',
  promoFirstTitle: (p) => `${p}% off your first visit`,
  promoFirstText: 'For new clients. Applied automatically when you book online — no codes needed.',
  promoLoyaltyTitle: (n, p) => `Every ${n}th visit ${p}% off`,
  promoLoyaltyText: 'We count your visits — the discount is applied to your booking automatically.',
  promoReferralTitle: (a, b) => `${a}% off for a friend, ${b}% for you`,
  promoReferralText: 'Share your link: your friend gets a first-visit discount, you get one on your next visit after hers.',
  promoGiftTitle: 'Gift certificate',
  promoGiftText: 'Any amount from 50,000 UZS with a beautiful card. Pay at the studio.',
  promoHolidayText: (p) => `Holiday discount: ${p}% off all services.`,
  promoBook: 'Book',
  promoMore: 'Learn more',
  promoInvite: 'Invite',
  promoGiftCta: 'Get one',
  welcomeTitle: 'First time here?',
  welcomeText: (p) => `Enjoy ${p}% off your first visit. It’s applied automatically when you book online.`,
  welcomeBook: 'Pick a time',
  welcomeLater: 'Not now',
};

const copy: Record<Language, HomeCopy> = { ru, uz, en };

export function getHomeCopy(lang: Language): HomeCopy {
  return copy[lang] || ru;
}
