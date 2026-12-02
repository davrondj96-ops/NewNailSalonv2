import React, { createContext, useContext, useState, useEffect } from 'react';
import { safeGet, safeSet } from './safeStorage';

export type Language = 'ru' | 'uz' | 'en';

export interface Translations {
  // Navigation
  navHome: string;
  navArticles: string;
  navInspo: string;
  navBook: string;
  navChat: string;
  navChatSalon: string;
  installApp: string;
  installAppIos: string;
  navProfile: string;
  navAppointments: string;
  navReviews: string;
  navContacts: string;
  
  // Articles & Care
  articlesTitle: string;
  articlesSub: string;
  allArticles: string;
  readArticle: string;
  readingTime: string;
  authorLabel: string;
  recommendedService: string;
  dosTitle: string;
  dontsTitle: string;
  
  // Hero & Brand
  brandName: string;
  studioTagline: string;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  quickBookBtn: string;
  exploreInspoBtn: string;
  
  // Sections
  popularServicesTitle: string;
  popularServicesSub: string;
  ourMastersTitle: string;
  ourMastersSub: string;
  inspoFeedTitle: string;
  inspoFeedSub: string;
  reviewsTitle: string;
  reviewsSub: string;
  contactsTitle: string;
  
  // Service
  allCategories: string;
  durationMin: string;
  currency: string;
  fromPrice: string;
  viewDetails: string;
  bookService: string;
  serviceMasters: string;
  serviceExamples: string;
  
  // Booking Flow
  bookingTitle: string;
  stepService: string;
  stepMaster: string;
  stepDate: string;
  stepTime: string;
  stepClientInfo: string;
  stepConfirm: string;
  anyMaster: string;
  anyMasterDesc: string;
  selectDate: string;
  availableSlots: string;
  noSlotsAvailable: string;
  noSlotsHint: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  commentLabel: string;
  commentPlaceholder: string;
  attachedInspoCount: string;
  selectedStylist: string;
  selectedDateTime: string;
  totalAmount: string;
  confirmBookingBtn: string;
  bookingSuccessTitle: string;
  bookingSuccessSub: string;
  bookingStatusNew: string;
  viewMyBookings: string;
  backToHome: string;
  slotConflictError: string;
  
  // My Appointments
  appointmentsTitle: string;
  tabUpcoming: string;
  tabCompleted: string;
  tabCancelled: string;
  noAppointments: string;
  rescheduleBtn: string;
  cancelBtn: string;
  leaveReviewBtn: string;
  cancelConfirmationTitle: string;
  cancelReasonLabel: string;
  cancelReasonPlaceholder: string;
  confirmCancelBtn: string;
  keepAppointmentBtn: string;
  rescheduleTitle: string;
  selectNewDateSlot: string;
  confirmRescheduleBtn: string;
  
  // Statuses
  statusNew: string;
  statusConfirmed: string;
  statusCompleted: string;
  statusCancelled: string;
  
  // Inspiration
  inspoTitle: string;
  inspoSub: string;
  searchInspoPlaceholder: string;
  allTags: string;
  addToBooking: string;
  addedToBooking: string;
  attachToBooking: string;
  attachedToBooking: string;
  bookNow: string;
  addToFavorites: string;
  shareIdeaBtn: string;
  publishYourIdeaTitle: string;
  ideaTitleLabel: string;
  ideaDescLabel: string;
  ideaImageUpload: string;
  ideaTagsLabel: string;
  publishBtn: string;
  commentsCount: string;
  likesCount: string;
  leaveComment: string;
  sendComment: string;
  
  // Chat
  chatTitle: string;
  chatSubtitle: string;
  typeMessagePlaceholder: string;
  voiceRecord: string;
  voiceSend: string;
  voiceCancel: string;
  voicePlay: string;
  voicePause: string;
  voiceTooShort: string;
  voiceMicDenied: string;
  voiceUnsupported: string;
  voiceSendFailed: string;
  avatarEditHint: string;
  avatarZoomIn: string;
  avatarZoomOut: string;
  avatarRotate: string;
  avatarReset: string;
  sendBtn: string;
  attachPhoto: string;
  adminStatusOnline: string;
  quickQuestions: string[];
  
  // Profile & Auth
  profileTitle: string;
  signIn: string;
  signUp: string;
  signOut: string;
  emailLabel: string;
  passwordLabel: string;
  forgotPassword: string;
  editProfile: string;
  saveChanges: string;
  savedSuccessfully: string;
  birthDateLabel: string;
  telegramLabel: string;
  totalVisits: string;
  favoriteMasters: string;
  myClientCard: string;
  
  // Common
  loading: string;
  errorOccurred: string;
  retry: string;
  close: string;
  back: string;
  next: string;

  // News & Carousel
  newsTitle: string;
  journalTitle: string;
  noArticlesAvailable: string;
  readAction: string;
  closeAction: string;
  prevPhoto: string;
  nextPhoto: string;
  photoOf: (n: number, m: number) => string;

  // Booking confirmation & pricing breakdown
  promoCodePlaceholder: string;
  applyPromoBtn: string;
  removePromoBtn: string;
  promoAppliedBadge: string;
  loyaltyDiscountBetter: string;
  newBookingBadge: string;
  stepOf: (step: number, total: number) => string;
  selectServiceError: string;
  selectTimeError: string;
  signInWithPhonePrompt: string;
  bookingFailedError: string;
  cancellationReasonLabel: string;
  priceCostLabel: string;
  basePriceLabel: string;
  loyaltyDiscountLabel: (every: number, percent: number) => string;
  holidayDiscountLabel: (percent: number) => string;
  finalPriceLabel: string;
  designIdeasLabel: string;
  noReferences: string;
  dateTimeLabel: string;
  serviceReceiptLabel: string;
  masterReceiptLabel: string;
  selectDateTimeError: string;
  mustSignInError: string;
  allMastersBusyError: string;
  serverConnectionError: string;
  stylistLabel: string;
  onlineBookingLabel: string;

  // Localized error messages
  cancelTooLateError: (hours: number) => string;
  rescheduleTooLateError: (hours: number) => string;
  promoNotFound: string;
  promoExpired: string;
  promoInactive: string;
  promoLimitReached: string;
  promoAlreadyUsed: string;
  promoMinAmount: string;
  promoGenericError: string;
  genericError: string;

  slotAlreadyBooked: string;
  slotInBreak: string;
  masterTimeOff: string;
  masterNotWorking: string;
  outsideWorkingHours: string;
  masterDoesNotProvideService: string;
  dateInPast: string;
  invalidService: string;
  invalidAppointment: string;
  appointmentNotActive: string;
  notClient: string;
  invalidRating: string;
  reviewTooShort: string;
  reviewTooLong: string;
  tooManyReviews: string;
  reviewAlreadyExists: string;
  appointmentNotCompleted: string;
  pgrst203: string;
  payloadTooLarge: string;
  unsupportedFileFormat: string;
  networkError: string;
  invalidPhoneOrPassword: string;
  photoUploadError: string;
  selectedBadge: string;
  chooseMasterPrompt: string;
  chooseDatePrompt: string;
  chooseTimePrompt: string;
  noSlotsForDate: string;
  authorizedBadge: string;
  bookingCommentPrompt: string;
  bookingCommentPlaceholder: string;
  attachedReferencesLabel: string;
  reviewsCountLabel: (count: number) => string;
  yearsExperienceLabel: (years: number) => string;
  loadingSlotsText: string;
  signInRequiredNote: string;
  clientDataForBooking: string;
  clientLabel: string;
  phoneLabel: string;

  // Item C: Specific error messages
  timeSlotTakenError: string;
  masterUnavailableError: string;
  profileNotFoundReLogin: string;
  promoWrongService: string;
  waitlistDateInvalid: string;
  waitlistTimeInvalid: string;
  waitlistLimitReached: string;
  photoUploadFailed: string;
  birthDateLocked: string;
  cancelTitle: string;
  birthDateInvalid: string;

  // Item D: Cancellation window
  cannotModifyOnlineNotice: (hours: number) => string;
  callAdminBtn: string;
  writeChatBtn: string;

  // Item E: Loyalty
  loyaltyTitle: string;
  loyaltyEveryPercent: (every: number, percent: number) => string;
  loyaltyNextDiscount: string;
  loyaltyVisitsRemaining: (count: number) => string;
  loyaltyProgressText: (current: number, total: number) => string;
  loyaltyVisitsProgress: string;
  loyaltyVisitsLeft: (count: number) => string;

  // Item F: Waitlist
  waitlistCardTitle: string;
  waitlistCardSub: string;
  waitlistTimeWindow: string;
  waitlistTimeAny: string;
  waitlistTimeMorning: string;
  waitlistTimeDay: string;
  waitlistTimeEvening: string;
  waitlistCommentPlaceholder: string;
  waitlistJoinBtn: string;
  waitlistJoinedSuccess: string;
  waitlistProfileTitle: string;
  waitlistProfileSub: string;
  waitlistServiceFallback: string;
  cardHolderLabel: string;
  studioGuestLabel: string;
  profileSubtitle: string;
  vipCardServiceLabel: string;
  waitlistEmpty: string;
  waitlistNotifiedBadge: string;
  waitlistBookNowBtn: string;
  waitlistDeleteBtn: string;
  signInToJoinWaitlist: string;

  // Item G: Avatar
  avatarChangePhoto: string;
  avatarChooseFile: string;
  avatarTakePhoto: string;
  avatarDeletePhoto: string;
  avatarPreviewTitle: string;
  avatarSaveBtn: string;
  avatarCancelBtn: string;

  // Item H: Floating contact button
  contactFloatingBtn: string;
  contactCallBtn: string;
  contactChatBtn: string;
  contactTelegramBtn: string;
  contactWhatsAppBtn: string;

  // Item J: Birth date
  birthDateReadOnlyHint: string;
  birthDateOnceNotice: string;
  birthDateConfirmPrompt: string;
  confirmYes: string;
  confirmCancel: string;

  // Addons step & booking
  stepAddons: string;
  addonsSubtitle: string;
  noAddonsBtn: string;
  chooseMasterWithAddonsBtn: string;
  totalBeforeDiscounts: (price: string, duration: string) => string;
  freeLabel: string;
  addonsReceiptLabel: string;
  addonNotAvailable: string;
  addonInvalid: string;
  perUnitSuffix: (unit: string) => string;
  mainServiceLabel: string;
  minutesShort: string;

  // New Loyalty & Extra Features
  myPreferencesTitle: string;
  shapeLabel: string;
  lengthLabel: string;
  colorsLabel: string;
  allergiesLabel: string;
  notesLabel: string;
  savePreferencesBtn: string;
  preferencesSavedToast: string;
  shapeSquare: string;
  shapeSquoval: string;
  shapeOval: string;
  shapeAlmond: string;
  shapeBallerina: string;
  shapeStiletto: string;
  shapeRound: string;
  lengthShort: string;
  lengthMedium: string;
  lengthLong: string;

  favoriteMasterBadge: string;
  visitedMasterBadge: string;
  bookAgainBtn: string;

  referralCardTitle: string;
  referralCardText: (newPercent: number, inviterPercent: number) => string;
  copyCodeBtn: string;
  codeCopiedToast: string;
  shareCodeBtn: string;
  shareMessageText: (salon: string, code: string, percent: number) => string;
  invitedCountLabel: (count: number) => string;
  rewardsAvailableLabel: (percent: number) => string;
  welcomeAvailableLabel: (name: string, percent: number) => string;
  haveReferralCodeLink: string;
  applyReferralCodeBtn: string;
  referralCodePlaceholder: string;
  referralCodeAppliedToast: (percent: number) => string;
  referralAppliedToast: (percent: number) => string;
  referralDiscountLabel: (percent: number) => string;
  firstVisitDiscountLabel: string;

  giftCertificatesTitle: string;
  buyGiftCertificateBtn: string;
  checkGiftBalanceBtn: string;
  giftPendingStatus: string;
  giftActiveStatus: string;
  giftUsedStatus: string;
  giftExpiredStatus: string;
  giftCodeLabel: string;
  giftRecipientLabel: string;
  giftPhoneLabel: string;
  giftMessageLabel: string;
  giftAmountLabel: string;
  customAmountLabel: string;
  requestGiftSuccessNotice: string;
  cancelGiftRequestBtn: string;
  checkGiftModalTitle: string;
  giftBalanceResultText: (balance: string, validUntil: string) => string;
  applyGiftCodeBtn: string;
  removeGiftCodeBtn: string;
  giftDiscountLabel: string;
  toPayAtSalon: string;
  haveGiftCodeLink: string;

  packagesTitle: string;
  myPackagesTitle: string;
  packageVisitsDays: (visits: number, days: number, benefit?: string) => string;
  requestPackageBtn: string;
  requestPackageSuccessNotice: string;
  cancelPackageRequestBtn: string;
  payInSalonNote: string;
  usePackageToggle: (packageName: string, remaining: number) => string;
  packageCoveredLabel: string;
  packageRemainingVisits: (left: number, total: number) => string;

