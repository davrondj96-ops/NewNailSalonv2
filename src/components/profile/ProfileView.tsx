import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AvatarEditor } from './AvatarEditor';
import { 
  Crown, 
  LogOut, 
  Save, 
  CheckCircle2, 
  Globe,
  Phone,
  Calendar,
  Send as TelegramIcon,
  Sparkles,
  Heart,
  Gift,
  Share2,
  Copy,
  Check,
  Package as PackageIcon,
  Search,
  X,
  AlertCircle,
  Camera,
  Upload,
  Trash2,
  Clock,
  Bell
} from 'lucide-react';
import { useI18n, Language, pickLang } from '../../lib/i18n';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { 
  fetchMyAppointments,
  setMyPreferences,
  getMyReferral,
  applyReferralCode,
  fetchMyGiftCertificates,
  requestGiftCertificate,
  cancelMyGiftRequest,
  checkGiftCertificate,
  fetchAvailablePackages,
  fetchMyPackages,
  requestPackage,
  cancelMyPackageRequest,
  subscribeToLoyaltyChanges,
  fetchActiveServices,
  getMyLoyalty,
  fetchMyWaitlistRequests,
  cancelMyWaitlist,
  setMyClientPhoto,
  getClientAvatarSignedUrl,
  supabase
} from '../../lib/supabase';
import { 
  Appointment, 
  ReferralData, 
  GiftCertificate, 
  Package, 
  ClientPackage,
  Service,
  LoyaltyData,
  WaitlistRequest
} from '../../types/database';
import { PhoneAuthForm } from '../common/PhoneAuthForm';
import { formatPhoneDisplay } from '../../lib/phoneUtils';
import { parseSupabaseError } from '../../lib/errorUtils';

