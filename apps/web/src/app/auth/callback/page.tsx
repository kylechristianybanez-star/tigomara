'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function AuthCallbackPage() {
  const router = useRouter();
  const [status, setStatus] = useState('Completing sign-in...');

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();

    async function completeAuth() {
      try {
        const params = new URLSearchParams(window.location.search);
        const code = params.get('code');
        const nextParam = params.get('next') ?? '/app';
        const safeNext = nextParam.startsWith('/app') ? nextParam : '/app';

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (!active) return;
          if (!error) {
            router.replace(safeNext);
            return;
          }
          setStatus('Sign-in link expired or invalid. Redirecting to login...');
        } else {
          const { data } = await supabase.auth.getSession();
          if (!active) return;
          if (data?.session) {
            router.replace(safeNext);
            return;
          }
        }
      } catch {
        if (!active) return;
        setStatus('Unable to verify sign-in. Redirecting to login...');
      }

      if (active) {
        router.replace('/auth/login');
      }
    }

    void completeAuth();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="min-h-screen bg-[#111215] text-[#FAF8F4] flex items-center justify-center p-6">
      <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] px-6 py-5 text-sm text-[#B9BEC9]">
        {status}
      </div>
    </div>
  );
}