  depositRequiredAlert: (amount: string, reasonText: string, holdHours: number) => string;
  depositPendingTitle: (amount: string, time: string, date: string) => string;
  depositPendingSubtitle: string;
  depositAmountTitle: (amount: string) => string;
  depositPendingReceiptNotice: (amount: string) => string;
  depositStatusPendingBadge: string;
  depositStatusPaidBadge: string;
  depositDueBy: (time: string, date: string) => string;
  depositReasonStrikes: string;
  depositReasonLong: string;
  depositReasonHoliday: string;
  depositReasonService: string;
  contactAdminBtn: string;
  noShowBadge: string;
  depositCancelledReason: string;
  packagePaidBadge: string;
  giftPaidBadge: (amount: string) => string;

  visitPhotosBtn: string;
  visitPhotosModalTitle: string;
  beforePhotosLabel: string;
  afterPhotosLabel: string;
  noPhotosLabel: string;
  attachPhotosBtn: string;
  photosMaxLimitNote: string;

  packageNotAvailable: string;
  packageNotFound: string;
  packageTooManyRequests: string;
  giftTooManyRequests: string;
  giftNotFound: string;
  giftExpired: string;
  giftEmpty: string;
  giftAmountInvalid: string;
  referralNotFound: string;
  referralOwnCode: string;
  referralAlreadySet: string;
  referralNotNew: string;
  referralDisabled: string;
  reviewPhotosLimit: string;
  reviewPhotoInvalid: string;
  notPending: string;
}