interface ProfileViewProps {
  /** Открыть окно «Подарить сертификат» (кнопка праздничного баннера); после входа — тоже. */
  openGift?: boolean;
  onGiftOpened?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ openGift, onGiftOpened }) => {
  const { language, setLanguage, t } = useI18n();
  const { 
    clientProfile, 
    isAuthenticated, 
    signOut, 
    updateProfile,
    refreshProfile,
    user
  } = useAuth();
  const { openBookingModal } = useBooking();

  // Profile Edit State
  const [firstName, setFirstName] = useState(clientProfile?.first_name || '');
  const [lastName, setLastName] = useState(clientProfile?.last_name || '');
  const [birthDate, setBirthDate] = useState(clientProfile?.birth_date || '');
  const [telegramId, setTelegramId] = useState(clientProfile?.telegram_id || '');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Avatar State
  const [avatarSignedUrl, setAvatarSignedUrl] = useState<string | null>(null);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  /** Исходное фото в редакторе аватара; экспорт обрезанного квадрата — avatarExportRef. */
  const [avatarCropPreviewUrl, setAvatarCropPreviewUrl] = useState<string | null>(null);
  const avatarExportRef = useRef<(() => Promise<Blob | null>) | null>(null);
  const handleAvatarEditorReady = useCallback((exportBlob: () => Promise<Blob | null>) => {
    avatarExportRef.current = exportBlob;
  }, []);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  // Loyalty & Waitlist State
  const [loyalty, setLoyalty] = useState<LoyaltyData | null>(null);
  const [waitlistRequests, setWaitlistRequests] = useState<WaitlistRequest[]>([]);
  const [deletingWaitlistId, setDeletingWaitlistId] = useState<string | null>(null);
  const [waitlistActionError, setWaitlistActionError] = useState<string | null>(null);

  // Preferences State
  const [prefShape, setPrefShape] = useState<string>(clientProfile?.pref_shape || '');
  const [prefLength, setPrefLength] = useState<string>(clientProfile?.pref_length || '');
  const [prefColors, setPrefColors] = useState<string>(clientProfile?.pref_colors || '');
  const [allergies, setAllergies] = useState<string>(clientProfile?.allergies || '');
  const [prefNotes, setPrefNotes] = useState<string>(clientProfile?.pref_notes || '');
  const [isSavingPref, setIsSavingPref] = useState(false);
  const [prefSuccess, setPrefSuccess] = useState(false);
  const [prefError, setPrefError] = useState<string | null>(null);

  // Appointments & Data
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [referral, setReferral] = useState<ReferralData | null>(null);
  const [giftCerts, setGiftCerts] = useState<GiftCertificate[]>([]);
  const [availablePackages, setAvailablePackages] = useState<Package[]>([]);
  const [myPackages, setMyPackages] = useState<ClientPackage[]>([]);
  const [servicesMap, setServicesMap] = useState<Record<string, Service>>({});

  // Referral Action State
  const [friendCodeInput, setFriendCodeInput] = useState('');
  const [showFriendCodeForm, setShowFriendCodeForm] = useState(false);
  const [applyReferralError, setApplyReferralError] = useState<string | null>(null);
  const [applyReferralSuccess, setApplyReferralSuccess] = useState<string | null>(null);
  const [isApplyingRef, setIsApplyingRef] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);

  // Gift Certificate Modals State
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [showCheckGiftModal, setShowCheckGiftModal] = useState(false);
  const [giftAmountChoice, setGiftAmountChoice] = useState<number>(300000);
  const [customGiftAmount, setCustomGiftAmount] = useState<string>('');
  const [giftRecipientName, setGiftRecipientName] = useState('');
  const [giftRecipientPhone, setGiftRecipientPhone] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [giftSubmitError, setGiftSubmitError] = useState<string | null>(null);
  const [giftSubmitSuccess, setGiftSubmitSuccess] = useState<string | null>(null);
  const [isSubmittingGift, setIsSubmittingGift] = useState(false);

  // Check Gift Balance State
  const [checkGiftCodeInput, setCheckGiftCodeInput] = useState('');
  const [checkGiftResult, setCheckGiftResult] = useState<{ balance: number; valid_until?: string | null } | null>(null);
  const [checkGiftError, setCheckGiftError] = useState<string | null>(null);
  const [isCheckingGift, setIsCheckingGift] = useState(false);

  // Package Action State
  const [packageActionError, setPackageActionError] = useState<string | null>(null);
  const [packageActionSuccess, setPackageActionSuccess] = useState<string | null>(null);
  const [loadingPackageId, setLoadingPackageId] = useState<string | null>(null);

  // Load avatar signed URL when photo_path changes
  useEffect(() => {
    if (clientProfile?.photo_path) {
      getClientAvatarSignedUrl(clientProfile.photo_path).then(setAvatarSignedUrl);
    } else {
      setAvatarSignedUrl(null);
    }
  }, [clientProfile?.photo_path]);

  // Load user data
  const loadUserData = async () => {
    if (!isAuthenticated || !clientProfile?.id) return;

    try {
      const [appts, refRes, certs, pkgs, clientPkgs, activeSrvs, loyRes, waitlist] = await Promise.all([
        fetchMyAppointments(),
        getMyReferral(),
        fetchMyGiftCertificates(clientProfile.id),
        fetchAvailablePackages(),
        fetchMyPackages(clientProfile.id),
        fetchActiveServices(),
        getMyLoyalty(),
        fetchMyWaitlistRequests(language),
      ]);

      setAppointments(appts);
      if (refRes.referral) setReferral(refRes.referral);
      setGiftCerts(certs);
      setAvailablePackages(pkgs);
      setMyPackages(clientPkgs);
      if (loyRes.loyalty) setLoyalty(loyRes.loyalty);
      setWaitlistRequests(waitlist);

      const sMap: Record<string, Service> = {};
      activeSrvs.forEach((s) => {
        sMap[s.id] = s;
      });
      setServicesMap(sMap);
    } catch (e) {
      console.warn('Error loading user profile data:', e);
    }
  };

  useEffect(() => {
    if (openGift && isAuthenticated) {
      setShowGiftModal(true);
      onGiftOpened?.();
    }
  }, [openGift, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      loadUserData();
    } else {
      setAppointments([]);
      setReferral(null);
      setGiftCerts([]);
      setMyPackages([]);
      setLoyalty(null);
      setWaitlistRequests([]);
    }
  }, [isAuthenticated, clientProfile?.id, language]);

  // Realtime subscription for loyalty
  useEffect(() => {
    if (!isAuthenticated) return;
    const unsubscribe = subscribeToLoyaltyChanges(() => {
      loadUserData();
    });
    return () => unsubscribe();
  }, [isAuthenticated]);

  useEffect(() => {
    if (clientProfile) {
      setFirstName(clientProfile.first_name || '');
      setLastName(clientProfile.last_name || '');
      setBirthDate(clientProfile.birth_date || '');
      setTelegramId(clientProfile.telegram_id || '');

      setPrefShape(clientProfile.pref_shape || '');
      setPrefLength(clientProfile.pref_length || '');
      setPrefColors(clientProfile.pref_colors || '');
      setAllergies(clientProfile.allergies || '');
      setPrefNotes(clientProfile.pref_notes || '');
    }
  }, [clientProfile]);

  const completedCount = appointments.filter((a) => a.status === 'completed').length;
  const upcomingCount = appointments.filter((a) => a.status === 'new' || a.status === 'confirmed').length;

  const formatWaitlistDate = (dateStr: string) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}.${parts[1]}.${parts[0]}`;
    }
    return dateStr;
  };

  const handleDeleteWaitlist = async (id: string) => {
    setDeletingWaitlistId(id);
    setWaitlistActionError(null);
    const res = await cancelMyWaitlist(id);
    setDeletingWaitlistId(null);
    if (res.success) {
      loadUserData();
    } else {
      setWaitlistActionError(res.error ? parseSupabaseError(res.error, language) : t.genericError);
    }
  };

  const handleSelectAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    e.target.value = ''; // Reset so the same file can be selected again
    setAvatarError(null);

    if (!file.type.startsWith('image/')) {
      setAvatarError(t.photoUploadFailed);
      return;
    }
    // Исходное фото открывается в редакторе (AvatarEditor): сдвиг, масштаб, поворот.
    if (avatarCropPreviewUrl) URL.revokeObjectURL(avatarCropPreviewUrl);
    setAvatarCropPreviewUrl(URL.createObjectURL(file));
    setAvatarMenuOpen(false);
  };

  const handleCancelAvatarCrop = () => {
    if (avatarCropPreviewUrl) {
      URL.revokeObjectURL(avatarCropPreviewUrl);
    }
    avatarExportRef.current = null;
    setAvatarCropPreviewUrl(null);
    setAvatarError(null);
  };

  const handleSaveAvatar = async () => {
    if (!avatarExportRef.current || !user?.id) return;
    setIsUploadingAvatar(true);
    setAvatarError(null);

    const avatarBlob = await avatarExportRef.current();
    if (!avatarBlob) {
      setAvatarError(t.photoUploadFailed);
      setIsUploadingAvatar(false);
      return;
    }

    const oldPath = clientProfile?.photo_path;
    const newPath = `${user.id}/${crypto.randomUUID()}.jpg`;

    try {
      const { error: uploadErr } = await supabase.storage
        .from('client-avatars')
        .upload(newPath, avatarBlob, { contentType: 'image/jpeg', upsert: false });

      if (uploadErr) {
        setAvatarError(parseSupabaseError(uploadErr, language));
        setIsUploadingAvatar(false);
        return;
      }

      const setRes = await setMyClientPhoto(newPath);
      if (!setRes.success) {
        await supabase.storage.from('client-avatars').remove([newPath]);
        setAvatarError(setRes.error || t.genericError);
        setIsUploadingAvatar(false);
        return;
      }

      if (oldPath) {
        await supabase.storage.from('client-avatars').remove([oldPath]);
      }

      if (avatarCropPreviewUrl) {
        URL.revokeObjectURL(avatarCropPreviewUrl);
      }
      avatarExportRef.current = null;
      setAvatarCropPreviewUrl(null);
      setAvatarError(null);
      setIsUploadingAvatar(false);
      refreshProfile();
      loadUserData();
    } catch (err: any) {
      setAvatarError(parseSupabaseError(err, language));
      setIsUploadingAvatar(false);
    }
  };

  const handleDeleteAvatar = async () => {
    if (!clientProfile?.photo_path) return;
    setAvatarError(null);
    const oldPath = clientProfile.photo_path;
    const res = await setMyClientPhoto(null);
    if (res.success) {
      await supabase.storage.from('client-avatars').remove([oldPath]);
      setAvatarMenuOpen(false);
      refreshProfile();
      loadUserData();
    } else {
      setAvatarError(res.error || t.genericError);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!clientProfile?.birth_date && birthDate.trim()) {
      const confirmed = window.confirm(t.birthDateConfirmPrompt);
      if (!confirmed) return;
    }

    setIsSaving(true);
    setSaveError(null);

    const targetBirthDate = clientProfile?.birth_date 
      ? null
      : (birthDate.trim() || null);

    const result = await updateProfile({
      firstName: firstName.trim(),
      lastName: lastName.trim() || undefined,
      birthDate: targetBirthDate,
      telegramId: telegramId.trim() || undefined,
    });
    setIsSaving(false);
    if (result.success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } else {
      setSaveError(result.error ? parseSupabaseError(result.error, language) : t.genericError);
    }
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingPref(true);
    setPrefError(null);

    const result = await setMyPreferences({
      shape: prefShape || null,
      length: prefLength || null,
      colors: prefColors.trim() || null,
      allergies: allergies.trim() || null,
      notes: prefNotes.trim() || null,
    });

    setIsSavingPref(false);
    if (result.success) {
      setPrefSuccess(true);
      refreshProfile();
      setTimeout(() => setPrefSuccess(false), 2500);
    } else {
      setPrefError(result.error || t.genericError);
    }
  };

  const handleCopyReferralCode = () => {
    if (!referral?.code) return;
    const refUrl = `${window.location.origin}/?ref=${referral.code}`;
    const shareText = t.shareMessageText('NailArtistry', referral.code, referral.new_percent || 10);
    const fullTextToCopy = `${shareText} ${refUrl}`;
    navigator.clipboard.writeText(fullTextToCopy);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const handleShareReferralCode = () => {
    if (!referral?.code) return;
    const refUrl = `${window.location.origin}/?ref=${referral.code}`;
    const shareText = t.shareMessageText('NailArtistry', referral.code, referral.new_percent || 10);
    const fullTextToCopy = `${shareText} ${refUrl}`;

    if (navigator.share) {
      navigator.share({
        title: 'NailArtistry',
        text: shareText,
        url: refUrl,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(fullTextToCopy);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    }
  };

  const handleApplyReferralCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendCodeInput.trim()) return;
    setIsApplyingRef(true);
    setApplyReferralError(null);
    setApplyReferralSuccess(null);

    const result = await applyReferralCode(friendCodeInput);
    setIsApplyingRef(false);
    if (result.success) {
      setApplyReferralSuccess(t.referralCodeAppliedToast(referral?.new_percent || 10));
      setFriendCodeInput('');
      setShowFriendCodeForm(false);
      loadUserData();
    } else {
      setApplyReferralError(result.error ? parseSupabaseError(result.error, language) : t.genericError);
    }
  };

  const handleRequestGift = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingGift(true);
    setGiftSubmitError(null);
    setGiftSubmitSuccess(null);

    const amount = giftAmountChoice === 0 ? Number(customGiftAmount) : giftAmountChoice;
    if (!amount || amount < 50000) {
      setGiftSubmitError(t.giftAmountInvalid);
      setIsSubmittingGift(false);
      return;
    }

    const result = await requestGiftCertificate({
      amount,
      recipientName: giftRecipientName,
      recipientPhone: giftRecipientPhone,
      message: giftMessage,
    });

    setIsSubmittingGift(false);
    if (result.success) {
      setGiftSubmitSuccess(t.requestGiftSuccessNotice);
      setTimeout(() => {
        setShowGiftModal(false);
        setGiftSubmitSuccess(null);
        setGiftRecipientName('');
        setGiftRecipientPhone('');
        setGiftMessage('');
      }, 3000);
      loadUserData();
    } else {
      setGiftSubmitError(result.error ? parseSupabaseError(result.error, language) : t.genericError);
    }
  };

  const handleCancelGift = async (id: string) => {
    const res = await cancelMyGiftRequest(id);
    if (res.success) {
      loadUserData();
    }
  };

  const handleCheckGift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkGiftCodeInput.trim()) return;
    setIsCheckingGift(true);
    setCheckGiftError(null);
    setCheckGiftResult(null);

    const res = await checkGiftCertificate(checkGiftCodeInput);
    setIsCheckingGift(false);
    if (res.error) {
      setCheckGiftError(parseSupabaseError(res.error, language));
    } else {
      setCheckGiftResult({
        balance: res.balance,
        valid_until: res.valid_until,
      });
    }
  };

  const handleRequestPackage = async (pkgId: string) => {
    setLoadingPackageId(pkgId);
    setPackageActionError(null);
    setPackageActionSuccess(null);

    const res = await requestPackage(pkgId);
    setLoadingPackageId(null);
    if (res.success) {
      setPackageActionSuccess(t.requestPackageSuccessNotice);
      setTimeout(() => setPackageActionSuccess(null), 4000);
      loadUserData();
    } else {
      setPackageActionError(res.error ? parseSupabaseError(res.error, language) : t.genericError);
    }
  };

  const handleCancelPackage = async (id: string) => {
    const res = await cancelMyPackageRequest(id);
    if (res.success) {
      loadUserData();
    }
  };

  // Shapes & Lengths definition for chips
  const shapes = [
    { db: 'Квадрат', label: t.shapeSquare },
    { db: 'Мягкий квадрат', label: t.shapeSquoval },
    { db: 'Овал', label: t.shapeOval },
    { db: 'Миндаль', label: t.shapeAlmond },
    { db: 'Балерина', label: t.shapeBallerina },
    { db: 'Стилет', label: t.shapeStiletto },
    { db: 'Круглая', label: t.shapeRound },
  ];

  const lengths = [
    { db: 'Короткая', label: t.lengthShort },
    { db: 'Средняя', label: t.lengthMedium },
    { db: 'Длинная', label: t.lengthLong },
  ];

  return (
    <div className="py-8 max-w-4xl xl:max-w-5xl 2xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Top Profile Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-['Unbounded'] text-2xl sm:text-3xl lg:text-4xl font-bold text-[var(--text)]">
            {t.profileTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-2)] font-normal mt-1">
            {t.profileSubtitle}
          </p>
        </div>

        {isAuthenticated && (
          <button
            onClick={() => signOut()}
            className="px-4 py-2 rounded-full glass hover:border-rose-500/50 text-xs font-semibold text-rose-400 flex items-center gap-2 cursor-pointer transition-colors max-w-fit shadow-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.signOut}</span>
          </button>
        )}
      </div>

      {!isAuthenticated ? (
        <div className="max-w-md mx-auto py-6">
          <PhoneAuthForm />
        </div>
      ) : (
        <>
          {/* Luxury VIP Membership Card */}
          <div className="relative rounded-[32px] overflow-hidden glass p-6 sm:p-8 shadow-2xl border border-[var(--glass-edge-top)]">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--accent)] opacity-20 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col justify-between space-y-6 relative z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full neon flex items-center justify-center text-white font-['Unbounded'] font-bold text-sm shadow-md">
                    N
                  </div>
                  <span className="font-['Unbounded'] tracking-wide text-xs sm:text-sm font-bold uppercase text-[var(--text)]">
                    NailArtistry VIP
                  </span>
                </div>

                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full glass text-amber-300 text-xs font-semibold shadow-sm">
                  <Crown className="w-3.5 h-3.5 fill-amber-300" />
                  <span>Member Card</span>
                </div>
              </div>

              {/* Avatar + User Info */}
              <div className="flex items-center gap-4">
                <div className="relative group shrink-0">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden glass border-2 border-[var(--accent)]/50 flex items-center justify-center text-2xl font-bold text-white shadow-xl bg-black/20">
                    {avatarSignedUrl ? (
                      <img src={avatarSignedUrl} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      clientProfile?.first_name ? clientProfile.first_name[0].toUpperCase() : 'N'
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setAvatarMenuOpen(!avatarMenuOpen)}
                    className="absolute -bottom-1 -right-1 p-2 rounded-full neon text-white shadow-lg cursor-pointer hover:scale-110 transition-transform"
                    title={t.avatarChangePhoto}
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>

                  {/* Camera Menu */}
                  {avatarMenuOpen && (
                    <div className="absolute top-full left-0 mt-2 z-30 w-48 glass rounded-2xl p-2 shadow-2xl border border-[var(--glass-edge-top)] space-y-1">
                      <label className="flex items-center gap-2 px-3 py-2 rounded-xl glass hover:bg-white/10 text-xs font-semibold text-[var(--text)] cursor-pointer">
                        <Upload className="w-4 h-4 text-[var(--accent)]" />
                        <span>{t.avatarChooseFile}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleSelectAvatarFile}
                          className="hidden"
                        />
                      </label>

                      <label className="flex items-center gap-2 px-3 py-2 rounded-xl glass hover:bg-white/10 text-xs font-semibold text-[var(--text)] cursor-pointer">
                        <Camera className="w-4 h-4 text-[var(--accent-hi)]" />
                        <span>{t.avatarTakePhoto}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          capture="user"
                          onChange={handleSelectAvatarFile}
                          className="hidden"
                        />
                      </label>

                      {clientProfile?.photo_path && (
                        <button
                          type="button"
                          onClick={handleDeleteAvatar}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl glass hover:bg-rose-500/20 text-xs font-semibold text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>{t.avatarDeletePhoto}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block mb-0.5 font-semibold">
                    {t.cardHolderLabel}
                  </span>
                  <h3 className="font-['Unbounded'] text-lg sm:text-xl font-bold text-[var(--text)] tracking-wide">
                    {clientProfile?.first_name || t.studioGuestLabel} {clientProfile?.last_name || ''}
                  </h3>
                  <span className="text-xs font-mono text-[var(--text-2)]">
                    {formatPhoneDisplay(clientProfile?.phone)}
                  </span>
                  {avatarError && (
                    <p className="text-xs text-rose-400 mt-2 p-2 rounded-xl glass border border-rose-500/40">
                      {avatarError}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--glass-edge-bottom)] text-xs text-[var(--text-muted)]">
                <span>{t.vipCardServiceLabel}</span>
                <span className="font-mono text-[11px]">ID: {clientProfile?.id ? clientProfile.id.slice(0, 10) : ''}</span>
              </div>
            </div>
          </div>

          {/* Stats Summary */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl glass text-center shadow-sm">
              <span className="text-xs text-[var(--text-muted)] block mb-1 font-medium">{t.tabUpcoming}</span>
              <span className="font-['Unbounded'] text-xl sm:text-2xl font-bold text-[var(--accent-hi)] font-mono tabular-nums">
                {upcomingCount}
              </span>
            </div>
            <div className="p-4 rounded-2xl glass text-center shadow-sm">
              <span className="text-xs text-[var(--text-muted)] block mb-1 font-medium">{t.tabCompleted}</span>
              <span className="font-['Unbounded'] text-xl sm:text-2xl font-bold text-[var(--text)] font-mono tabular-nums">
                {completedCount}
              </span>
            </div>
          </div>

          {/* Loyalty Program Card ("Бонусы за визиты") */}
          {loyalty?.enabled && (
            <div className="p-6 sm:p-8 rounded-3xl glass shadow-lg space-y-4 border border-amber-500/30 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0">
                    <Crown className="w-5 h-5 fill-amber-300" />
                  </div>
                  <div>
                    <h3 className="font-['Unbounded'] text-base sm:text-lg font-bold text-[var(--text)]">
                      {t.loyaltyTitle}
                    </h3>
                    <p className="text-xs text-[var(--text-2)] mt-0.5">
                      {t.loyaltyEveryPercent(loyalty.every, loyalty.percent)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Progress Dots */}
              <div className="p-4 rounded-2xl glass border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--text-muted)] font-medium">{t.loyaltyVisitsProgress}</span>
                  <span className="text-xs font-mono font-bold text-amber-300">
                    {loyalty.visits % loyalty.every} / {loyalty.every}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {Array.from({ length: loyalty.every }).map((_, idx) => {
                    const currentPos = loyalty.visits % loyalty.every;
                    const filled = idx < currentPos;
                    return (
                      <div
                        key={idx}
                        className={`flex-1 h-3 rounded-full transition-all ${
                          filled
                            ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                            : 'glass border border-white/10'
                        }`}
                      />
                    );
                  })}
                </div>

                <p className="text-xs text-amber-300 font-semibold pt-1">
                  {loyalty.visits_until_discount === 1
                    ? t.loyaltyNextDiscount
                    : t.loyaltyVisitsLeft(loyalty.visits_until_discount)}
                </p>
              </div>
            </div>
          )}

          {/* Waitlist Requests Card ("Лист ожидания") */}
          {waitlistRequests.length > 0 && (
            <div className="p-6 sm:p-8 rounded-3xl glass shadow-lg space-y-4 border border-blue-500/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-300 shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-['Unbounded'] text-base sm:text-lg font-bold text-[var(--text)]">
                    {t.waitlistProfileTitle}
                  </h3>
                  <p className="text-xs text-[var(--text-2)] mt-0.5">
                    {t.waitlistProfileSub}
                  </p>
                </div>
              </div>

              {waitlistActionError && (
                <p className="text-xs text-rose-400 p-2.5 rounded-xl glass border border-rose-500/40">
                  {waitlistActionError}
                </p>
              )}

              <div className="space-y-3">
                {waitlistRequests.map((req) => {
                  const isNotified = req.status === 'NOTIFIED';
                  let windowLabel = t.waitlistTimeAny;
                  if (req.time_from === '08:00:00') windowLabel = t.waitlistTimeMorning;
                  if (req.time_from === '12:00:00') windowLabel = t.waitlistTimeDay;
                  if (req.time_from === '17:00:00') windowLabel = t.waitlistTimeEvening;

                  const srv = servicesMap[req.service_id];
                  const serviceDisplayName = (srv ? pickLang(language, srv.name, srv.name_uz, srv.name_en) : req.service_name) || t.waitlistServiceFallback;
                  const masterDisplayName = req.master_name || t.anyMaster;

                  return (
                    <div
                      key={req.id}
                      className={`p-4 rounded-2xl glass border ${
                        isNotified ? 'border-emerald-500/60 bg-emerald-950/20' : 'border-white/10'
                      } flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
                    >
                      <div className="space-y-1">
                        {isNotified && (
                          <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 inline-flex items-center gap-1 mb-1">
                            <Bell className="w-3 h-3 text-emerald-300" />
                            <span>{t.waitlistNotifiedBadge}</span>
                          </span>
                        )}

                        <h4 className="font-['Unbounded'] text-xs sm:text-sm font-bold text-[var(--text)]">
                          {serviceDisplayName}
                        </h4>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-2)]">
                          <span>{masterDisplayName}</span>
                          <span>·</span>
                          <span className="font-mono text-[var(--text)]">{formatWaitlistDate(req.desired_date)}</span>
                          <span>·</span>
                          <span>{windowLabel}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {isNotified && srv && (
                          <button
                            type="button"
                            onClick={() => openBookingModal(srv, undefined, req.desired_date)}
                            className="px-4 py-2 rounded-xl neon text-white text-xs font-semibold shadow-md flex items-center gap-1.5 cursor-pointer"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{t.waitlistBookNowBtn}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={deletingWaitlistId === req.id}
                          onClick={() => handleDeleteWaitlist(req.id)}
                          className="px-3.5 py-2 rounded-xl glass hover:border-rose-500/50 text-rose-400 text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>{t.waitlistDeleteBtn}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Edit Profile Form */}
          <div className="p-6 sm:p-8 rounded-3xl glass shadow-lg space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-['Unbounded'] text-lg font-bold text-[var(--text)]">
                {t.editProfile}
              </h3>
              {saveSuccess && (
                <span className="text-xs text-emerald-400 flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.savedSuccessfully}</span>
                </span>
              )}
            </div>

            {saveError && (
              <div className="p-3 rounded-2xl glass border border-rose-500 text-xs text-rose-300">
                {saveError}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                    {t.firstName} *
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full glass rounded-2xl py-3 px-4 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                    {t.lastName}
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full glass rounded-2xl py-3 px-4 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5 flex items-center justify-between">
                    <span>{t.phoneNumber} (логин)</span>
                    <span className="text-[10px] text-[var(--text-muted)]">Только для чтения</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[var(--text-muted)] absolute top-3.5 left-3.5" />
                    <input
                      type="text"
                      readOnly
                      disabled
                      value={formatPhoneDisplay(clientProfile?.phone)}
                      className="w-full glass text-[var(--text-muted)] rounded-2xl py-3 pl-10 pr-4 text-xs font-mono cursor-not-allowed select-none opacity-70"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                    {t.telegramLabel}
                  </label>
                  <div className="relative">
                    <TelegramIcon className="w-4 h-4 text-[var(--text-muted)] absolute top-3.5 left-3.5" />
                    <input
                      type="text"
                      value={telegramId}
                      onChange={(e) => setTelegramId(e.target.value)}
                      placeholder="@username"
                      className="w-full glass rounded-2xl py-3 pl-10 pr-4 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5 flex items-center justify-between">
                  <span>{t.birthDateLabel}</span>
                  <span className="text-[10px] text-[var(--accent-hi)] font-normal">
                    {clientProfile?.birth_date ? t.birthDateReadOnlyHint : t.birthDateOnceNotice}
                  </span>
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[var(--text-muted)] absolute top-3.5 left-3.5" />
                  <input
                    type="date"
                    disabled={Boolean(clientProfile?.birth_date)}
                    readOnly={Boolean(clientProfile?.birth_date)}
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className={`w-full glass rounded-2xl py-3 pl-10 pr-4 text-xs ${
                      clientProfile?.birth_date
                        ? 'text-[var(--text-muted)] cursor-not-allowed select-none opacity-70'
                        : 'text-[var(--text)] focus:outline-none focus:border-[var(--accent)]'
                    }`}
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-full neon text-white text-xs font-semibold shadow-md flex items-center gap-2 cursor-pointer transition-all active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? t.loading : t.saveChanges}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Section 1: Client Preferences Card ("Мои предпочтения") */}
          <div className="p-6 sm:p-8 rounded-3xl glass shadow-lg space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-[var(--accent)]" />
                <h3 className="font-['Unbounded'] text-lg font-bold text-[var(--text)]">
                  {t.myPreferencesTitle}
                </h3>
              </div>
              {prefSuccess && (
                <span className="text-xs text-emerald-400 flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.preferencesSavedToast}</span>
                </span>
              )}
            </div>

            {prefError && (
              <div className="p-3 rounded-2xl glass border border-rose-500 text-xs text-rose-300">
                {prefError}
              </div>
            )}

            <form onSubmit={handleSavePreferences} className="space-y-5">
              {/* Nail Shape */}
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-2">
                  {t.shapeLabel}
                </label>
                <div className="flex flex-wrap gap-2">
                  {shapes.map((item) => {
                    const isSelected = prefShape === item.db;
                    return (
                      <button
                        type="button"
                        key={item.db}
                        onClick={() => setPrefShape(isSelected ? '' : item.db)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                          isSelected
                            ? 'neon text-white border-transparent shadow-md'
                            : 'glass border-[var(--glass-edge-top)] text-[var(--text)] hover:border-[var(--accent)]/50'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Nail Length */}
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-2">
                  {t.lengthLabel}
                </label>
                <div className="flex flex-wrap gap-2">
                  {lengths.map((item) => {
                    const isSelected = prefLength === item.db;
                    return (
                      <button
                        type="button"
                        key={item.db}
                        onClick={() => setPrefLength(isSelected ? '' : item.db)}
                        className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                          isSelected
                            ? 'neon text-white border-transparent shadow-md'
                            : 'glass border-[var(--glass-edge-top)] text-[var(--text)] hover:border-[var(--accent)]/50'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Text Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                    {t.colorsLabel}
                  </label>
                  <input
                    type="text"
                    value={prefColors}
                    onChange={(e) => setPrefColors(e.target.value)}
                    placeholder="Пастельные, нюд, бордо, френч..."
                    className="w-full glass rounded-2xl py-3 px-4 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                    {t.allergiesLabel}
                  </label>
                  <input
                    type="text"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                    placeholder="Чувствительная кутикула, аллергия на акрил..."
                    className="w-full glass rounded-2xl py-3 px-4 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                  {t.notesLabel}
                </label>
                <textarea
                  value={prefNotes}
                  onChange={(e) => setPrefNotes(e.target.value)}
                  rows={2}
                  placeholder="Люблю пить тихий чай, тихая атмосфера, тонкое покрытие..."
                  className="w-full glass rounded-2xl p-3.5 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={isSavingPref}
                  className="px-6 py-2.5 rounded-full neon text-white text-xs font-semibold shadow-md flex items-center gap-2 cursor-pointer transition-all active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingPref ? t.loading : t.savePreferencesBtn}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Section 3: Referral Program Card ("Приведи подругу") */}
          {referral?.enabled && (
            <div className="p-6 sm:p-8 rounded-3xl glass shadow-lg space-y-5 border border-[var(--accent)]/30 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-[var(--accent)]/15 rounded-full blur-2xl pointer-events-none" />

              <div className="flex items-center gap-3 relative z-10">
                <div className="w-10 h-10 rounded-2xl neon flex items-center justify-center text-white shrink-0 shadow-md">
                  <Heart className="w-5 h-5 fill-white" />
                </div>
                <div>
                  <h3 className="font-['Unbounded'] text-lg font-bold text-[var(--text)]">
                    {t.referralCardTitle}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {t.referralCardText(referral.new_percent, referral.inviter_percent)}
                  </p>
                </div>
              </div>

              {/* Status Notifications */}
              {referral.welcome_available && referral.referred_by_name && (
                <div className="p-3.5 rounded-2xl glass border border-emerald-500/40 text-xs text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{t.welcomeAvailableLabel(referral.referred_by_name, referral.new_percent)}</span>
                </div>
              )}

              {referral.rewards_available > 0 && (
                <div className="p-3.5 rounded-2xl glass border border-amber-500/40 text-xs text-amber-300 flex items-center gap-2">
                  <Crown className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>{t.rewardsAvailableLabel(referral.inviter_percent)}</span>
                </div>
              )}

              {/* Code Box */}
              {referral.code && (
                <div className="p-4 rounded-2xl glass border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)] block mb-0.5">
                      Ваш промокод:
                    </span>
                    <span className="font-['Unbounded'] text-xl font-bold tracking-widest text-[var(--accent-hi)] font-mono">
                      {referral.code}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={handleCopyReferralCode}
                      className="flex-1 sm:flex-none px-4 py-2 rounded-xl glass hover:border-[var(--accent)] text-xs font-semibold text-[var(--text)] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      {codeCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-[var(--accent)]" />}
                      <span>{codeCopied ? 'Скопировано!' : t.copyCodeBtn}</span>
                    </button>

                    <button
                      onClick={handleShareReferralCode}
                      className="flex-1 sm:flex-none px-4 py-2 rounded-xl neon text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>{t.shareCodeBtn}</span>
                    </button>
                  </div>
                </div>
              )}

              {referral.invited_count > 0 && (
                <p className="text-xs text-[var(--text-muted)] font-medium">
                  {t.invitedCountLabel(referral.invited_count)}
                </p>
              )}

              {/* Enter friend code form */}
              {referral.can_apply_code && (
                <div className="pt-2 border-t border-[var(--glass-edge-bottom)]">
                  {!showFriendCodeForm ? (
                    <button
                      onClick={() => setShowFriendCodeForm(true)}
                      className="text-xs text-[var(--accent)] hover:underline font-semibold cursor-pointer"
                    >
                      {t.haveReferralCodeLink}
                    </button>
                  ) : (
                    <form onSubmit={handleApplyReferralCode} className="space-y-3">
                      {applyReferralError && (
                        <p className="text-xs text-rose-400">{applyReferralError}</p>
                      )}
                      {applyReferralSuccess && (
                        <p className="text-xs text-emerald-400">{applyReferralSuccess}</p>
                      )}

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={friendCodeInput}
                          onChange={(e) => setFriendCodeInput(e.target.value.toUpperCase())}
                          placeholder={t.referralCodePlaceholder}
                          className="flex-1 glass rounded-2xl py-2.5 px-4 text-xs font-mono text-[var(--text)] uppercase focus:outline-none focus:border-[var(--accent)]"
                        />
                        <button
                          type="submit"
                          disabled={isApplyingRef || !friendCodeInput.trim()}
                          className="px-4 py-2.5 rounded-2xl neon text-white text-xs font-semibold cursor-pointer transition-all disabled:opacity-50"
                        >
                          {isApplyingRef ? t.loading : t.applyReferralCodeBtn}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Section 4: Gift Certificates ("Подарочные сертификаты") */}
          <div className="p-6 sm:p-8 rounded-3xl glass shadow-lg space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Gift className="w-5 h-5 text-[var(--accent)]" />
                <h3 className="font-['Unbounded'] text-lg font-bold text-[var(--text)]">
                  {t.giftCertificatesTitle}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowCheckGiftModal(true)}
                  className="px-3.5 py-2 rounded-2xl glass hover:border-[var(--accent)] text-xs font-medium text-[var(--text)] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>{t.checkGiftBalanceBtn}</span>
                </button>

                <button
                  onClick={() => setShowGiftModal(true)}
                  className="px-4 py-2 rounded-2xl neon text-white text-xs font-semibold shadow-md flex items-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>{t.buyGiftCertificateBtn}</span>
                </button>
              </div>
            </div>

            {/* List of user certificates */}
            {giftCerts.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] italic">
                У вас пока нет подарочных сертификатов. Порадуйте себя или близких!
              </p>
            ) : (
              <div className="space-y-3">
                {giftCerts
                  .filter((g) => g.status !== 'CANCELLED')
                  .map((cert) => {
                    const isPending = cert.status === 'PENDING_PAYMENT';
                    const isActive = cert.status === 'ACTIVE';
                    return (
                      <div
                        key={cert.id}
                        className={`p-4 rounded-2xl glass border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          isActive
                            ? 'border-[var(--accent)]/40'
                            : 'border-white/10 opacity-80'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-['Unbounded'] text-sm font-bold text-[var(--text)] font-mono">
                              {cert.amount.toLocaleString('ru-RU')} сум
                            </span>
                            <span
                              className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                                isPending
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                  : isActive
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-white/10 text-[var(--text-muted)]'
                              }`}
                            >
                              {isPending
                                ? t.giftPendingStatus
                                : isActive
                                ? t.giftActiveStatus
                                : cert.status === 'USED'
                                ? t.giftUsedStatus
                                : t.giftExpiredStatus}
                            </span>
                          </div>

                          {cert.recipient_name && (
                            <p className="text-xs text-[var(--text-2)]">
                              Для: <span className="font-semibold">{cert.recipient_name}</span>
                            </p>
                          )}

                          {cert.valid_until && (
                            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                              Действителен до: {cert.valid_until.slice(0, 10)}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          {isActive && cert.code && (
                            <div className="flex items-center gap-2 glass px-3 py-1.5 rounded-xl border border-[var(--accent)]/40 font-mono text-xs text-[var(--accent-hi)] font-bold">
                              <span>{cert.code}</span>
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(cert.code!);
                                }}
                                className="text-[var(--text-muted)] hover:text-white cursor-pointer ml-1"
                                title="Скопировать код"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}

                          {isPending && (
                            <button
                              onClick={() => handleCancelGift(cert.id)}
                              className="px-3 py-1.5 rounded-xl glass hover:border-rose-500/50 text-[11px] font-semibold text-rose-400 cursor-pointer transition-colors"
                            >
                              {t.cancelGiftRequestBtn}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Section 5: Subscriptions & Packages ("Абонементы") */}
          <div className="p-6 sm:p-8 rounded-3xl glass shadow-lg space-y-6">
            <div className="flex items-center gap-3">
              <PackageIcon className="w-5 h-5 text-[var(--accent)]" />
              <h3 className="font-['Unbounded'] text-lg font-bold text-[var(--text)]">
                {t.packagesTitle}
              </h3>
            </div>

            {packageActionError && (
              <div className="p-3 rounded-2xl glass border border-rose-500 text-xs text-rose-300">
                {packageActionError}
              </div>
            )}

            {packageActionSuccess && (
              <div className="p-3 rounded-2xl glass border border-emerald-500 text-xs text-emerald-300">
                {packageActionSuccess}
              </div>
            )}

            {/* My Active/Pending Packages */}
            {myPackages.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.myPackagesTitle}
                </h4>
                {myPackages.map((cp) => {
                  const isPending = cp.status === 'PENDING_PAYMENT';
                  const isActive = cp.status === 'ACTIVE';
                  const pkgName = language === 'uz' ? (cp.package_name_uz || cp.package_name) : language === 'en' ? (cp.package_name_en || cp.package_name) : cp.package_name;
                  return (
                    <div
                      key={cp.id}
                      className="p-4 rounded-2xl glass border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-xs text-[var(--text)]">{pkgName}</span>
                          <span
                            className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                              isPending
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : isActive
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-white/10 text-[var(--text-muted)]'
                            }`}
                          >
                            {isPending
                              ? t.giftPendingStatus
                              : isActive
                              ? t.giftActiveStatus
                              : cp.status}
                          </span>
                        </div>

                        <p className="text-xs text-[var(--text-2)] font-medium">
                          {t.packageRemainingVisits(cp.visits_left, cp.visits_total)}
                        </p>

                        {cp.valid_until && (
                          <p className="text-[11px] text-[var(--text-muted)]">
                            Действителен до: {cp.valid_until.slice(0, 10)}
                          </p>
                        )}
                      </div>

                      {isPending && (
                        <button
                          onClick={() => handleCancelPackage(cp.id)}
                          className="px-3 py-1.5 rounded-xl glass hover:border-rose-500/50 text-[11px] font-semibold text-rose-400 cursor-pointer transition-colors"
                        >
                          {t.cancelPackageRequestBtn}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Available Packages */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Доступные предложения
              </h4>

              {availablePackages.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] italic">
                  Доступных абонементов пока нет
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {availablePackages.map((pkg) => {
                    const pkgName = language === 'uz' ? (pkg.name_uz || pkg.name) : language === 'en' ? (pkg.name_en || pkg.name) : pkg.name;
                    const pkgDesc = language === 'uz' ? (pkg.description_uz || pkg.description) : language === 'en' ? (pkg.description_en || pkg.description) : pkg.description;

                    // Calculate benefit if service price is known
                    const matchedService = servicesMap[pkg.service_id];
                    let benefitText: string | undefined = undefined;
                    if (matchedService && matchedService.price) {
                      const benefit = matchedService.price * pkg.visits_count - pkg.price;
                      if (benefit > 0) {
                        benefitText = `${benefit.toLocaleString('ru-RU')} сум`;
                      }
                    }

                    return (
                      <div
                        key={pkg.id}
                        className="p-5 rounded-2xl glass border border-white/10 flex flex-col justify-between space-y-4 hover:border-[var(--accent)]/50 transition-all"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <h5 className="font-['Unbounded'] text-xs sm:text-sm font-bold text-[var(--text)]">
                              {pkgName}
                            </h5>
                            <span className="font-['Unbounded'] text-sm font-bold text-[var(--accent-hi)] font-mono shrink-0">
                              {pkg.price.toLocaleString('ru-RU')} сум
                            </span>
                          </div>

                          {pkgDesc && (
                            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                              {pkgDesc}
                            </p>
                          )}

                          <p className="text-[11px] text-[var(--accent)] font-semibold pt-1">
                            {t.packageVisitsDays(pkg.visits_count, pkg.valid_days, benefitText)}
                          </p>
                        </div>

                        <button
                          onClick={() => handleRequestPackage(pkg.id)}
                          disabled={loadingPackageId === pkg.id}
                          className="w-full py-2.5 rounded-xl neon text-white text-xs font-semibold shadow-sm transition-transform active:scale-95 cursor-pointer disabled:opacity-50"
                        >
                          {loadingPackageId === pkg.id ? t.loading : t.requestPackageBtn}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Language Preferences Card */}
      <div className="p-6 rounded-3xl glass flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <Globe className="w-5 h-5 text-[var(--accent)]" />
          <div>
            <h4 className="text-sm font-semibold text-[var(--text)]">Язык интерфейса</h4>
            <p className="text-xs text-[var(--text-muted)]">Русский · O'zbekcha · English</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 glass p-1 rounded-full">
          {(['ru', 'uz', 'en'] as Language[]).map((l) => (
            <button
              key={l}
              onClick={() => setLanguage(l)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold uppercase transition-colors cursor-pointer ${
                language === l
                  ? 'neon text-white shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* MODAL: Request Gift Certificate */}
      {showGiftModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="glass-panel w-full max-w-lg p-6 sm:p-8 rounded-3xl space-y-5 border border-white/10 shadow-2xl relative">
            <button
              onClick={() => setShowGiftModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full glass hover:bg-white/10 text-[var(--text-muted)] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl neon flex items-center justify-center text-white shrink-0">
                <Gift className="w-5 h-5" />
              </div>
              <h3 className="font-['Unbounded'] text-base sm:text-lg font-bold text-[var(--text)]">
                {t.buyGiftCertificateBtn}
              </h3>
            </div>

            {giftSubmitError && (
              <p className="text-xs text-rose-400 p-3 rounded-2xl glass border border-rose-500/50">
                {giftSubmitError}
              </p>
            )}

            {giftSubmitSuccess ? (
              <p className="text-xs text-emerald-300 p-4 rounded-2xl glass border border-emerald-500/50 font-medium leading-relaxed">
                {giftSubmitSuccess}
              </p>
            ) : (
              <form onSubmit={handleRequestGift} className="space-y-4">
                {/* Amount Chips */}
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-2">
                    {t.giftAmountLabel}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
                    {[200000, 300000, 500000, 1000000].map((amt) => {
                      const isSelected = giftAmountChoice === amt;
                      return (
                        <button
                          type="button"
                          key={amt}
                          onClick={() => {
                            setGiftAmountChoice(amt);
                            setCustomGiftAmount('');
                          }}
                          className={`py-2 px-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer border ${
                            isSelected
                              ? 'neon text-white border-transparent shadow-md'
                              : 'glass text-[var(--text)] border-white/10 hover:border-[var(--accent)]'
                          }`}
                        >
                          {(amt / 1000).toFixed(0)}k сум
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setGiftAmountChoice(0)}
                    className={`w-full py-2 px-3 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
                      giftAmountChoice === 0
                        ? 'neon text-white border-transparent shadow-md'
                        : 'glass text-[var(--text-muted)] border-white/10 hover:border-[var(--accent)]'
                    }`}
                  >
                    {t.customAmountLabel}
                  </button>

                  {giftAmountChoice === 0 && (
                    <input
                      type="number"
                      min={50000}
                      step={10000}
                      value={customGiftAmount}
                      onChange={(e) => setCustomGiftAmount(e.target.value)}
                      placeholder="Введите сумму (от 50 000 сум)..."
                      className="w-full glass rounded-2xl py-2.5 px-4 text-xs font-mono text-[var(--text)] mt-2 focus:outline-none focus:border-[var(--accent)]"
                    />
                  )}
                </div>

                {/* Recipient Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                      {t.giftRecipientLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={giftRecipientName}
                      onChange={(e) => setGiftRecipientName(e.target.value)}
                      placeholder="Имя получателя"
                      className="w-full glass rounded-2xl py-2.5 px-4 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                      {t.giftPhoneLabel}
                    </label>
                    <input
                      type="tel"
                      value={giftRecipientPhone}
                      onChange={(e) => setGiftRecipientPhone(e.target.value)}
                      placeholder="+998 90 ..."
                      className="w-full glass rounded-2xl py-2.5 px-4 text-xs font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                    {t.giftMessageLabel}
                  </label>
                  <textarea
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    rows={2}
                    placeholder="Пару тёплых слов для получателя..."
                    className="w-full glass rounded-2xl p-3 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <p className="text-[11px] text-[var(--text-muted)] leading-normal pt-1">
                  Заявка будет создана со статусом «Ждёт оплату». Оплатите сертификат в студии — код появится в профиле.
                </p>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowGiftModal(false)}
                    className="px-4 py-2 rounded-2xl glass text-xs font-semibold text-[var(--text-muted)] hover:text-white cursor-pointer"
                  >
                    {t.confirmCancel}
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmittingGift}
                    className="px-6 py-2.5 rounded-2xl neon text-white text-xs font-semibold shadow-md cursor-pointer transition-transform active:scale-95"
                  >
                    {isSubmittingGift ? t.loading : t.buyGiftCertificateBtn}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL: Check Gift Certificate Balance */}
      {showCheckGiftModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="glass-panel w-full max-w-md p-6 sm:p-8 rounded-3xl space-y-5 border border-white/10 shadow-2xl relative">
            <button
              onClick={() => {
                setShowCheckGiftModal(false);
                setCheckGiftResult(null);
                setCheckGiftError(null);
                setCheckGiftCodeInput('');
              }}
              className="absolute top-4 right-4 p-2 rounded-full glass hover:bg-white/10 text-[var(--text-muted)] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <Search className="w-5 h-5 text-[var(--accent)]" />
              <h3 className="font-['Unbounded'] text-base sm:text-lg font-bold text-[var(--text)]">
                {t.checkGiftModalTitle}
              </h3>
            </div>

            <form onSubmit={handleCheckGift} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                  {t.giftCodeLabel}
                </label>
                <input
                  type="text"
                  required
                  value={checkGiftCodeInput}
                  onChange={(e) => setCheckGiftCodeInput(e.target.value.toUpperCase())}
                  placeholder="GIFT-XXXX-XXXX-XXXX"
                  className="w-full glass rounded-2xl py-3 px-4 text-xs font-mono font-bold uppercase text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              {checkGiftError && (
                <p className="text-xs text-rose-400 p-3 rounded-2xl glass border border-rose-500/50">
                  {checkGiftError}
                </p>
              )}

              {checkGiftResult && (
                <div className="p-4 rounded-2xl glass border border-emerald-500/50 space-y-1">
                  <p className="text-xs text-emerald-300 font-bold">
                    {t.giftBalanceResultText(
                      checkGiftResult.balance.toLocaleString('ru-RU'),
                      checkGiftResult.valid_until ? checkGiftResult.valid_until.slice(0, 10) : 'без ограничений'
                    )}
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="submit"
                  disabled={isCheckingGift || !checkGiftCodeInput.trim()}
                  className="px-6 py-2.5 rounded-2xl neon text-white text-xs font-semibold shadow-md cursor-pointer transition-transform active:scale-95 disabled:opacity-50"
                >
                  {isCheckingGift ? t.loading : t.checkGiftBalanceBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Avatar Crop / Preview */}
      {avatarCropPreviewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-panel w-full max-w-sm p-6 rounded-3xl space-y-5 border border-white/10 shadow-2xl text-center">
            <h3 className="font-['Unbounded'] text-base font-bold text-[var(--text)]">
              {t.avatarPreviewTitle}
            </h3>

            <AvatarEditor src={avatarCropPreviewUrl} onReady={handleAvatarEditorReady} />

            {avatarError && (
              <p className="text-xs text-rose-400 p-2.5 rounded-xl glass border border-rose-500/50">
                {avatarError}
              </p>
            )}

            <div className="flex gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={handleCancelAvatarCrop}
                className="flex-1 py-2.5 rounded-2xl glass text-xs font-semibold text-[var(--text-muted)] hover:text-white transition-colors cursor-pointer"
              >
                {t.avatarCancelBtn}
              </button>

              <button
                type="button"
                disabled={isUploadingAvatar}
                onClick={handleSaveAvatar}
                className="flex-1 py-2.5 rounded-2xl neon text-white text-xs font-semibold shadow-md cursor-pointer transition-transform active:scale-95 disabled:opacity-50"
              >
                {isUploadingAvatar ? t.loading : t.avatarSaveBtn}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
