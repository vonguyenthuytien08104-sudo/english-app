import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const GUEST_MODE_KEY = 'englishforme_guest_mode_v1';

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Email hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại.';
  }
  if (lower.includes('user already registered')) {
    return 'Email này đã được đăng ký tài khoản. Hãy chuyển sang tab Đăng nhập nhé.';
  }
  if (lower.includes('password should be at least')) {
    return 'Mật khẩu cần có ít nhất 6 ký tự.';
  }
  if (lower.includes('invalid email') || lower.includes('unable to validate email')) {
    return 'Địa chỉ email chưa đúng định dạng.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Tài khoản chưa xác nhận email. Vui lòng kiểm tra hộp thư đến của bạn.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Bạn thao tác hơi nhanh. Vui lòng đợi một chút rồi thử lại nhé.';
  }
  return message;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  needsEmailConfirmation?: boolean;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [isGuest, setIsGuest] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(GUEST_MODE_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!supabase) return;

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        const sessionUser = data.session?.user ?? null;
        setUser(sessionUser);
        if (sessionUser) {
          setIsGuest(false);
          try {
            window.localStorage.removeItem(GUEST_MODE_KEY);
          } catch {
            // ignore
          }
        }
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        setIsGuest(false);
        try {
          window.localStorage.removeItem(GUEST_MODE_KEY);
        } catch {
          // ignore
        }
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, displayName: string): Promise<AuthResult> => {
      if (!supabase) {
        return { ok: false, error: 'Chưa cấu hình biến môi trường Supabase.' };
      }

      const trimmedName = displayName.trim();
      if (!trimmedName) {
        return { ok: false, error: 'Vui lòng nhập Tên hiển thị của bạn.' };
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            display_name: trimmedName,
          },
        },
      });

      if (error) {
        return { ok: false, error: translateAuthError(error.message) };
      }

      const needsEmailConfirmation = Boolean(data.user && !data.session);
      return { ok: true, needsEmailConfirmation };
    },
    []
  );

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) {
      return { ok: false, error: 'Chưa cấu hình biến môi trường Supabase.' };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { ok: false, error: translateAuthError(error.message) };
    }

    return { ok: true };
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setIsGuest(false);
    try {
      window.localStorage.removeItem(GUEST_MODE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const continueAsGuest = useCallback(() => {
    setIsGuest(true);
    try {
      window.localStorage.setItem(GUEST_MODE_KEY, '1');
    } catch {
      // ignore
    }
  }, []);

  const displayName =
    (user?.user_metadata?.display_name as string | undefined)?.trim() ||
    user?.email?.split('@')[0] ||
    'Học viên';

  return {
    user,
    displayName,
    loading,
    isGuest,
    isConfigured: isSupabaseConfigured,
    signUp,
    signIn,
    signOut,
    continueAsGuest,
  };
}
