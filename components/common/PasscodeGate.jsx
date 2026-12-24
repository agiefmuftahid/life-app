'use client';

import { useState } from 'react';
import { Lock, Loader2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function PasscodeGate() {
  const { passcodeLocked, unlockWithPasscode, driveError } = useApp();
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!passcodeLocked) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!pin.trim()) return;
    setSubmitting(true);
    try {
      await unlockWithPasscode(pin.trim());
      setPin('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#FAF9F6]/95 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-3xl border border-[#E8E5DF] bg-[#FFFFFF] p-6 shadow-xl space-y-5 text-center">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-[#4E7A65]/10 text-[#4E7A65] flex items-center justify-center">
          <Lock className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#2B2A29]">Masukkan PIN Keluarga</h2>
          <p className="text-xs text-[#6E6A65]">
            Cukup dimasukkan 1 kali di perangkat ini untuk mengakses data life-app.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            required
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Masukkan PIN..."
            className="w-full text-center tracking-[0.25em] rounded-xl border border-[#E8E5DF] px-4 py-3 text-base font-bold focus:border-[#4E7A65] focus:outline-none"
          />
          {driveError && <p className="text-xs font-medium text-[#C84B31]">{driveError}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5 transition disabled:opacity-50"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Buka life-app</span>
          </button>
        </form>
      </div>
    </div>
  );
}