const translations: Record<Language, Translations> = {
  ru: {
    navHome: 'Главная',
    navArticles: 'Гид по уходу',
    navInspo: 'Идеи',
    navBook: 'Запись',
    navChat: 'Чат',
    navChatSalon: 'Чат с салоном',
    installApp: 'Установить как приложение',
    installAppIos: 'Чтобы установить приложение: «Поделиться» → «На экран „Домой“»',
    navProfile: 'Профиль',
    navAppointments: 'Мои записи',
    navReviews: 'Отзывы',
    navContacts: 'Контакты',
    
    articlesTitle: 'Гид по уходу & Экспертный журнал',
    articlesSub: 'Профессиональные советы топ-стилистов NailArtistry по здоровью натуральных ногтей, долговечности покрытия и молодости кожи рук.',
    allArticles: 'Все статьи',
    readArticle: 'Читать статью',
    readingTime: 'мин чтения',
    authorLabel: 'Автор статьи',
    recommendedService: 'Рекомендуемая салонная процедура',
    dosTitle: 'Что делать (Рекомендации)',
    dontsTitle: 'Чего избегать (Предостережения)',
    
    brandName: 'NailArtistry Studio',
    studioTagline: 'Haute Horlogerie & Fashion Nail Art',
    heroKicker: 'Luxury Beauty Lounge',
    heroTitle: 'Безупречный стиль и архитектура ногтей',
    heroSubtitle: 'Темная эстетика высокой моды, японские техники укрепления и индивидуальный авторский дизайн от топ-стилистов.',
    quickBookBtn: 'Записаться онлайн',
    exploreInspoBtn: 'Галерея идей',
    
    popularServicesTitle: 'Услуги студии',
    popularServicesSub: 'Каждый визит — это ритуал заботы, премиальных материалов и безупречной геометрии.',
    ourMastersTitle: 'Топ-стилисты',
    ourMastersSub: 'Сертифицированные мастера международного уровня с авторским почерком.',
    inspoFeedTitle: 'Inspiration Lookbook',
    inspoFeedSub: 'Выберите референс для мастера или вдохновитесь коллекцией сезона.',
    reviewsTitle: 'Отзывы клиентов',
    reviewsSub: 'Впечатления гостей нашей студии после визита.',
    contactsTitle: 'Студия и локация',
    
    allCategories: 'Все категории',
    durationMin: 'мин',
    currency: 'сум',
    fromPrice: 'от',
    viewDetails: 'Подробнее',
    bookService: 'Выбрать услугу',
    serviceMasters: 'Мастера этой услуги',
    serviceExamples: 'Примеры выполнения',
    
    bookingTitle: 'Онлайн-запись',
    stepService: 'Услуга',
    stepMaster: 'Мастер',
    stepDate: 'Дата',
    stepTime: 'Время',
    stepClientInfo: 'Контакты',
    stepConfirm: 'Детали',
    anyMaster: 'Любой свободный мастер',
    anyMasterDesc: 'Подберем лучшего свободного топ-стилиста на выбранное время',
    selectDate: 'Выберите дату визита',
    availableSlots: 'Свободные слоты',
    noSlotsAvailable: 'На эту дату нет свободных окон',
    noSlotsHint: 'Пожалуйста, выберите другую дату или другого мастера',
    firstName: 'Имя',
    lastName: 'Фамилия',
    phoneNumber: 'Номер телефона',
    commentLabel: 'Пожелания к записи / Дизайн',
    commentPlaceholder: 'Например: покрытие со снятием, сложный дизайн, форма миндаль...',
    attachedInspoCount: 'Выбрано референсов',
    selectedStylist: 'Стилист',
    selectedDateTime: 'Дата и время',
    totalAmount: 'Стоимость услуги',
    confirmBookingBtn: 'Подтвердить запись',
    bookingSuccessTitle: 'Запись успешно создана!',
    bookingSuccessSub: 'Мы ждем вас в студии NailArtistry. Администратор проверит детали.',
    bookingStatusNew: 'Статус: Новая (ожидает визита)',
    viewMyBookings: 'Перейти в мои записи',
    backToHome: 'На главную',
    slotConflictError: 'К сожалению, это время только что заняли. Выберите другое свободное время.',
    
    appointmentsTitle: 'Мои записи',
    tabUpcoming: 'Предстоящие',
    tabCompleted: 'Завершённые',
    tabCancelled: 'Отменённые',
    noAppointments: 'В этой категории пока нет записей',
    rescheduleBtn: 'Перенести',
    cancelBtn: 'Отменить',
    leaveReviewBtn: 'Оставить отзыв',
    cancelConfirmationTitle: 'Отмена визита',
    cancelReasonLabel: 'Причина отмены',
    cancelReasonPlaceholder: 'Укажите, пожалуйста, причину (например, изменились планы)...',
    confirmCancelBtn: 'Подтвердить отмену',
    keepAppointmentBtn: 'Оставить запись',
    rescheduleTitle: 'Перенос записи',
    selectNewDateSlot: 'Выберите новую дату и время',
    confirmRescheduleBtn: 'Запросить перенос',
    
    statusNew: 'Новая',
    statusConfirmed: 'Подтверждена',
    statusCompleted: 'Завершена',
    statusCancelled: 'Отменена',
    
    inspoTitle: 'Inspiration Lab',
    inspoSub: 'Тренды, фактуры, глубокий бархат и жидкий хром. Прикрепите референс прямо к своей записи.',
    searchInspoPlaceholder: 'Поиск: хром, френч, градиент, 3D...',
    allTags: 'Все теги',
    addToBooking: 'В референсы к записи',
    addedToBooking: 'Добавлено в референсы',
    attachToBooking: 'Прикрепить к записи',
    attachedToBooking: 'Добавлено',
    bookNow: 'Записаться',
    addToFavorites: 'В избранное',
    shareIdeaBtn: 'Опубликовать свою идею',
    publishYourIdeaTitle: 'Публикация идеи маникюра',
    ideaTitleLabel: 'Название дизайна',
    ideaDescLabel: 'Описание / использованные техники',
    ideaImageUpload: 'Ссылка на фото или загрузка',
    ideaTagsLabel: 'Теги (через запятую)',
    publishBtn: 'Опубликовать',
    commentsCount: 'комментариев',
    likesCount: 'сохранений',
    leaveComment: 'Написать комментарий...',
    sendComment: 'Отправить',
    
    chatTitle: 'Консьерж-сервис',
    chatSubtitle: 'Прямая связь с администратором NailArtistry Studio',
    typeMessagePlaceholder: 'Напишите сообщение или вопрос...',
    voiceRecord: 'Записать голосовое',
    voiceSend: 'Отправить голосовое',
    voiceCancel: 'Удалить запись',
    voicePlay: 'Прослушать',
    voicePause: 'Пауза',
    voiceTooShort: 'Слишком короткая запись',
    voiceMicDenied: 'Нет доступа к микрофону. Разрешите его в настройках браузера.',
    voiceUnsupported: 'Браузер не поддерживает запись голоса',
    voiceSendFailed: 'Не удалось отправить голосовое сообщение',
    avatarEditHint: 'Перетащите фото, приблизьте колесом мыши или ползунком',
    avatarZoomIn: 'Приблизить',
    avatarZoomOut: 'Отдалить',
    avatarRotate: 'Повернуть',
    avatarReset: 'Сбросить',
    sendBtn: 'Отправить',
    attachPhoto: 'Прикрепить фото',
    adminStatusOnline: 'Администратор онлайн',
    quickQuestions: [
      'Какое снятие входит в стоимость?',
      'Сколько времени занимает сложный 3D дизайн?',
      'Есть ли свободные окошки на сегодня?',
      'Как добраться до вашей студии?'
    ],
    
    profileTitle: 'Личный профиль',
    signIn: 'Войти в аккаунт',
    signUp: 'Зарегистрироваться',
    signOut: 'Выйти',
    emailLabel: 'Email адрес',
    passwordLabel: 'Пароль',
    forgotPassword: 'Забыли пароль?',
    editProfile: 'Редактировать данные',
    saveChanges: 'Сохранить профиль',
    savedSuccessfully: 'Данные успешно обновлены',
    birthDateLabel: 'Дата рождения',
    telegramLabel: 'Telegram username',
    totalVisits: 'Визитов в студию',
    favoriteMasters: 'Любимые мастера',
    myClientCard: 'Карта постоянного клиента',
    
    loading: 'Загрузка...',
    errorOccurred: 'Произошла ошибка при загрузке',
    retry: 'Повторить',
    close: 'Закрыть',
    back: 'Назад',
    next: 'Далее',

    newsTitle: 'Новости студии',
    journalTitle: 'Журнал NailArtistry',
    noArticlesAvailable: 'Скоро здесь появятся статьи',
    readAction: 'Читать',
    closeAction: 'Закрыть',
    prevPhoto: 'Предыдущее фото',
    nextPhoto: 'Следующее фото',
    photoOf: (n: number, m: number) => `Фото ${n} из ${m}`,

    promoCodePlaceholder: 'Промокод (если есть)',
    applyPromoBtn: 'Применить',
    removePromoBtn: 'Удалить',
    promoAppliedBadge: 'Промокод применён',
    loyaltyDiscountBetter: 'Скидка за визиты больше — применена она',
    newBookingBadge: 'Новая запись',
    stepOf: (step: number, total: number) => `Шаг ${step} из ${total}`,
    selectServiceError: 'Пожалуйста, выберите процедуру',
    selectTimeError: 'Пожалуйста, выберите свободное время',
    signInWithPhonePrompt: 'Пожалуйста, выполните вход по номеру телефона',
    bookingFailedError: 'Не удалось завершить запись',
    cancellationReasonLabel: 'Причина отмены:',
    priceCostLabel: 'Стоимость',
    basePriceLabel: 'Стоимость',
    loyaltyDiscountLabel: (every: number, percent: number) => `Каждый ${every}-й визит −${percent}%`,
    holidayDiscountLabel: (percent: number) => `Праздничная скидка −${percent}%`,
    finalPriceLabel: 'Итого',
    designIdeasLabel: 'Идеи дизайна',
    noReferences: 'Без референсов',
    dateTimeLabel: 'Дата и время',
    serviceReceiptLabel: 'Услуга',
    masterReceiptLabel: 'Мастер',
    selectDateTimeError: 'Пожалуйста, выберите дату и время записи',
    mustSignInError: 'Необходимо войти в аккаунт',
    allMastersBusyError: 'На это время все мастера заняты',
    serverConnectionError: 'Сайт не подключён к серверу',
    stylistLabel: 'Стилист',
    onlineBookingLabel: 'Онлайн-запись',

    // Localized errors
    cancelTooLateError: (h: number) => `Отменить онлайн можно не позже чем за ${h} ч до визита. Напишите или позвоните администратору.`,
    rescheduleTooLateError: (h: number) => `Перенести онлайн можно не позже чем за ${h} ч до визита. Напишите или позвоните администратору.`,
    promoNotFound: 'Промокод не найден',
    promoExpired: 'Срок действия промокода истёк',
    promoInactive: 'Промокод не активен',
    promoLimitReached: 'Лимит использований промокода исчерпан',
    promoAlreadyUsed: 'Вы уже использовали этот промокод',
    promoMinAmount: 'Минимальная сумма заказа для промокода не достигнута',
    promoGenericError: 'Не удалось применить промокод',
    genericError: 'Что-то пошло не так, попробуйте ещё раз',

    slotAlreadyBooked: 'Это время уже занято',
    slotInBreak: 'Время попадает на перерыв мастера',
    masterTimeOff: 'У мастера выходной',
    masterNotWorking: 'Мастер не работает в этот день',
    outsideWorkingHours: 'Время вне рабочих часов мастера',
    masterDoesNotProvideService: 'Мастер не выполняет эту услугу',
    dateInPast: 'Нельзя записаться на прошедшее время',
    invalidService: 'Услуга недоступна',
    invalidAppointment: 'Запись не найдена',
    appointmentNotActive: 'Эту запись уже нельзя изменить',
    notClient: 'Войдите в аккаунт',
    invalidRating: 'Оценка должна быть от 1 до 5',
    reviewTooShort: 'Отзыв слишком короткий',
    reviewTooLong: 'Отзыв слишком длинный (до 1000 символов)',
    tooManyReviews: 'Не больше 3 отзывов в сутки',
    reviewAlreadyExists: 'Отзыв по этой записи уже оставлен',
    appointmentNotCompleted: 'Оставить отзыв можно только после завершения визита',
    pgrst203: 'Ошибка сервера регистрации, сообщите администратору',
    payloadTooLarge: 'Размер файла превышает допустимый лимит (максимум 10MB)',
    unsupportedFileFormat: 'Поддерживаются только изображения в форматах JPEG, PNG, WebP',
    networkError: 'Ошибка соединения с сервером. Проверьте подключение к интернету',
    invalidPhoneOrPassword: 'Неверный номер телефона или пароль',
    photoUploadError: 'Ошибка загрузки фото',
    selectedBadge: 'Выбрано',
    chooseMasterPrompt: 'Выберите мастера:',
    chooseDatePrompt: 'Выберите дату:',
    chooseTimePrompt: 'Выберите время:',
    noSlotsForDate: 'На выбранную дату нет свободных слотов',
    authorizedBadge: 'Авторизован',
    bookingCommentPrompt: 'Комментарий к записи (по желанию):',
    bookingCommentPlaceholder: 'Пожелания к форме, длине, цвету или особые примечания...',
    attachedReferencesLabel: 'Прикреплённые референсы',
    reviewsCountLabel: (count: number) => `${count} отзывов`,
    yearsExperienceLabel: (years: number) => `${years} лет опыта`,
    loadingSlotsText: 'Загрузка слотов...',
    signInRequiredNote: 'Для завершения онлайн-записи необходимо войти по номеру телефона',
    clientDataForBooking: 'Данные клиента для записи:',
    clientLabel: 'Клиент',
    phoneLabel: 'Телефон',

    // Item C: Specific error messages
    timeSlotTakenError: 'Это время уже заняли. Выберите другое.',
    masterUnavailableError: 'Мастер сейчас недоступен',
    profileNotFoundReLogin: 'Профиль не найден, войдите снова',
    promoWrongService: 'Промокод не действует на эту услугу',
    waitlistDateInvalid: 'Выберите дату в ближайшие 60 дней',
    waitlistTimeInvalid: 'Время «с» должно быть раньше времени «до»',
    waitlistLimitReached: 'Можно оставить не больше 5 заявок',
    photoUploadFailed: 'Фото не загрузилось, попробуйте ещё раз',
    birthDateLocked: 'Дату рождения можно изменить только через администратора',
    cancelTitle: 'Отмена записи',
    birthDateInvalid: 'Проверьте дату рождения',

    // Item D: Cancellation window
    cannotModifyOnlineNotice: (h: number) => `Изменить запись онлайн можно не позже чем за ${h} ч. Свяжитесь с администратором`,
    callAdminBtn: 'Позвонить',
    writeChatBtn: 'Написать в чат',

    // Item E: Loyalty
    loyaltyTitle: 'Программа лояльности',
    loyaltyEveryPercent: (every: number, percent: number) => `Каждый ${every}-й визит — скидка ${percent}%`,
    loyaltyNextDiscount: 'Следующий визит — со скидкой!',
    loyaltyVisitsRemaining: (count: number) => `До скидки осталось ${count} ${count === 1 ? 'визит' : (count >= 2 && count <= 4 ? 'визита' : 'визитов')}`,
    loyaltyProgressText: (current: number, total: number) => `${current} из ${total} визитов`,
    loyaltyVisitsProgress: 'Прогресс визитов:',
    loyaltyVisitsLeft: (n: number) => `До скидки осталось ${n} ${n === 1 ? 'визит' : (n >= 2 && n <= 4 ? 'визита' : 'визитов')}`,

    // Item F: Waitlist
    waitlistCardTitle: 'Сообщить, если время освободится',
    waitlistCardSub: 'На выбранную дату нет свободных окон. Оставьте заявку — мы оповестим вас, как только появится окно.',
    waitlistTimeWindow: 'Желаемое время',
    waitlistTimeAny: 'Любое время',
    waitlistTimeMorning: 'Утро (08:00–12:00)',
    waitlistTimeDay: 'День (12:00–17:00)',
    waitlistTimeEvening: 'Вечер (17:00–21:00)',
    waitlistCommentPlaceholder: 'Комментарий к заявке (необязательно)...',
    waitlistJoinBtn: 'В лист ожидания',
    waitlistJoinedSuccess: 'Мы сообщим, когда время освободится',
    waitlistProfileTitle: 'Лист ожидания',
    waitlistProfileSub: 'Заявки на освободившиеся слоты',
    waitlistServiceFallback: 'Услуга',
    cardHolderLabel: 'Владелец карты',
    studioGuestLabel: 'Гость Студии',
    profileSubtitle: 'Управление персональными данными, предпочтениями и привилегиями',
    vipCardServiceLabel: 'Премиальное обслуживание',
    waitlistEmpty: 'У вас нет активных заявок в листе ожидания',
    waitlistNotifiedBadge: 'Время освободилось — запишитесь!',
    waitlistBookNowBtn: 'Записаться',
    waitlistDeleteBtn: 'Удалить',
    signInToJoinWaitlist: 'Войдите, чтобы записаться в лист ожидания',

    // Item G: Avatar
    avatarChangePhoto: 'Изменить фото',
    avatarChooseFile: 'Выбрать фото',
    avatarTakePhoto: 'Сделать фото',
    avatarDeletePhoto: 'Удалить фото',
    avatarPreviewTitle: 'Предпросмотр аватара',
    avatarSaveBtn: 'Сохранить',
    avatarCancelBtn: 'Отмена',

    // Item H: Floating contact button
    contactFloatingBtn: 'Связаться',
    contactCallBtn: 'Позвонить',
    contactChatBtn: 'Чат со студией',
    contactTelegramBtn: 'Telegram',
    contactWhatsAppBtn: 'WhatsApp',

    // Item J: Birth date
    birthDateReadOnlyHint: 'Чтобы изменить дату рождения, напишите администратору',
    birthDateOnceNotice: 'Указать можно один раз',
    birthDateConfirmPrompt: 'Дату рождения нельзя будет изменить самостоятельно. Сохранить?',
    confirmYes: 'Да, сохранить',
    confirmCancel: 'Отмена',

    // Addons
    stepAddons: 'Дополнительно',
    addonsSubtitle: 'Добавить к процедуре? Можно пропустить.',
    noAddonsBtn: 'Без доп. услуг',
    chooseMasterWithAddonsBtn: 'Выбрать мастера',
    totalBeforeDiscounts: (p: string, d: string) => `Итого, без скидок: ${p} сум · ${d}`,
    freeLabel: 'Бесплатно',
    addonsReceiptLabel: 'Доп. услуги',
    addonNotAvailable: 'Одна из доп. услуг больше недоступна. Выберите доп. услуги заново.',
    addonInvalid: 'Проверьте выбранные доп. услуги',
    perUnitSuffix: (unit: string) => `за ${unit}`,
    mainServiceLabel: 'Основная услуга',
    minutesShort: 'мин',

    // Client Preferences
    myPreferencesTitle: 'Мои предпочтения',
    shapeLabel: 'Форма ногтей',
    lengthLabel: 'Длина ногтей',
    colorsLabel: 'Любимые цвета',
    allergiesLabel: 'Аллергия / ограничения',
    notesLabel: 'Пожелания мастеру',
    savePreferencesBtn: 'Сохранить предпочтения',
    preferencesSavedToast: 'Предпочтения сохранены',
    shapeSquare: 'Квадрат',
    shapeSquoval: 'Мягкий квадрат',
    shapeOval: 'Овал',
    shapeAlmond: 'Миндаль',
    shapeBallerina: 'Балерина',
    shapeStiletto: 'Стилет',
    shapeRound: 'Круглая',
    lengthShort: 'Короткая',
    lengthMedium: 'Средняя',
    lengthLong: 'Длинная',

    // Favorite & Master Sorting
    favoriteMasterBadge: 'Ваш мастер',
    visitedMasterBadge: 'Вы были у этого мастера',
    bookAgainBtn: 'Записаться снова',

    // Referral
    referralCardTitle: 'Приведи подругу',
    referralCardText: (newP, invP) => `Подруга получит −${newP}% на первый визит, а вы — −${invP}% на следующий, когда она придёт`,
    copyCodeBtn: 'Копировать',
    codeCopiedToast: 'Код скопирован в буфер обмена',
    shareCodeBtn: 'Поделиться',
    shareMessageText: (salon, code, percent) => `Записывайся в ${salon} по моему коду ${code} — скидка ${percent}% на первый визит!`,
    invitedCountLabel: (c) => `Пришли по вашему коду: ${c}`,
    rewardsAvailableLabel: (p) => `Скидка −${p}% ждёт вас на следующей записи!`,
    welcomeAvailableLabel: (name, p) => `Вас пригласила ${name} — скидка −${p}% на первый визит учтена при записи`,
    haveReferralCodeLink: 'У меня есть код подруги',
    applyReferralCodeBtn: 'Применить код',
    referralCodePlaceholder: 'Введите промокод подруги',
    referralCodeAppliedToast: (p) => `Код принят! Скидка ${p}% на первый визит`,
    referralAppliedToast: (p) => `Код принят! Скидка ${p}% на первый визит`,
    referralDiscountLabel: (p) => `Приведи подругу −${p}%`,
    firstVisitDiscountLabel: 'Скидка на первый визит',

    // Gift Certificates
    giftCertificatesTitle: 'Подарочные сертификаты',
    buyGiftCertificateBtn: 'Подарить сертификат',
    checkGiftBalanceBtn: 'Проверить баланс',
    giftPendingStatus: 'Ждёт оплату в студии',
    giftActiveStatus: 'Активен',
    giftUsedStatus: 'Использован',
    giftExpiredStatus: 'Истёк',
    giftCodeLabel: 'Код сертификата',
    giftRecipientLabel: 'Кому',
    giftPhoneLabel: 'Телефон получателя',
    giftMessageLabel: 'Пожелание',
    giftAmountLabel: 'Сумма сертификата',
    customAmountLabel: 'Другая сумма (от 50 000 сум)',
    requestGiftSuccessNotice: 'Заявка создана. Оплатите сертификат в студии — код появится в профиле.',
    cancelGiftRequestBtn: 'Отменить заявку',
    checkGiftModalTitle: 'Проверка баланса сертификата',
    giftBalanceResultText: (bal, valid) => `Доступный баланс: ${bal} сум. Действителен до ${valid}`,
    applyGiftCodeBtn: 'Применить',
    removeGiftCodeBtn: 'Убрать',
    giftDiscountLabel: 'Оплата сертификатом',
    toPayAtSalon: 'К оплате в студии',
    haveGiftCodeLink: 'У меня есть подарочный сертификат',

    // Packages
    packagesTitle: 'Абонементы',
    myPackagesTitle: 'Мои абонементы',
    packageVisitsDays: (v, d, ben) => `${v} визитов · ${d} дн.${ben ? ` · выгода ${ben}` : ''}`,
    requestPackageBtn: 'Оформить абонемент',
    requestPackageSuccessNotice: 'Оплатите абонемент в студии — он сразу станет активным.',
    cancelPackageRequestBtn: 'Отменить заявку',
    payInSalonNote: 'Оплата производится в студии у администратора',
    usePackageToggle: (name, rem) => `Списать с абонемента (${name}, осталось ${rem})`,
    packageCoveredLabel: 'Услуга по абонементу',
    packageRemainingVisits: (left, total) => `Осталось ${left} из ${total} визитов`,

    // Deposit & Appointments
    depositRequiredAlert: (amt, reason, hold) => `Нужна предоплата ${amt} ${reason}. Запись будет ждать её ${hold} ч — внесите в студии или переводом (напишите администратору), иначе запись отменится.`,
    depositPendingTitle: (amt, time, date) => `Нужна предоплата ${amt} ${time || date ? `до ${time}${time && date ? ', ' : ''}${date}` : ''} (время по Ташкенту)`,
    depositPendingSubtitle: 'Без внесения предоплаты запись отменится автоматически. Внесите в студии или переводом.',
    depositAmountTitle: (amt) => `Предоплата ${amt}`,
    depositPendingReceiptNotice: (amt) => amt ? `Запись ждёт предоплату ${amt}. Внесите её в студии или переводом. Без неё запись отменится автоматически.` : 'Запись ждёт предоплату. Внесите её в студии или переводом. Без неё запись отменится автоматически.',
    depositStatusPendingBadge: 'Ожидает предоплату',
    depositStatusPaidBadge: 'Предоплата получена',
    depositDueBy: (time, date) => `Нужна предоплата до ${time}, ${date} (время по Ташкенту)`,
    depositReasonStrikes: 'из-за отмен и пропусков',
    depositReasonLong: 'долгая запись',
    depositReasonHoliday: 'праздничный пиковый день',
    depositReasonService: 'для этой услуги',
    contactAdminBtn: 'Написать администратору',
    noShowBadge: 'Визит пропущен',
    depositCancelledReason: 'Не внесена предоплата',
    packagePaidBadge: 'Услуга оплачена абонементом',
    giftPaidBadge: (amt) => `Сертификатом: ${amt}`,

    // Visit Photos & Reviews
    visitPhotosBtn: 'Фото до / после',
    visitPhotosModalTitle: 'Фотографии визита',
    beforePhotosLabel: 'До процедуры',
    afterPhotosLabel: 'После процедуры',
    noPhotosLabel: 'Фотографии пока не добавлены',
    attachPhotosBtn: 'Прикрепить фото (до 3-х)',
    photosMaxLimitNote: 'Максимум 3 фотографии в формате JPG/PNG',

    // New Server Errors
    packageNotAvailable: 'Абонемент нельзя использовать для этой записи',
    packageNotFound: 'Абонемент больше не продаётся',
    packageTooManyRequests: 'У вас уже есть неоплаченные заявки. Оплатите или отмените их',
    giftTooManyRequests: 'У вас уже есть неоплаченные заявки. Оплатите или отмените их',
    giftNotFound: 'Сертификат с таким кодом не найден',
    giftExpired: 'Срок действия сертификата истёк',
    giftEmpty: 'На сертификате не осталось денег',
    giftAmountInvalid: 'Сумма — от 50 000 сум',
    referralNotFound: 'Код не найден. Проверьте его у подруги',
    referralOwnCode: 'Свой код ввести нельзя',
    referralAlreadySet: 'Код подруги уже указан',
    referralNotNew: 'Код действует только до первого визита',
    referralDisabled: 'Программа «Приведи подругу» сейчас не действует',
    reviewPhotosLimit: 'Можно прикрепить до 3 фото',
    reviewPhotoInvalid: 'Фото не загрузилось, попробуйте ещё раз',
    notPending: 'Заявка уже обработана',
  },
  uz: {
    navHome: 'Bosh sahifa',
    navArticles: 'Parvarish bo\'limi',
    navInspo: 'G\'oyalar',
    navBook: 'Yozilish',
    navChat: 'Chat',
    navChatSalon: 'Salon bilan chat',
    installApp: 'Ilova sifatida o‘rnatish',
    installAppIos: 'Ilovani o‘rnatish: «Ulashish» → «Bosh ekranga»',
    navProfile: 'Profil',
    navAppointments: 'Buyurtmalarim',
    navReviews: 'Fikrlar',
    navContacts: 'Aloqa',
    
    articlesTitle: 'Parvarish qo\'llanmasi & Ekspert jurnali',
    articlesSub: 'Tabiiy tirnoqlar sog\'lig\'i, qoplama chidamliligi va qo\'l terisi yoshligini saqlash bo\'yicha yetakchi stilistlar tavsiyalari.',
    allArticles: 'Barcha maqolalar',
    readArticle: 'Maqolani o\'qish',
    readingTime: 'daqiqa mutolaa',
    authorLabel: 'Maqola muallifi',
    recommendedService: 'Tavsiya etiladigan studiya xizmati',
    dosTitle: 'Tavsiya etiladi (Foydali)',
    dontsTitle: 'Tavsiya etilmaydi (Zararli)',
    
    brandName: 'NailArtistry Studio',
    studioTagline: 'Haute Horlogerie & Fashion Nail Art',
    heroKicker: 'Luxury Beauty Lounge',
    heroTitle: 'Mukammal uslub va manikyur arxitekturasi',
    heroSubtitle: 'Yuqori moda qorong\'i estetikasi, yapon mustahkamlash texnikasi va yetakchi stilistlardan individual mualliflik dizayni.',
    quickBookBtn: 'Onlayn yozilish',
    exploreInspoBtn: 'G\'oyalar galereyasi',
    
    popularServicesTitle: 'Studiya xizmatlari',
    popularServicesSub: 'Har bir tashrif — bu g\'amxo\'rlik, premium materiallar va mukammal geometriya marosimi.',
    ourMastersTitle: 'Top-stilistlar',
    ourMastersSub: 'Xalqaro darajadagi sertifikatlangan, o\'ziga xos uslubga ega ustalar.',
    inspoFeedTitle: 'Inspiration Lookbook',
    inspoFeedSub: 'Usta uchun namuna tanlang yoki mavsumiy to\'plamdan ilhom oling.',
    reviewsTitle: 'Mijozlar fikrlari',
    reviewsSub: 'Mehmonlarimizning tashrifdan keyingi taassurotlari.',
    contactsTitle: 'Studiya va manzil',
    
    allCategories: 'Barcha toifalar',
    durationMin: 'daq',
    currency: 'so\'m',
    fromPrice: 'dan',
    viewDetails: 'Batafsil',
    bookService: 'Xizmatni tanlash',
    serviceMasters: 'Ushbu xizmat ustalari',
    serviceExamples: 'Ishlardan namunalar',
    
    bookingTitle: 'Onlayn yozilish',
    stepService: 'Xizmat',
    stepMaster: 'Usta',
    stepDate: 'Sana',
    stepTime: 'Vaqt',
    stepClientInfo: 'Kontaktlar',
    stepConfirm: 'Tafsilotlar',
    anyMaster: 'Istalgan bo\'sh usta',
    anyMasterDesc: 'Tanlangan vaqt uchun eng yaxshi bo\'sh top-stilistni biriktiramiz',
    selectDate: 'Tashrif sanasini tanlang',
    availableSlots: 'Bo\'sh vaqtlar',
    noSlotsAvailable: 'Bu kunda bo\'sh vaqt yo\'q',
    noSlotsHint: 'Iltimos, boshqa sana yoki boshqa ustani tanlang',
    firstName: 'Ism',
    lastName: 'Familiya',
    phoneNumber: 'Telefon raqami',
    commentLabel: 'Istaklar / Dizayn',
    commentPlaceholder: 'Masalan: oldingi qoplamani yechish, 3D dizayn...',
    attachedInspoCount: 'Tanlangan namunalar',
    selectedStylist: 'Stilist',
    selectedDateTime: 'Sana va vaqt',
    totalAmount: 'Xizmat narxi',
    confirmBookingBtn: 'Yozilishni tasdiqlash',
    bookingSuccessTitle: 'Yozilish muvaffaqiyatli yaratildi!',
    bookingSuccessSub: 'Sizni NailArtistry studiyasida kutamiz. Administrator tafsilotlarni tekshiradi.',
    bookingStatusNew: 'Holat: Yangi (kutilyapti)',
    viewMyBookings: 'Buyurtmalarimga o\'tish',
    backToHome: 'Bosh sahifaga',
    slotConflictError: 'Afsuski, bu vaqt hozirgina band qilindi. Boshqa bo\'sh vaqtni tanlang.',
    
    appointmentsTitle: 'Mening buyurtmalarim',
    tabUpcoming: 'Kutilayotgan',
    tabCompleted: 'Bajarilgan',
    tabCancelled: 'Bekor qilingan',
    noAppointments: 'Bu toifada buyurtmalar mavjud emas',
    rescheduleBtn: 'Ko\'chirish',
    cancelBtn: 'Bekor qilish',
    leaveReviewBtn: 'Fikr qoldirish',
    cancelConfirmationTitle: 'Tashrifni bekor qilish',
    cancelReasonLabel: 'Bekor qilish sababi',
    cancelReasonPlaceholder: 'Sababni yozing...',
    confirmCancelBtn: 'Bekor qilishni tasdiqlash',
    keepAppointmentBtn: 'Buyurtmani saqlash',
    rescheduleTitle: 'Vaqtni ko\'chirish',
    selectNewDateSlot: 'Yangi sana va vaqtni tanlang',
    confirmRescheduleBtn: 'Ko\'chirishni so\'rash',
    
    statusNew: 'Yangi',
    statusConfirmed: 'Tasdiqlangan',
    statusCompleted: 'Bajarildi',
    statusCancelled: 'Bekor qilindi',
    
    inspoTitle: 'Inspiration Lab',
    inspoSub: 'Trendlar, chuqur baxmal va suyuq xrom. Namunani buyurtmangizga biriktiring.',
    searchInspoPlaceholder: 'Qidiruv: xrom, french, gradient, 3D...',
    allTags: 'Barcha teglar',
    addToBooking: 'Namunaga qo\'shish',
    addedToBooking: 'Namunaga qo\'shildi',
    attachToBooking: 'Yozilishga biriktirish',
    attachedToBooking: 'Qo‘shildi',
    bookNow: 'Yozilish',
    addToFavorites: 'Sevimlilarga',
    shareIdeaBtn: 'O\'z g\'oyangizni ulashing',
    publishYourIdeaTitle: 'Manikyur g\'oyasini joylash',
    ideaTitleLabel: 'Dizayn nomi',
    ideaDescLabel: 'Tavsif',
    ideaImageUpload: 'Rasm havolasi yoki yuklash',
    ideaTagsLabel: 'Teglar',
    publishBtn: 'Joylashtirish',
    commentsCount: 'ta sharh',
    likesCount: 'ta saqlangan',
    leaveComment: 'Fikr yozing...',
    sendComment: 'Yuborish',
    
    chatTitle: 'Konsyerj xizmati',
    chatSubtitle: 'NailArtistry Studio administratori bilan to\'g\'ridan-to\'g\'ri aloqa',
    typeMessagePlaceholder: 'Xabar yoki savol yozing...',
    voiceRecord: 'Ovozli xabar yozish',
    voiceSend: 'Ovozli xabarni yuborish',
    voiceCancel: 'Yozuvni o‘chirish',
    voicePlay: 'Tinglash',
    voicePause: 'Pauza',
    voiceTooShort: 'Yozuv juda qisqa',
    voiceMicDenied: 'Mikrofonga ruxsat yo‘q. Brauzer sozlamalarida ruxsat bering.',
    voiceUnsupported: 'Brauzer ovoz yozishni qo‘llab-quvvatlamaydi',
    voiceSendFailed: 'Ovozli xabarni yuborib bo‘lmadi',
    avatarEditHint: 'Rasmni suring, sichqoncha g‘ildiragi yoki slayder bilan kattalashtiring',
    avatarZoomIn: 'Kattalashtirish',
    avatarZoomOut: 'Kichiklashtirish',
    avatarRotate: 'Burish',
    avatarReset: 'Qaytarish',
    sendBtn: 'Yuborish',
    attachPhoto: 'Rasm biriktirish',
    adminStatusOnline: 'Administrator onlayn',
    quickQuestions: [
      'Narxga oldingi lakni yechish kiradimi?',
      'Murakkab 3D dizayn qancha vaqt oladi?',
      'Bugunga bo\'sh oyna bormi?',
      'Studiyangizga qanday yetib borish mumkin?'
    ],
    
    profileTitle: 'Shaxsiy profil',
    signIn: 'Kirish',
    signUp: 'Ro\'yxatdan o\'tish',
    signOut: 'Chiqish',
    emailLabel: 'Email',
    passwordLabel: 'Parol',
    forgotPassword: 'Parolni unutdingizmi?',
    editProfile: 'Ma\'lumotlarni tahrirlash',
    saveChanges: 'Saqlash',
    savedSuccessfully: 'Muvaffaqiyatli saqlandi',
    birthDateLabel: 'Tug\'ilgan sana',
    telegramLabel: 'Telegram username',
    totalVisits: 'Tashriflar soni',
    favoriteMasters: 'Sevimli ustalar',
    myClientCard: 'Doimiy mijoz kartasi',
    
    loading: 'Yuklanmoqda...',
    errorOccurred: 'Xatolik yuz berdi',
    retry: 'Qayta urinish',
    close: 'Yopish',
    back: 'Orqaga',
    next: 'Keyingi',

    newsTitle: 'Studiya yangiliklari',
    journalTitle: 'NailArtistry jurnali',
    noArticlesAvailable: 'Tez orada bu yerda maqolalar paydo bo‘ladi',
    readAction: 'O‘qish',
    closeAction: 'Yopish',
    prevPhoto: 'Oldingi rasm',
    nextPhoto: 'Keyingi rasm',
    photoOf: (n: number, m: number) => `${n}-rasm (${m} tadan)`,

    promoCodePlaceholder: 'Promokod (mavjud bo‘lsa)',
    applyPromoBtn: 'Qo‘llash',
    removePromoBtn: 'O‘chirish',
    promoAppliedBadge: 'Promokod qo‘llandi',
    loyaltyDiscountBetter: 'Tashriflar uchun chegirma ko‘proq — u qo‘llandi',
    newBookingBadge: 'Yangi yozilish',
    stepOf: (step: number, total: number) => `${step}-bosqich (${total} tadan)`,
    selectServiceError: 'Iltimos, xizmatni tanlang',
    selectTimeError: 'Iltimos, bo‘sh vaqtni tanlang',
    signInWithPhonePrompt: 'Iltimos, telefon raqami orqali tizimga kiring',
    bookingFailedError: 'Yozilishni yakunlab bo‘lmadi',
    cancellationReasonLabel: 'Bekor qilish sababi:',
    priceCostLabel: 'Narxi',
    basePriceLabel: 'Narxi',
    loyaltyDiscountLabel: (every: number, percent: number) => `Har ${every}-tashrif −${percent}%`,
    holidayDiscountLabel: (percent: number) => `Bayram chegirmasi −${percent}%`,
    finalPriceLabel: 'Jami',
    designIdeasLabel: 'Dizayn namunalari',
    noReferences: 'Namunalarsiz',
    dateTimeLabel: 'Sana va vaqt',
    serviceReceiptLabel: 'Xizmat',
    masterReceiptLabel: 'Usta',
    selectDateTimeError: 'Iltimos, qabul sanasi va vaqtini tanlang',
    mustSignInError: 'Hisobga kirish zarur',
    allMastersBusyError: 'Bu vaqtda barcha ustalar band',
    serverConnectionError: 'Sayt serverga ulanmagan',
    stylistLabel: 'Stilist',
    onlineBookingLabel: 'Onlayn yozilish',

    // Localized errors
    cancelTooLateError: (h: number) => `Onlayn bekor qilishni tashrifdan kamida ${h} soat oldin amalga oshirish mumkin. Administratorga yozing yoki qo‘ng‘iroq qiling.`,
    rescheduleTooLateError: (h: number) => `Onlayn ko‘chirishni tashrifdan kamida ${h} soat oldin amalga oshirish mumkin. Administratorga yozing yoki qo‘ng‘iroq qiling.`,
    promoNotFound: 'Promokod topilmadi',
    promoExpired: 'Promokodning amal qilish muddati tugagan',
    promoInactive: 'Promokod faol emas',
    promoLimitReached: 'Promokoddan foydalanish chegarasi tugadi',
    promoAlreadyUsed: 'Siz bu promokoddan foydalangansiz',
    promoMinAmount: 'Promokod uchun minimal buyurtma summasiga yetmadi',
    promoGenericError: 'Promokodni qo‘llab bo‘lmadi',
    genericError: 'Nimadir noto‘g‘ri ketdi, qaytadan urinib ko‘ring',

    slotAlreadyBooked: 'Bu vaqt allaqachon band qilingan',
    slotInBreak: 'Vaqt ustaning tanaffusiga to‘g‘ri keladi',
    masterTimeOff: 'Ustaning dam olish kuni',
    masterNotWorking: 'Usta bu kuni ishlamaydi',
    outsideWorkingHours: 'Vaqt ustaning ish soatlaridan tashqarida',
    masterDoesNotProvideService: 'Usta ushbu xizmatni ko‘rsatmaydi',
    dateInPast: 'O‘tib ketgan vaqtga yozilib bo‘lmaydi',
    invalidService: 'Xizmat mavjud emas',
    invalidAppointment: 'Tashrif topilmadi',
    appointmentNotActive: 'Ushbu yozuvni endi o‘zgartirib bo‘lmaydi',
    notClient: 'Hisobingizga kiring',
    invalidRating: 'Baho 1 dan 5 gacha bo‘lishi kerak',
    reviewTooShort: 'Sharh juda qisqa',
    reviewTooLong: 'Sharh juda uzun (1000 belgigacha)',
    tooManyReviews: 'Kuniga 3 tadan ko‘p sharh qoldirib bo‘lmaydi',
    reviewAlreadyExists: 'Bu tashrif bo‘yicha sharh allaqachon qoldirilgan',
    appointmentNotCompleted: 'Sharhni faqat tashrif tugagandan so‘ng qoldirish mumkin',
    pgrst203: 'Ro‘yxatdan o‘tish serveri xatosi, administratorga xabar bering',
    payloadTooLarge: 'Fayl hajmi ruxsat etilgan limitdan oshdi (maksimal 10MB)',
    unsupportedFileFormat: 'Faqat JPEG, PNG, WebP formatidagi rasmlar qo‘llab-quvvatlanadi',
    networkError: 'Server bilan ulanishda xatolik. Internet aloqasini tekshiring',
    invalidPhoneOrPassword: 'Noto‘g‘ri telefon raqami yoki parol',
    photoUploadError: 'Rasmni yuklashda xatolik',
    selectedBadge: 'Tanlandi',
    chooseMasterPrompt: 'Ustani tanlang:',
    chooseDatePrompt: 'Sanani tanlang:',
    chooseTimePrompt: 'Vaqtni tanlang:',
    noSlotsForDate: 'Tanlangan sanada bo‘sh vaqtlar yo‘q',
    authorizedBadge: 'Tizimga kirilgan',
    bookingCommentPrompt: 'Yozilishga izoh (ixtiyoriy):',
    bookingCommentPlaceholder: 'Shakl, uzunlik, rang bo‘yicha istaklar yoki maxsus eslatmalar...',
    attachedReferencesLabel: 'Biriktirilgan namunalar',
    reviewsCountLabel: (count: number) => `${count} ta sharh`,
    yearsExperienceLabel: (years: number) => `${years} yil tajriba`,
    loadingSlotsText: 'Vaqtlar yuklanmoqda...',
    signInRequiredNote: 'Onlayn yozilishni yakunlash uchun telefon raqami orqali kirish kerak',
    clientDataForBooking: 'Yozilish uchun mijoz ma‘lumotlari:',
    clientLabel: 'Mijoz',
    phoneLabel: 'Telefon',

    // Item C: Specific error messages
    timeSlotTakenError: 'Bu vaqt allaqachon band. Boshqa vaqtni tanlang.',
    masterUnavailableError: 'Usta hozir band yoki mavjud emas',
    profileNotFoundReLogin: 'Profil topilmadi, qayta kiring',
    promoWrongService: 'Promokod bu xizmat uchun amal qilmaydi',
    waitlistDateInvalid: 'Yaqin 60 kun ichidagi sanani tanlang',
    waitlistTimeInvalid: '«Dan» vaqti «gacha» vaqtidan oldin bo‘lishi kerak',
    waitlistLimitReached: 'Ko‘pi bilan 5 ta ariza qoldirish mumkin',
    photoUploadFailed: 'Rasm yuklanmadi, qaytadan urinib ko‘ring',
    birthDateLocked: 'Tug‘ilgan sanani faqat administrator orqali o‘zgartirish mumkin',
    cancelTitle: 'Yozuvni bekor qilish',
    birthDateInvalid: 'Tug‘ilgan sanani tekshiring',

    // Item D: Cancellation window
    cannotModifyOnlineNotice: (h: number) => `Yozuvni onlayn o‘zgartirish tashrifga kamida ${h} soat qolganda mumkin. Administrator bilan bog‘laning`,
    callAdminBtn: 'Qo‘ng‘iroq qilish',
    writeChatBtn: 'Chatga yozish',

    // Item E: Loyalty
    loyaltyTitle: 'Sodiqlik dasturi',
    loyaltyEveryPercent: (every: number, percent: number) => `Har ${every}-tashrif — ${percent}% chegirma`,
    loyaltyNextDiscount: 'Keyingi tashrif — chegirma bilan!',
    loyaltyVisitsRemaining: (count: number) => `Chegirmagacha ${count} ta tashrif qoldi`,
    loyaltyProgressText: (current: number, total: number) => `${total} tadan ${current} ta tashrif`,
    loyaltyVisitsProgress: 'Tashriflar:',
    loyaltyVisitsLeft: (n: number) => `Chegirmagacha ${n} ta tashrif qoldi`,

    // Item F: Waitlist
    waitlistCardTitle: 'Vaqt bo‘shasa xabar berish',
    waitlistCardSub: 'Tanlangan sanada bo‘sh joylar yo‘q. Ariza qoldiring — joy bo‘shashi bilan sizga xabar beramiz.',
    waitlistTimeWindow: 'Maqbul vaqt',
    waitlistTimeAny: 'Ixtiyoriy vaqt',
    waitlistTimeMorning: 'Ertalab (08:00–12:00)',
    waitlistTimeDay: 'Kunduzi (12:00–17:00)',
    waitlistTimeEvening: 'Kechqurun (17:00–21:00)',
    waitlistCommentPlaceholder: 'Arizaga izoh (majburiy emas)...',
    waitlistJoinBtn: 'Kutish ro‘yxatiga yozilish',
    waitlistJoinedSuccess: 'Vaqt bo‘shaganda sizga xabar qilamiz',
    waitlistProfileTitle: 'Kutish ro‘yxati',
    waitlistProfileSub: 'Bo‘shagan vaqtlar bo‘yicha arizalar',
    waitlistServiceFallback: 'Xizmat',
    cardHolderLabel: 'Karta egasi',
    studioGuestLabel: 'Studiya mehmoni',
    profileSubtitle: 'Shaxsiy ma‘lumotlar, xohishlar va imtiyozlarni boshqarish',
    vipCardServiceLabel: 'Premium xizmat',
    waitlistEmpty: 'Sizda faol kutish ro‘yxati arizalari yo‘q',
    waitlistNotifiedBadge: 'Vaqt bo‘shadi — yoziling!',
    waitlistBookNowBtn: 'Yozilish',
    waitlistDeleteBtn: 'O‘chirish',
    signInToJoinWaitlist: 'Kutish ro‘yxatiga yozilish uchun tizimga kiring',

    // Item G: Avatar
    avatarChangePhoto: 'Rasmni o‘zgartirish',
    avatarChooseFile: 'Rasmni tanlash',
    avatarTakePhoto: 'Rasmga olish',
    avatarDeletePhoto: 'Rasmni o‘chirish',
    avatarPreviewTitle: 'Avatarni ko‘rib chiqish',
    avatarSaveBtn: 'Saqlash',
    avatarCancelBtn: 'Bekor qilish',

    // Item H: Floating contact button
    contactFloatingBtn: 'Bog‘lanish',
    contactCallBtn: 'Qo‘ng‘iroq qilish',
    contactChatBtn: 'Studiya bilan chat',
    contactTelegramBtn: 'Telegram',
    contactWhatsAppBtn: 'WhatsApp',

    // Item J: Birth date
    birthDateReadOnlyHint: 'Tug‘ilgan sanani o‘zgartirish uchun administratorga yozing',
    birthDateOnceNotice: 'Faqat bir marta ko‘rsatish mumkin',
    birthDateConfirmPrompt: 'Tug‘ilgan sanani keyin o‘zingiz o‘zgartira olmaysiz. Saqlaysizmi?',
    confirmYes: 'Ha, saqlansin',
    confirmCancel: 'Bekor qilish',

    // Addons
    stepAddons: 'Qo‘shimcha',
    addonsSubtitle: 'Muolajaga qo‘shilsinmi? O‘tkazib yuborish mumkin.',
    noAddonsBtn: 'Qo‘shimcha xizmatlarsiz',
    chooseMasterWithAddonsBtn: 'Ustani tanlash',
    totalBeforeDiscounts: (p: string, d: string) => `Jami, chegirmalarsiz: ${p} so‘m · ${d}`,
    freeLabel: 'Bepul',
    addonsReceiptLabel: 'Qo‘shimcha xizmatlar',
    addonNotAvailable: 'Qo‘shimcha xizmatlardan biri mavjud emas. Xizmatlarni qaytadan tanlang.',
    addonInvalid: 'Tanlangan qo‘shimcha xizmatlarni tekshiring',
    perUnitSuffix: (unit: string) => `${unit} uchun`,
    mainServiceLabel: 'Asosiy xizmat',
    minutesShort: 'daq',

    // Client Preferences
    myPreferencesTitle: 'Mening afzalliklarim',
    shapeLabel: 'Tirnoq shakli',
    lengthLabel: 'Tirnoq uzunligi',
    colorsLabel: 'Sevimli ranglar',
    allergiesLabel: 'Allergiya / cheklovlar',
    notesLabel: 'Ustaga istaklar',
    savePreferencesBtn: 'Afzalliklarni saqlash',
    preferencesSavedToast: 'Afzalliklar saqlandi',
    shapeSquare: 'Kvadrat',
    shapeSquoval: 'Yumshoq kvadrat',
    shapeOval: 'Oval',
    shapeAlmond: 'Bodom',
    shapeBallerina: 'Balerina',
    shapeStiletto: 'Stilet',
    shapeRound: 'Dumaloq',
    lengthShort: 'Qisqa',
    lengthMedium: 'O‘rtacha',
    lengthLong: 'Uzun',

    // Favorite & Master Sorting
    favoriteMasterBadge: 'Sizning ustangiz',
    visitedMasterBadge: 'Siz ushbu ustada bo‘lgansiz',
    bookAgainBtn: 'Qaytadan yozilish',

    // Referral
    referralCardTitle: 'Do‘stingni taklif qil',
    referralCardText: (newP, invP) => `Do‘stingiz birinchi tashrif uchun −${newP}% chegirma oladi, siz esa u kelganida keyingi tashrifingizga −${invP}% olasiz`,
    copyCodeBtn: 'Nusxalash',
    codeCopiedToast: 'Kod nusxalandi',
    shareCodeBtn: 'Ulashish',
    shareMessageText: (salon, code, percent) => `${salon} studiyasiga mening ${code} kodim bilan yoziling — birinchi tashrifingizga ${percent}% chegirma!`,
    invitedCountLabel: (c) => `Sizning kodingiz bilan kelganlar: ${c}`,
    rewardsAvailableLabel: (p) => `Keyingi yozilishda sizni −${p}% chegirma kutmoqda!`,
    welcomeAvailableLabel: (name, p) => `Sizni ${name} taklif qilgan — birinchi tashrifingizga −${p}% chegirma hisobga olindi`,
    haveReferralCodeLink: 'Manda do‘stimning kodi bor',
    applyReferralCodeBtn: 'Kodni qo‘llash',
    referralCodePlaceholder: 'Do‘stingizning kodini kiriting',
    referralCodeAppliedToast: (p) => `Kod qabul qilindi! Birinchi tashrifga ${p}% chegirma`,
    referralAppliedToast: (p) => `Kod qabul qilindi! Birinchi tashrifga ${p}% chegirma`,
    referralDiscountLabel: (p) => `Do‘stingni taklif qil −${p}%`,
    firstVisitDiscountLabel: 'Birinchi tashrif uchun chegirma',

    // Gift Certificates
    giftCertificatesTitle: 'Sovg‘a sertifikatlari',
    buyGiftCertificateBtn: 'Sertifikat sovg‘a qilish',
    checkGiftBalanceBtn: 'Balansni tekshirish',
    giftPendingStatus: 'Studiyada to‘lovni kutmoqda',
    giftActiveStatus: 'Faol',
    giftUsedStatus: 'Ishlatilgan',
    giftExpiredStatus: 'Muddati tugagan',
    giftCodeLabel: 'Sertifikat kodi',
    giftRecipientLabel: 'Kimga',
    giftPhoneLabel: 'Qabul qiluvchining telefoni',
    giftMessageLabel: 'Tilingiz',
    giftAmountLabel: 'Sertifikat summasi',
    customAmountLabel: 'Boshqa summa (50 000 so‘mdan)',
    requestGiftSuccessNotice: 'Buyurtma yaratildi. Sertifikatni studiyada to‘lang — kod profilingizda paydo bo‘ladi.',
    cancelGiftRequestBtn: 'Buyurtmani bekor qilish',
    checkGiftModalTitle: 'Sertifikat balansini tekshirish',
    giftBalanceResultText: (bal, valid) => `Mavjud balans: ${bal} so‘m. Amal qilish muddati: ${valid} gacha`,
    applyGiftCodeBtn: 'Qo‘llash',
    removeGiftCodeBtn: 'O‘chirish',
    giftDiscountLabel: 'Sertifikat bilan to‘lov',
    toPayAtSalon: 'Studiyada to‘lanadigan summa',
    haveGiftCodeLink: 'Manda sovg‘a sertifikati bor',

    // Packages
    packagesTitle: 'Abonementlar',
    myPackagesTitle: 'Mening abonementlarim',
    packageVisitsDays: (v, d, ben) => `${v} ta tashrif · ${d} kun${ben ? ` · foyda ${ben}` : ''}`,
    requestPackageBtn: 'Abonement rasmiylashtirish',
    requestPackageSuccessNotice: 'Abonementni studiyada to‘lang — u darhol faollashadi.',
    cancelPackageRequestBtn: 'Buyurtmani bekor qilish',
    payInSalonNote: 'To‘lov studiyada administrator orqali amalga oshiriladi',
    usePackageToggle: (name, rem) => `Abonementdan ayirish (${name}, ${rem} ta qoldi)`,
    packageCoveredLabel: 'Abonement bo‘yicha xizmat',
    packageRemainingVisits: (left, total) => `${total} ta tashrifdan ${left} tasi qoldi`,

    // Deposit & Appointments
    depositRequiredAlert: (amt, reason, hold) => `${amt} oldindan to‘lov kerak (${reason}). Yozilish ${hold} soat kutiladi — studiyada yoki o‘tkazma orqali to‘lang, aks holda yozilish bekor qilinadi.`,
    depositPendingTitle: (amt, time, date) => `${amt} oldindan to‘lov kerak ${time || date ? `${time}${time && date ? ', ' : ''}${date} gacha` : ''} (Toshkent vaqti bilan)`,
    depositPendingSubtitle: 'Oldindan to‘lov kiritilmasa, yozuv avtomatik bekor qilinadi. Studiyada yoki o‘tkazma orqali to‘lang.',
    depositAmountTitle: (amt) => `Oldindan to‘lov ${amt}`,
    depositPendingReceiptNotice: (amt) => amt ? `Yozuv ${amt} oldindan to‘lovni kutmoqda. Uni studiyada yoki o‘tkazma orqali to‘lang. Aks holda yozuv avtomatik bekor qilinadi.` : 'Yozuv oldindan to‘lovni kutmoqda. Uni studiyada yoki o‘tkazma orqali to‘lang. Aks holda yozuv avtomatik bekor qilinadi.',
    depositStatusPendingBadge: 'Oldindan to‘lov kutilmoqda',
    depositStatusPaidBadge: 'Oldindan to‘lov olindi',
    depositDueBy: (time, date) => `${time}, ${date} gacha oldindan to‘lov kerak (Toshkent vaqti)`,
    depositReasonStrikes: 'bekor qilishlar sababli',
    depositReasonLong: 'uzoq davom etadigan yozilish',
    depositReasonHoliday: 'bayram oldidan gavjum kun',
    depositReasonService: 'ushbu xizmat uchun',
    contactAdminBtn: 'Administratorga yozish',
    noShowBadge: 'Tashrif o‘tkazib yuborildi',
    depositCancelledReason: 'Oldindan to‘lov amalga oshirilmadi',
    packagePaidBadge: 'Xizmat abonement bilan to‘langan',
    giftPaidBadge: (amt) => `Sertifikat bilan: ${amt}`,

    // Visit Photos & Reviews
    visitPhotosBtn: 'Oldin / Keyin rasmlari',
    visitPhotosModalTitle: 'Tashrif rasmlari',
    beforePhotosLabel: 'Jarayondan oldin',
    afterPhotosLabel: 'Jarayondan keyin',
    noPhotosLabel: 'Rasmlar hali qo‘shilmagan',
    attachPhotosBtn: 'Rasm biriktirish (3 tagacha)',
    photosMaxLimitNote: 'Maksimal 3 ta JPG/PNG rasmlar',

    // New Server Errors
    packageNotAvailable: 'Ushbu abonementni ushbu yozilish uchun ishlatib bo‘lmaydi',
    packageNotFound: 'Abonement boshqa sotilmaydi',
    packageTooManyRequests: 'Sizda to‘lanmagan buyurtmalar bor. Ularni to‘lang yoki bekor qiling',
    giftTooManyRequests: 'Sizda to‘lanmagan buyurtmalar bor. Ularni to‘lang yoki bekor qiling',
    giftNotFound: 'Ushbu kodli sertifikat topilmadi',
    giftExpired: 'Sertifikatning amal qilish muddati tugagan',
    giftEmpty: 'Sertifikatda mablag‘ qolmagan',
    giftAmountInvalid: 'Mablağ — kamida 50 000 so‘m',
    referralNotFound: 'Kod topilmadi. Do‘stingizdan qayta tekshiring',
    referralOwnCode: 'O‘zingizning kodingizni kirita olmaysiz',
    referralAlreadySet: 'Do‘stning kodi allaqachon ko‘rsatilgan',
    referralNotNew: 'Kod faqat birinchi tashrifgacha amal qiladi',
    referralDisabled: '«Do‘stingni taklif qil» dasturi hozirda ishlamayapti',
    reviewPhotosLimit: 'Maksimal 3 ta rasm biriktirish mumkin',
    reviewPhotoInvalid: 'Rasm yuklanmadi, qaytadan urinib ko‘ring',
    notPending: 'Arizangiz allaqachon ko‘rib chiqilgan',
  },
  en: {
    navHome: 'Home',
    navArticles: 'Care Guide',
    navInspo: 'Inspo',
    navBook: 'Book',
    navChat: 'Chat',
    navChatSalon: 'Chat with salon',
    installApp: 'Install as an app',
    installAppIos: 'To install: Share → Add to Home Screen',
    navProfile: 'Profile',
    navAppointments: 'My Bookings',
    navReviews: 'Reviews',
    navContacts: 'Contacts',
    
    articlesTitle: 'Care Guide & Editorial Journal',
    articlesSub: 'Professional insights from NailArtistry master stylists on natural nail architecture, long-lasting wear, and hand skin rejuvenation.',
    allArticles: 'All Articles',
    readArticle: 'Read Guide',
    readingTime: 'min read',
    authorLabel: 'Article Author',
    recommendedService: 'Recommended Studio Treatment',
    dosTitle: 'Essential Protocols (DOs)',
    dontsTitle: 'Habits to Avoid (DONTs)',
    
    brandName: 'NailArtistry Studio',
    studioTagline: 'Haute Horlogerie & Fashion Nail Art',
    heroKicker: 'Luxury Beauty Lounge',
    heroTitle: 'Flawless Architecture & Editorial Nail Art',
    heroSubtitle: 'Dark fashion aesthetic, Japanese precision sculpting, and bespoke nail couture by top stylists.',
    quickBookBtn: 'Book Appointment',
    exploreInspoBtn: 'Inspo Gallery',
    
    popularServicesTitle: 'Studio Services',
    popularServicesSub: 'Every appointment is a ritual of care, premium materials, and immaculate geometry.',
    ourMastersTitle: 'Top Stylists',
    ourMastersSub: 'Certified international nail artists with an unmistakable signature style.',
    inspoFeedTitle: 'Inspiration Lookbook',
    inspoFeedSub: 'Attach references directly to your booking or discover the season’s editorial collection.',
    reviewsTitle: 'Client Testimonials',
    reviewsSub: 'Impressions and reflections from our esteemed studio guests.',
    contactsTitle: 'Studio & Location',
    
    allCategories: 'All Categories',
    durationMin: 'min',
    currency: 'UZS',
    fromPrice: 'from',
    viewDetails: 'Details',
    bookService: 'Select Service',
    serviceMasters: 'Stylists for this service',
    serviceExamples: 'Portfolio Examples',
    
    bookingTitle: 'Online Booking',
    stepService: 'Service',
    stepMaster: 'Master',
    stepDate: 'Date',
    stepTime: 'Time',
    stepClientInfo: 'Contact',
    stepConfirm: 'Details',
    anyMaster: 'Any Available Master',
    anyMasterDesc: 'We will assign the top stylist available for your preferred time',
    selectDate: 'Select Date',
    availableSlots: 'Available Time Slots',
    noSlotsAvailable: 'No open slots on this date',
    noSlotsHint: 'Please select another date or choose a different stylist',
    firstName: 'First Name',
    lastName: 'Last Name',
    phoneNumber: 'Phone Number',
    commentLabel: 'Appointment Notes / Design Details',
    commentPlaceholder: 'e.g., gel removal included, almond shape, chrome accents...',
    attachedInspoCount: 'Selected Inspo References',
    selectedStylist: 'Stylist',
    selectedDateTime: 'Date & Time',
    totalAmount: 'Service Price',
    confirmBookingBtn: 'Confirm Appointment',
    bookingSuccessTitle: 'Appointment Scheduled!',
    bookingSuccessSub: 'We look forward to welcoming you at NailArtistry Studio.',
    bookingStatusNew: 'Status: New (Scheduled)',
    viewMyBookings: 'View My Bookings',
    backToHome: 'Back to Home',
    slotConflictError: 'Unfortunately, this slot was just taken. Please select another time.',
    
    appointmentsTitle: 'My Appointments',
    tabUpcoming: 'Upcoming',
    tabCompleted: 'Completed',
    tabCancelled: 'Cancelled',
    noAppointments: 'No appointments found in this tab',
    rescheduleBtn: 'Reschedule',
    cancelBtn: 'Cancel',
    leaveReviewBtn: 'Leave Review',
    cancelConfirmationTitle: 'Cancel Appointment',
    cancelReasonLabel: 'Reason for cancellation',
    cancelReasonPlaceholder: 'Please tell us why (e.g., schedule conflict)...',
    confirmCancelBtn: 'Confirm Cancellation',
    keepAppointmentBtn: 'Keep Appointment',
    rescheduleTitle: 'Reschedule Appointment',
    selectNewDateSlot: 'Select new date and time',
    confirmRescheduleBtn: 'Request Reschedule',
    
    statusNew: 'New',
    statusConfirmed: 'Confirmed',
    statusCompleted: 'Completed',
    statusCancelled: 'Cancelled',
    
    inspoTitle: 'Inspiration Lab',
    inspoSub: 'Trends, textures, deep velvet burgundy, and liquid chrome. Attach references straight to your booking.',
    searchInspoPlaceholder: 'Search: chrome, velvet, french, 3D...',
    allTags: 'All Tags',
    addToBooking: 'Attach to Booking',
    addedToBooking: 'Attached to Booking',
    attachToBooking: 'Attach to booking',
    attachedToBooking: 'Added',
    bookNow: 'Book now',
    addToFavorites: 'Add to favourites',
    shareIdeaBtn: 'Share Your Inspo',
    publishYourIdeaTitle: 'Publish Nail Inspo',
    ideaTitleLabel: 'Design Title',
    ideaDescLabel: 'Description & Techniques',
    ideaImageUpload: 'Image URL or upload',
    ideaTagsLabel: 'Tags (comma separated)',
    publishBtn: 'Publish Inspo',
    commentsCount: 'comments',
    likesCount: 'saves',
    leaveComment: 'Write a comment...',
    sendComment: 'Send',
    
    chatTitle: 'Concierge Service',
    chatSubtitle: 'Direct line with NailArtistry Studio administrator',
    typeMessagePlaceholder: 'Write a message or question...',
    voiceRecord: 'Record a voice message',
    voiceSend: 'Send voice message',
    voiceCancel: 'Delete recording',
    voicePlay: 'Play',
    voicePause: 'Pause',
    voiceTooShort: 'Recording is too short',
    voiceMicDenied: 'No microphone access. Allow it in your browser settings.',
    voiceUnsupported: 'Your browser does not support voice recording',
    voiceSendFailed: 'Could not send the voice message',
    avatarEditHint: 'Drag the photo, zoom with the mouse wheel or the slider',
    avatarZoomIn: 'Zoom in',
    avatarZoomOut: 'Zoom out',
    avatarRotate: 'Rotate',
    avatarReset: 'Reset',
    sendBtn: 'Send',
    attachPhoto: 'Attach photo',
    adminStatusOnline: 'Studio Concierge Online',
    quickQuestions: [
      'Is gel removal included in the price?',
      'How long does complex 3D sculpted art take?',
      'Are there any cancellation openings today?',
      'Where is parking available near the studio?'
    ],
    
    profileTitle: 'My Profile',
    signIn: 'Sign In',
    signUp: 'Sign Up',
    signOut: 'Sign Out',
    emailLabel: 'Email address',
    passwordLabel: 'Password',
    forgotPassword: 'Forgot Password?',
    editProfile: 'Edit Profile',
    saveChanges: 'Save Profile',
    savedSuccessfully: 'Profile updated successfully',
    birthDateLabel: 'Date of Birth',
    telegramLabel: 'Telegram username',
    totalVisits: 'Studio Visits',
    favoriteMasters: 'Favorite Stylists',
    myClientCard: 'VIP Studio Member Card',
    
    loading: 'Loading...',
    errorOccurred: 'An error occurred',
    retry: 'Retry',
    close: 'Close',
    back: 'Back',
    next: 'Next',

    newsTitle: 'Studio News',
    journalTitle: 'NailArtistry Journal',
    noArticlesAvailable: 'Articles coming soon',
    readAction: 'Read',
    closeAction: 'Close',
    prevPhoto: 'Previous photo',
    nextPhoto: 'Next photo',
    photoOf: (n: number, m: number) => `Photo ${n} of ${m}`,

    promoCodePlaceholder: 'Promo code (optional)',
    applyPromoBtn: 'Apply',
    removePromoBtn: 'Remove',
    promoAppliedBadge: 'Promo code applied',
    loyaltyDiscountBetter: 'Loyalty discount is higher — applied instead',
    newBookingBadge: 'New Booking',
    stepOf: (step: number, total: number) => `Step ${step} of ${total}`,
    selectServiceError: 'Please select a service',
    selectTimeError: 'Please select an available time',
    signInWithPhonePrompt: 'Please sign in with your phone number',
    bookingFailedError: 'Failed to complete booking',
    cancellationReasonLabel: 'Cancellation reason:',
    priceCostLabel: 'Price',
    basePriceLabel: 'Price',
    loyaltyDiscountLabel: (every: number, percent: number) => `Every ${every}th visit −${percent}%`,
    holidayDiscountLabel: (percent: number) => `Holiday discount −${percent}%`,
    finalPriceLabel: 'Total',
    designIdeasLabel: 'Design references',
    noReferences: 'No references',
    dateTimeLabel: 'Date & time',
    serviceReceiptLabel: 'Service',
    masterReceiptLabel: 'Master',
    selectDateTimeError: 'Please select an appointment date and time',
    mustSignInError: 'Please sign in to your account',
    allMastersBusyError: 'All stylists are booked for this time',
    serverConnectionError: 'Site is not connected to server',
    stylistLabel: 'Stylist',
    onlineBookingLabel: 'Online booking',

    // Localized errors
    cancelTooLateError: (h: number) => `Online cancellation is only available at least ${h} hours before your visit. Please contact the administrator.`,
    rescheduleTooLateError: (h: number) => `Online rescheduling is only available at least ${h} hours before your visit. Please contact the administrator.`,
    promoNotFound: 'Promo code not found',
    promoExpired: 'Promo code has expired',
    promoInactive: 'Promo code is not active',
    promoLimitReached: 'Promo code usage limit reached',
    promoAlreadyUsed: 'You have already used this promo code',
    promoMinAmount: 'Minimum order amount for promo code not reached',
    promoGenericError: 'Could not apply promo code',
    genericError: 'Something went wrong, please try again',

    slotAlreadyBooked: 'This time slot is already booked',
    slotInBreak: 'Time slot falls during master’s break',
    masterTimeOff: 'Master is off duty on this day',
    masterNotWorking: 'Master is not working on this date',
    outsideWorkingHours: 'Time is outside master’s working hours',
    masterDoesNotProvideService: 'Master does not provide this service',
    dateInPast: 'Cannot book in the past',
    invalidService: 'Service is unavailable',
    invalidAppointment: 'Appointment not found',
    appointmentNotActive: 'This appointment can no longer be modified',
    notClient: 'Please log in to your account',
    invalidRating: 'Rating must be from 1 to 5',
    reviewTooShort: 'Review is too short',
    reviewTooLong: 'Review is too long (up to 1000 characters)',
    tooManyReviews: 'Maximum 3 reviews per day',
    reviewAlreadyExists: 'A review for this appointment already exists',
    appointmentNotCompleted: 'You can only leave a review after the appointment is completed',
    pgrst203: 'Registration server error, please contact administrator',
    payloadTooLarge: 'File size exceeds the limit (maximum 10MB)',
    unsupportedFileFormat: 'Only JPEG, PNG, and WebP images are supported',
    networkError: 'Server connection error. Please check your internet connection',
    invalidPhoneOrPassword: 'Invalid phone number or password',
    photoUploadError: 'Photo upload error',
    selectedBadge: 'Selected',
    chooseMasterPrompt: 'Select a stylist:',
    chooseDatePrompt: 'Select a date:',
    chooseTimePrompt: 'Select time:',
    noSlotsForDate: 'No available time slots for the selected date',
    authorizedBadge: 'Authorized',
    bookingCommentPrompt: 'Booking comment (optional):',
    bookingCommentPlaceholder: 'Preferences for shape, length, color, or special notes...',
    attachedReferencesLabel: 'Attached references',
    reviewsCountLabel: (count: number) => `${count} reviews`,
    yearsExperienceLabel: (years: number) => `${years} yrs exp`,
    loadingSlotsText: 'Loading slots...',
    signInRequiredNote: 'To complete online booking, please sign in with your phone number',
    clientDataForBooking: 'Client booking details:',
    clientLabel: 'Client',
    phoneLabel: 'Phone',

    // Item C: Specific error messages
    timeSlotTakenError: 'This time slot is already taken. Please select another time.',
    masterUnavailableError: 'Master is currently unavailable',
    profileNotFoundReLogin: 'Profile not found, please sign in again',
    promoWrongService: 'Promo code does not apply to this service',
    waitlistDateInvalid: 'Select a date within the next 60 days',
    waitlistTimeInvalid: 'Start time must be earlier than end time',
    waitlistLimitReached: 'You can submit up to 5 requests',
    photoUploadFailed: 'Photo failed to upload, please try again',
    birthDateLocked: 'Birth date can only be changed via the administrator',
    cancelTitle: 'Cancel Booking',
    birthDateInvalid: 'Please verify your birth date',

    // Item D: Cancellation window
    cannotModifyOnlineNotice: (h: number) => `Online modifications are only allowed up to ${h} h before visit. Please contact administrator`,
    callAdminBtn: 'Call',
    writeChatBtn: 'Open Chat',

    // Item E: Loyalty
    loyaltyTitle: 'Loyalty Program',
    loyaltyEveryPercent: (every: number, percent: number) => `Every ${every}th visit — ${percent}% off`,
    loyaltyNextDiscount: 'Your next visit includes a discount!',
    loyaltyVisitsRemaining: (count: number) => `${count} ${count === 1 ? 'visit' : 'visits'} left until discount`,
    loyaltyProgressText: (current: number, total: number) => `${current} of ${total} visits`,
    loyaltyVisitsProgress: 'Visits:',
    loyaltyVisitsLeft: (n: number) => `${n} more visits until your discount`,

    // Item F: Waitlist
    waitlistCardTitle: 'Notify me if a slot opens up',
    waitlistCardSub: 'No available slots for the selected date. Join the waitlist and we will notify you as soon as an opening appears.',
    waitlistTimeWindow: 'Preferred time',
    waitlistTimeAny: 'Any time',
    waitlistTimeMorning: 'Morning (08:00–12:00)',
    waitlistTimeDay: 'Afternoon (12:00–17:00)',
    waitlistTimeEvening: 'Evening (17:00–21:00)',
    waitlistCommentPlaceholder: 'Comment for request (optional)...',
    waitlistJoinBtn: 'Join Waitlist',
    waitlistJoinedSuccess: 'We will notify you once a slot becomes available',
    waitlistProfileTitle: 'Waitlist',
    waitlistProfileSub: 'Requests for freed up time slots',
    waitlistServiceFallback: 'Service',
    cardHolderLabel: 'Card holder',
    studioGuestLabel: 'Studio guest',
    profileSubtitle: 'Manage personal data, preferences, and benefits',
    vipCardServiceLabel: 'Premium service',
    waitlistEmpty: 'You have no active waitlist requests',
    waitlistNotifiedBadge: 'Slot opened — book now!',
    waitlistBookNowBtn: 'Book Now',
    waitlistDeleteBtn: 'Delete',
    signInToJoinWaitlist: 'Sign in to join the waitlist',

    // Item G: Avatar
    avatarChangePhoto: 'Change Photo',
    avatarChooseFile: 'Choose Photo',
    avatarTakePhoto: 'Take Photo',
    avatarDeletePhoto: 'Delete Photo',
    avatarPreviewTitle: 'Avatar Preview',
    avatarSaveBtn: 'Save',
    avatarCancelBtn: 'Cancel',

    // Item H: Floating contact button
    contactFloatingBtn: 'Contact Us',
    contactCallBtn: 'Call',
    contactChatBtn: 'Studio Chat',
    contactTelegramBtn: 'Telegram',
    contactWhatsAppBtn: 'WhatsApp',

    // Item J: Birth date
    birthDateReadOnlyHint: 'To change your date of birth, contact administrator',
    birthDateOnceNotice: 'Can only be set once',
    birthDateConfirmPrompt: "You won't be able to change your birth date yourself later. Save?",
    confirmYes: 'Yes, save',
    confirmCancel: 'Cancel',

    // Addons
    stepAddons: 'Add-ons',
    addonsSubtitle: 'Add to your service? You can skip this.',
    noAddonsBtn: 'No add-ons',
    chooseMasterWithAddonsBtn: 'Choose stylist',
    totalBeforeDiscounts: (p: string, d: string) => `Total before discounts: ${p} UZS · ${d}`,
    freeLabel: 'Free',
    addonsReceiptLabel: 'Add-ons',
    addonNotAvailable: 'One of the add-ons is no longer available. Please reselect add-ons.',
    addonInvalid: 'Please verify the selected add-ons',
    perUnitSuffix: (unit: string) => `per ${unit}`,
    mainServiceLabel: 'Main service',
    minutesShort: 'min',

    // Client Preferences
    myPreferencesTitle: 'My Preferences',
    shapeLabel: 'Nail Shape',
    lengthLabel: 'Nail Length',
    colorsLabel: 'Favorite Colors',
    allergiesLabel: 'Allergies / Restrictions',
    notesLabel: 'Notes for Stylist',
    savePreferencesBtn: 'Save Preferences',
    preferencesSavedToast: 'Preferences saved',
    shapeSquare: 'Square',
    shapeSquoval: 'Squoval',
    shapeOval: 'Oval',
    shapeAlmond: 'Almond',
    shapeBallerina: 'Ballerina',
    shapeStiletto: 'Stiletto',
    shapeRound: 'Round',
    lengthShort: 'Short',
    lengthMedium: 'Medium',
    lengthLong: 'Long',

    // Favorite & Master Sorting
    favoriteMasterBadge: 'Your Stylist',
    visitedMasterBadge: 'You visited this stylist most',
    bookAgainBtn: 'Book Again',

    // Referral
    referralCardTitle: 'Refer a Friend',
    referralCardText: (newP, invP) => `Your friend gets −${newP}% off their first visit, and you get −${invP}% off your next visit when they come`,
    copyCodeBtn: 'Copy',
    codeCopiedToast: 'Code copied to clipboard',
    shareCodeBtn: 'Share',
    shareMessageText: (salon, code, percent) => `Book your appointment at ${salon} with my code ${code} and get ${percent}% off your first visit!`,
    invitedCountLabel: (c) => `Friends referred: ${c}`,
    rewardsAvailableLabel: (p) => `A −${p}% discount is waiting for your next visit!`,
    welcomeAvailableLabel: (name, p) => `Invited by ${name} — −${p}% first visit discount applied`,
    haveReferralCodeLink: 'I have a referral code',
    applyReferralCodeBtn: 'Apply Code',
    referralCodePlaceholder: 'Enter friend\'s referral code',
    referralCodeAppliedToast: (p) => `Code accepted! ${p}% off your first visit`,
    referralAppliedToast: (p) => `Code accepted! ${p}% off your first visit`,
    referralDiscountLabel: (p) => `Referral Discount −${p}%`,
    firstVisitDiscountLabel: 'First visit discount',

    // Gift Certificates
    giftCertificatesTitle: 'Gift Certificates',
    buyGiftCertificateBtn: 'Buy Certificate',
    checkGiftBalanceBtn: 'Check Balance',
    giftPendingStatus: 'Awaiting studio payment',
    giftActiveStatus: 'Active',
    giftUsedStatus: 'Used',
    giftExpiredStatus: 'Expired',
    giftCodeLabel: 'Certificate Code',
    giftRecipientLabel: 'Recipient Name',
    giftPhoneLabel: 'Recipient Phone',
    giftMessageLabel: 'Gift Note',
    giftAmountLabel: 'Certificate Amount',
    customAmountLabel: 'Custom Amount (from 50,000 UZS)',
    requestGiftSuccessNotice: 'Request created. Pay at the studio — the code will appear in your profile.',
    cancelGiftRequestBtn: 'Cancel Request',
    checkGiftModalTitle: 'Check Certificate Balance',
    giftBalanceResultText: (bal, valid) => `Available balance: ${bal} UZS. Valid until ${valid}`,
    applyGiftCodeBtn: 'Apply',
    removeGiftCodeBtn: 'Remove',
    giftDiscountLabel: 'Gift Certificate',
    toPayAtSalon: 'To Pay at Studio',
    haveGiftCodeLink: 'I have a gift certificate',

    // Packages
    packagesTitle: 'Subscriptions & Packages',
    myPackagesTitle: 'My Packages',
    packageVisitsDays: (v, d, ben) => `${v} visits · ${d} days${ben ? ` · save ${ben}` : ''}`,
    requestPackageBtn: 'Get Package',
    requestPackageSuccessNotice: 'Pay at the studio — it will become active immediately.',
    cancelPackageRequestBtn: 'Cancel Request',
    payInSalonNote: 'Payment is processed at the studio with the administrator',
    usePackageToggle: (name, rem) => `Deduct from package (${name}, ${rem} left)`,
    packageCoveredLabel: 'Covered by Package',
    packageRemainingVisits: (left, total) => `${left} of ${total} visits remaining`,

    // Deposit & Appointments
    depositRequiredAlert: (amt, reason, hold) => `Prepayment of ${amt} is required (${reason}). Booking will be held for ${hold}h — pay at studio or transfer, otherwise booking will be cancelled.`,
    depositPendingTitle: (amt, time, date) => `Prepayment of ${amt} required ${time || date ? `by ${time}${time && date ? ', ' : ''}${date}` : ''} (Tashkent time)`,
    depositPendingSubtitle: 'Without prepayment, booking will be cancelled automatically. Pay at studio or via transfer.',
    depositAmountTitle: (amt) => `Prepayment ${amt}`,
    depositPendingReceiptNotice: (amt) => amt ? `Booking requires prepayment of ${amt}. Pay at the studio or via transfer. Without it, booking will be cancelled automatically.` : 'Booking requires prepayment. Pay at the studio or via transfer. Without it, booking will be cancelled automatically.',
    depositStatusPendingBadge: 'Prepayment Pending',
    depositStatusPaidBadge: 'Prepayment Received',
    depositDueBy: (time, date) => `Prepayment required by ${time}, ${date} (Tashkent time)`,
    depositReasonStrikes: 'due to previous cancellations/no-shows',
    depositReasonLong: 'long duration booking',
    depositReasonHoliday: 'peak holiday day',
    depositReasonService: 'for this service',
    contactAdminBtn: 'Contact Administrator',
    noShowBadge: 'No-Show',
    depositCancelledReason: 'Prepayment was not received',
    packagePaidBadge: 'Paid via Subscription Package',
    giftPaidBadge: (amt) => `Certificate: ${amt}`,

    // Visit Photos & Reviews
    visitPhotosBtn: 'Before / After Photos',
    visitPhotosModalTitle: 'Visit Photos',
    beforePhotosLabel: 'Before Procedure',
    afterPhotosLabel: 'After Procedure',
    noPhotosLabel: 'No photos uploaded yet',
    attachPhotosBtn: 'Attach Photos (up to 3)',
    photosMaxLimitNote: 'Maximum 3 JPG/PNG photos',

    // New Server Errors
    packageNotAvailable: 'Subscription package cannot be used for this booking',
    packageNotFound: 'Subscription package is no longer available',
    packageTooManyRequests: 'You already have unpaid requests. Please pay or cancel them',
    giftTooManyRequests: 'You already have unpaid requests. Please pay or cancel them',
    giftNotFound: 'Certificate with this code was not found',
    giftExpired: 'Gift certificate has expired',
    giftEmpty: 'No balance left on this gift certificate',
    giftAmountInvalid: 'Amount must be at least 50,000 UZS',
    referralNotFound: 'Referral code not found. Please check with your friend',
    referralOwnCode: 'You cannot enter your own referral code',
    referralAlreadySet: 'Referral code has already been applied',
    referralNotNew: 'Referral code is valid only for your first visit',
    referralDisabled: 'Referral program is currently unavailable',
    reviewPhotosLimit: 'You can attach up to 3 photos',
    reviewPhotoInvalid: 'Photo upload failed, please try again',
    notPending: 'Request has already been processed',
  }
};

