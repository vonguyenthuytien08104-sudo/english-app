import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Lock,
  Mail,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import type { AuthResult } from '../hooks/useAuth';

interface AuthScreenProps {
  isModal?: boolean;
  onClose?: () => void;
  onSignIn: (email: string, password: string) => Promise<AuthResult>;
  onSignUp: (email: string, password: string, displayName: string) => Promise<AuthResult>;
  onContinueAsGuest: () => void;
}

export function AuthScreen({
  isModal = false,
  onClose,
  onSignIn,
  onSignUp,
  onContinueAsGuest,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Vui lòng nhập đầy đủ Email và Mật khẩu.');
      return;
    }

    if (mode === 'register' && !displayName.trim()) {
      setErrorMsg('Vui lòng nhập Tên hiển thị của bạn.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Mật khẩu cần tối thiểu 6 ký tự.');
      return;
    }

    setSubmitting(true);
    try {
      const res =
        mode === 'login'
          ? await onSignIn(email, password)
          : await onSignUp(email, password, displayName);

      if (!res.ok) {
        setErrorMsg(res.error ?? 'Đã có lỗi xảy ra. Vui lòng thử lại.');
      } else if (res.needsEmailConfirmation) {
        setInfoMsg(
          'Đăng ký thành công! Vui lòng kiểm tra hộp thư Email để xác nhận tài khoản rồi đăng nhập nhé.'
        );
        setMode('login');
      } else {
        onClose?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const card = (
    <div className="animate-fade-up relative w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl sm:p-8">
      {isModal && onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng cửa sổ đăng nhập"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      )}

      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-lg font-extrabold text-white shadow-sm">
          E
        </div>
        <div>
          <span className="block text-lg font-extrabold tracking-tight text-slate-900">
            EnglishForMe
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <Cloud className="h-3.5 w-3.5 text-blue-600" />
            Đồng bộ tiến độ trên đám mây
          </span>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="mt-6 grid grid-cols-2 rounded-2xl border border-slate-200 bg-slate-100 p-1 text-sm font-bold">
        <button
          id="auth-tab-login"
          type="button"
          onClick={() => {
            setMode('login');
            setErrorMsg(null);
            setInfoMsg(null);
          }}
          className={`rounded-xl py-2.5 transition ${
            mode === 'login' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Đăng nhập
        </button>
        <button
          id="auth-tab-register"
          type="button"
          onClick={() => {
            setMode('register');
            setErrorMsg(null);
            setInfoMsg(null);
          }}
          className={`rounded-xl py-2.5 transition ${
            mode === 'register'
              ? 'bg-white text-blue-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Đăng ký mới
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {mode === 'register' && (
          <div>
            <label
              htmlFor="auth-display-name"
              className="mb-1.5 block text-xs font-bold text-slate-700"
            >
              Tên hiển thị
            </label>
            <div className="relative">
              <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
              <input
                id="auth-display-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Ví dụ: Minh Anh"
                autoComplete="name"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className="mb-1.5 block text-xs font-bold text-slate-700">
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.com"
              autoComplete="email"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
            />
          </div>
        </div>

        <div>
          <label htmlFor="auth-password" className="mb-1.5 block text-xs font-bold text-slate-700">
            Mật khẩu
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{infoMsg}</span>
          </div>
        )}

        <button
          id="auth-submit-btn"
          type="submit"
          disabled={submitting}
          className="h-12 w-full rounded-2xl bg-blue-600 text-sm font-extrabold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-55"
        >
          {submitting
            ? 'Đang xử lý...'
            : mode === 'login'
              ? 'Đăng nhập & Đồng bộ'
              : 'Tạo tài khoản miễn phí'}
        </button>
      </form>

      {!isModal && (
        <>
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-semibold text-slate-400">hoặc</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <button
            id="auth-guest-btn"
            type="button"
            onClick={onContinueAsGuest}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
          >
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>Học thử không cần tài khoản</span>
          </button>
          <p className="mt-2 text-center text-xs text-slate-400">
            Chế độ học thử lưu tạm trên trình duyệt hiện tại. Bạn có thể đăng nhập bất cứ lúc nào
            để lưu tiến độ lên đám mây.
          </p>
        </>
      )}
    </div>
  );

  if (isModal) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label="Đăng nhập hoặc đăng ký tài khoản"
      >
        {card}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F8FC] px-4 py-10">
      {card}
    </div>
  );
}
