import React, { useState } from 'react';
import { Phone, Lock, User, AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isTelegramMiniApp } from '../../lib/telegram';

interface PhoneAuthFormProps {
  onSuccess?: () => void;
  defaultMode?: 'login' | 'signup';
}

export const PhoneAuthForm: React.FC<PhoneAuthFormProps> = ({
  onSuccess,
  defaultMode = 'login',
}) => {
  const { signInWithPhone, signUpWithPhone, signInWithTelegram } = useAuth();
  const inTelegram = isTelegramMiniApp();
  const [tgLoading, setTgLoading] = useState(false);

  const handleTelegram = async () => {
    setError(null);
    setTgLoading(true);
    const res = await signInWithTelegram();
    setTgLoading(false);
    if (res.success) onSuccess?.();
    else setError(res.error || 'Не удалось войти через Telegram');
  };
  const [mode, setMode] = useState<'login' | 'signup'>(defaultMode);
  const [phone, setPhone] = useState('+998 ');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    if (!val.startsWith('+998')) {
      const digits = val.replace(/\D/g, '');
      if (digits.startsWith('998')) {
        val = `+${digits}`;
      } else {
        val = `+998 ${digits}`;
      }
    }
    setPhone(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    if (mode === 'login') {
      const res = await signInWithPhone(phone, password);
      setLoading(false);
      if (res.success) {
        onSuccess?.();
      } else {
        setError(res.error || 'Ошибка входа');
      }
    } else {
      if (!firstName.trim()) {
        setLoading(false);
        setError('Введите ваше имя');
        return;
      }
      if (password.length < 6) {
        setLoading(false);
        setError('Пароль должен быть не менее 6 символов');
        return;
      }

      const res = await signUpWithPhone({
        phone,
        pass: password,
        firstName: firstName.trim(),
        lastName: lastName.trim() || undefined,
      });

      setLoading(false);
      if (res.success) {
        if (res.requiresLogin) {
          setSuccessMsg('Аккаунт создан, войдите');
          setMode('login');
        } else {
          onSuccess?.();
        }
      } else {
        setError(res.error || 'Ошибка регистрации');
      }
    }
  };

  return (
    <div className="w-full glass rounded-3xl p-6 sm:p-7 border border-[var(--glass-edge-top)]">
      {/* Switcher */}
      <div className="flex glass p-1 rounded-full mb-5">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError(null);
          }}
          className={`flex-1 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer ${
            mode === 'login'
              ? 'neon text-white shadow-md'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          Вход
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup');
            setError(null);
          }}
          className={`flex-1 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer ${
            mode === 'signup'
              ? 'neon text-white shadow-md'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          Регистрация
        </button>
      </div>

      {inTelegram && (
        <>
          <button
            type="button"
            onClick={handleTelegram}
            disabled={tgLoading}
            className="w-full py-3 rounded-full text-white text-xs font-semibold tracking-wide uppercase shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 mb-2"
            style={{ background: '#2AABEE' }}
          >
            <Send className="w-4 h-4" />
            {tgLoading ? <span className="animate-pulse">Входим…</span> : 'Войти через Telegram'}
          </button>
          <p className="text-[11px] text-[var(--text-muted)] text-center mb-4 font-normal">
            Без пароля. В первый раз Telegram попросит поделиться номером.
          </p>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-[var(--glass-edge-bottom)]" />
            <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">или по номеру</span>
            <div className="flex-1 h-px bg-[var(--glass-edge-bottom)]" />
          </div>
        </>
      )}

      <p className="text-[11px] text-[var(--text-muted)] text-center mb-5 font-normal">
        Тот же номер и пароль, что и в мобильном приложении NailArtistry
      </p>

      {error && (
        <div className="mb-4 p-3 rounded-2xl glass border border-rose-500 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 p-3 rounded-2xl glass border border-emerald-500 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'signup' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1.5">
                Имя *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[var(--text-muted)] absolute top-3 left-3 z-10 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Имя"
                  className="w-full glass rounded-xl py-2.5 pl-9 pr-3 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1.5">
                Фамилия
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Фамилия"
                className="w-full glass rounded-xl py-2.5 px-3 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1.5">
            Номер телефона *
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-[var(--text-muted)] absolute top-3 left-3 z-10 pointer-events-none" />
            <input
              type="tel"
              required
              value={phone}
              onChange={handlePhoneChange}
              placeholder="+998 90 123 45 67"
              className="w-full glass rounded-xl py-2.5 pl-9 pr-3 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1.5">
            Пароль * {mode === 'signup' && '(не менее 6 символов)'}
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[var(--text-muted)] absolute top-3 left-3 z-10 pointer-events-none" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full glass rounded-xl py-2.5 pl-9 pr-3 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-full neon text-white text-xs font-semibold tracking-wide uppercase shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <span className="animate-pulse">Обработка...</span>
          ) : mode === 'login' ? (
            'Войти'
          ) : (
            'Создать аккаунт'
          )}
        </button>
      </form>
    </div>
  );
};