/**
 * Formats duration in minutes into a localized human string (e.g. 2 ч 10 мин, 45 мин).
 */
export function formatMinutes(mins: number, lang: Language): string {
  if (mins <= 0) return '';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (lang === 'uz') {
    if (h > 0 && m > 0) return `${h} soat ${m} daq`;
    if (h > 0) return `${h} soat`;
    return `${m} daq`;
  }
  if (lang === 'en') {
    if (h > 0 && m > 0) return `${h} h ${m} min`;
    if (h > 0) return `${h} h`;
    return `${m} min`;
  }
  // ru
  if (h > 0 && m > 0) return `${h} ч ${m} мин`;
  if (h > 0) return `${h} ч`;
  return `${m} мин`;
}

export function getTranslations(lang: Language): Translations {
  return translations[lang] || translations.ru;
}

export function getDefaultLanguage(): Language {
  const saved = safeGet('nailartistry_lang');
  if (saved && (saved === 'ru' || saved === 'uz' || saved === 'en')) {
    return saved as Language;
  }
  if (typeof navigator !== 'undefined') {
    const list = navigator.languages && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language];
    for (const raw of list) {
      if (!raw) continue;
      const lower = raw.toLowerCase();
      if (lower.startsWith('uz')) return 'uz';
      if (lower.startsWith('en')) return 'en';
      if (lower.startsWith('ru')) return 'ru';
    }
  }
  return 'ru';
}

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(getDefaultLanguage);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    safeSet('nailartistry_lang', lang);
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = {
    language,
    setLanguage,
    t: translations[language]
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};

