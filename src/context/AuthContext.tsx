import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  supabase,
  fetchMyClientProfile,
  updateMyClientProfile,
  registerOrLinkClient,
  isSupabaseConfigured,
  telegramLogin,
} from '../lib/supabase';
import { requestTelegramContact, telegramInitData } from '../lib/telegram';
import { Client } from '../types/database';
import { parseSupabaseError } from '../lib/errorUtils';
import { normalizePhoneNumber } from '../lib/phoneUtils';

interface AuthContextType {
  user: any | null;
  clientProfile: Client | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signInWithPhone: (phone: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  signUpWithPhone: (params: {
    phone: string;
    pass: string;
    firstName: string;
    lastName?: string;
  }) => Promise<{ success: boolean; requiresLogin?: boolean; error?: string }>;
  /** Вход через Telegram (только внутри бота). При первом входе спрашивает номер в Telegram. */
  signInWithTelegram: () => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: {
    firstName: string;
    lastName?: string | null;
    birthDate?: string | null;
    telegramId?: string | null;
  }) => Promise<{ success: boolean; client?: Client; error?: string }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [clientProfile, setClientProfile] = useState<Client | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadProfile = async (authUser: any) => {
    if (!authUser) {
      setClientProfile(null);
      return;
    }

    try {
      let profile = await fetchMyClientProfile();
      if (!profile && authUser.phone) {
        // If row doesn't exist yet, call register_or_link_client with phone from user.phone
        const linkRes = await registerOrLinkClient({
          phone: authUser.phone,
          firstName: authUser.user_metadata?.first_name || authUser.user_metadata?.full_name || 'Гость',
          lastName: authUser.user_metadata?.last_name || null,
        });
        if (linkRes.success && linkRes.client) {
          profile = linkRes.client;
        } else {
          profile = await fetchMyClientProfile();
        }
      }
      setClientProfile(profile);
    } catch {
      setClientProfile(null);
    }
  };

  const refreshProfile = async () => {
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (currentUser) {
      await loadProfile(currentUser);
    } else {
      setClientProfile(null);
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    // 1. Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user);
      } else {
        setClientProfile(null);
        // Внутри бота салона: если Telegram-аккаунт уже связан — входим сами, без вопросов
        // (номер при первом входе спрашиваем только по кнопке «Войти через Telegram»).
        const initData = telegramInitData();
        if (initData) void telegramLogin(initData);
      }
      setIsLoading(false);
    }).catch(() => {
      setIsLoading(false);
    });

    // 2. Auth state changes listener
    // Rule: in onAuthStateChange do not await Supabase directly, wrap in setTimeout(..., 0), ignore TOKEN_REFRESHED.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'TOKEN_REFRESHED') {
        return;
      }
      setTimeout(() => {
        setUser(session?.user ?? null);
        if (session?.user) {
          loadProfile(session.user);
        } else {
          setClientProfile(null);
        }
        setIsLoading(false);
      }, 0);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signInWithPhone = async (phoneRaw: string, pass: string) => {
    if (!isSupabaseConfigured) {
      return { success: false, error: 'Сайт не подключён к серверу' };
    }
    const { normalized, error: normErr } = normalizePhoneNumber(phoneRaw);
    if (!normalized || normErr) {
      return { success: false, error: normErr || 'Введите номер в формате +998 XX XXX XX XX' };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        phone: normalized,
        password: pass,
      });

      if (error) {
        return { success: false, error: parseSupabaseError(error, 'Неверный номер телефона или пароль.') };
      }

      setUser(data.user);
      if (data.user) {
        await loadProfile(data.user);
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: parseSupabaseError(err, 'Ошибка при входе.') };
    }
  };

  const signUpWithPhone = async (params: {
    phone: string;
    pass: string;
    firstName: string;
    lastName?: string;
  }) => {
    if (!isSupabaseConfigured) {
      return { success: false, error: 'Сайт не подключён к серверу' };
    }
    const { normalized, error: normErr } = normalizePhoneNumber(params.phone);
    if (!normalized || normErr) {
      return { success: false, error: normErr || 'Введите номер в формате +998 XX XXX XX XX' };
    }
    if (!params.firstName.trim()) {
      return { success: false, error: 'Введите имя' };
    }
    if (params.pass.length < 6) {
      return { success: false, error: 'Пароль должен содержать не менее 6 символов' };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        phone: normalized,
        password: params.pass,
      });

      if (error) {
        return { success: false, error: parseSupabaseError(error, 'Ошибка при регистрации') };
      }

      if (data.session) {
        setUser(data.user);
        const linkRes = await registerOrLinkClient({
          phone: normalized,
          firstName: params.firstName.trim(),
          lastName: params.lastName ? params.lastName.trim() : null,
        });
        if (linkRes.success && linkRes.client) {
          setClientProfile(linkRes.client);
        } else {
          await loadProfile(data.user);
        }
        return { success: true };
      } else {
        return { success: true, requiresLogin: true };
      }
    } catch (err: any) {
      return { success: false, error: parseSupabaseError(err, 'Ошибка при регистрации') };
    }
  };

  const signInWithTelegram = async () => {
    const initData = telegramInitData();
    if (!initData) return { success: false, error: 'Откройте сайт через бота салона в Telegram' };
    let res = await telegramLogin(initData);
    if (res.needContact) {
      const contact = await requestTelegramContact();
      if (contact === null) return { success: false, error: 'Чтобы войти, поделитесь номером телефона в Telegram' };
      if (contact === 'unsupported') {
        return { success: false, error: 'Обновите Telegram или войдите по номеру и паролю' };
      }
      res = await telegramLogin(initData, contact);
    }
    if (!res.ok) return { success: false, error: 'Не удалось войти через Telegram. Попробуйте ещё раз или войдите по паролю' };
    const { data: { user: u } } = await supabase.auth.getUser();
    setUser(u);
    if (u) await loadProfile(u);
    return { success: true };
  };

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setClientProfile(null);
  };

  const updateProfile = async (updates: {
    firstName: string;
    lastName?: string | null;
    birthDate?: string | null;
    telegramId?: string | null;
  }) => {
    if (!user) {
      return { success: false, error: 'Необходимо авторизоваться для изменения профиля.' };
    }

    const result = await updateMyClientProfile(updates);
    if (result.success && result.client) {
      setClientProfile(result.client);
      return { success: true, client: result.client };
    }

    return { success: false, error: result.error || 'Не удалось сохранить профиль' };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        clientProfile,
        isAuthenticated: !!user,
        isLoading,
        signInWithPhone,
        signUpWithPhone,
        signInWithTelegram,
        signOut,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
