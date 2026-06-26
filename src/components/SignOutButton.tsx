'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

/** Signs the user out and returns them to the login screen. */
export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <button onClick={signOut} disabled={busy} className="btn-ghost w-full disabled:opacity-50">
      {busy ? 'Signing out…' : 'Sign out'}
    </button>
  );
}