/**
 * Universal language picker for database content with ru/uz/en fallback.
 */
export function pickLang(
  language: Language, 
  ru?: string | null, 
  uz?: string | null, 
  en?: string | null
): string {
  if (language === 'uz' && uz?.trim()) return uz;
  if (language === 'en' && en?.trim()) return en;
  return ru ?? '';
}

/**
 * Translations dictionary for database category labels and lookbook tags.
 */
export const categoryTranslations: Record<string, { uz: string; en: string }> = {
  'Маникюр': { uz: 'Manikyur', en: 'Manicure' },
  'Педикюр': { uz: 'Pedikyur', en: 'Pedicure' },
  'Наращивание': { uz: "Tirnoq o'stirish", en: 'Extensions' },
  'Дизайн': { uz: 'Dizayn', en: 'Design' },
  'Уход': { uz: 'Parvarish', en: 'Care' },
  'Спа': { uz: 'SPA', en: 'SPA' },
  'СПА': { uz: 'SPA', en: 'SPA' },
  'Снятие': { uz: 'Yechish', en: 'Removal' },
  'Френч': { uz: 'French', en: 'French' },
  'Нюд': { uz: 'Nude', en: 'Nude' },
  'Геометрия': { uz: 'Geometriya', en: 'Geometry' },
  'Градиент': { uz: 'Gradient', en: 'Gradient' },
  'Стразы': { uz: 'Toshlar', en: 'Rhinestones' },
  'Блестки': { uz: 'Yaltiroq', en: 'Glitter' },
  'Блёстки': { uz: 'Yaltiroq', en: 'Glitter' },
  'Абстракция': { uz: 'Abstraksiya', en: 'Abstraction' },
  'Арт': { uz: 'Art', en: 'Art' },
  'Минимализм': { uz: 'Minimalizm', en: 'Minimalism' },
  'Хром': { uz: 'Xrom', en: 'Chrome' },
  'Бархат': { uz: 'Baxmal', en: 'Velvet' },
  'Кошачий глаз': { uz: "Mushuk ko'zi", en: 'Cat eye' },
  'Все': { uz: 'Barchasi', en: 'All' },
  'Все категории': { uz: 'Barcha toifalar', en: 'All categories' },
  'Все стили': { uz: 'Barcha uslublar', en: 'All styles' },
  'Журнал': { uz: 'Jurnal', en: 'Journal' },
  'Статья': { uz: 'Maqola', en: 'Article' },
  'Новости': { uz: 'Yangiliklar', en: 'News' },
  'Уход и здоровье': { uz: 'Parvarish va salomatlik', en: 'Care & Health' },
  'Тренды сезона': { uz: 'Mavsum trendlari', en: 'Season Trends' },
  'Стили и форма': { uz: 'Uslublar va shakl', en: 'Styles & Shapes' },
  'Идеи дизайна': { uz: 'Dizayn g\'oyalari', en: 'Design Ideas' },
};

export function translateCategoryOrTag(label: string | null | undefined, lang: Language): string {
  if (!label) return '';
  const trimmed = label.trim();
  const match = categoryTranslations[trimmed];
  if (match) {
    if (lang === 'uz') return match.uz;
    if (lang === 'en') return match.en;
  }
  return trimmed;
}
