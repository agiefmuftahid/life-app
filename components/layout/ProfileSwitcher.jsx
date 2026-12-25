'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check, Lock, KeyRound } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import FormModal from '@/components/common/FormModal';
import { getProfileColorHex } from '@/lib/defaultData';

export default function ProfileSwitcher() {
  const { profiles, activeProfile, activeProfileId, switchProfile, updateActiveProfilePin } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Unlock modal state when switching to a password-protected profile
  const [unlockTarget, setUnlockTarget] = useState(null);
  const [unlockPin, setUnlockPin] = useState('');
  const [unlockErr, setUnlockErr] = useState('');

  // Change password modal for active profile
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinErr, setPinErr] = useState('');
  const [pinOk, setPinOk] = useState('');

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [open]);

  const handleSelectProfile = (p) => {
    setOpen(false);
    if (p.id === activeProfileId) return;
    if (p.pin) {
      setUnlockTarget(p);
      setUnlockPin('');
      setUnlockErr('');
      return;
    }
    switchProfile(p.id);
  };

  const handleUnlockSubmit = (e) => {
    e.preventDefault();
    if (!unlockTarget) return;
    const res = switchProfile(unlockTarget.id, unlockPin);
    if (!res.ok) {
      setUnlockErr(res.error || 'Password salah.');
      return;
    }
    setUnlockTarget(null);
    setUnlockPin('');
    setUnlockErr('');
  };

  const openChangePin = () => {
    setOpen(false);
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setPinErr('');
    setPinOk('');
    setPinModalOpen(true);
  };

  const handleSavePin = (e) => {
    e.preventDefault();
    setPinErr('');
    setPinOk('');
    if (newPin !== confirmPin) {
      setPinErr('Konfirmasi password baru tidak sama.');
      return;
    }
    const res = updateActiveProfilePin({ currentPin, newPin });
    if (!res.ok) {
      setPinErr(res.error || 'Gagal menyimpan password.');
      return;
    }
    setPinOk(newPin.trim() ? 'Password berhasil disimpan!' : 'Password berhasil dihapus.');
    setTimeout(() => {
      setPinModalOpen(false);
    }, 900);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Ganti profil personal"
        className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E5DF] bg-[#FAF9F6] hover:bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#2B2A29] transition"
      >
        <span
          className="h-5 w-5 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0"
          style={{
            backgroundColor: getProfileColorHex(
              activeProfile?.color,
              Math.max(0, profiles.findIndex((p) => p.id === activeProfileId))
            ),
          }}
        >
          {(activeProfile?.name || 'A').charAt(0).toUpperCase()}
        </span>
        <span className="max-w-[90px] truncate">{activeProfile?.name || 'Agief'}</span>
        {activeProfile?.pin && <Lock className="h-3 w-3 text-[#6E6A65]" />}
        <ChevronDown className="h-3 w-3 text-[#6E6A65]" />
      </button>

      {open && (
        <div className="absolute left-0 md:left-auto md:right-0 mt-2 w-56 rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] shadow-xl py-1.5 z-40">
          <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#6E6A65]">
            Profil Personal
          </p>
          {profiles.map((p) => {
            const active = p.id === activeProfileId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectProfile(p)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs text-left transition ${
                  active ? 'bg-[#D96B43]/10 text-[#C25A34] font-bold' : 'text-[#2B2A29] hover:bg-[#FAF9F6]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-3.5 shrink-0">
                    {active && <Check className="h-3.5 w-3.5 text-[#D96B43]" />}
                  </span>
                  <span className="truncate">{p.name}</span>
                </span>
                {p.pin && <Lock className="h-3 w-3 text-[#6E6A65] shrink-0" />}
              </button>
            );
          })}

          <div className="mt-1 pt-1 border-t border-[#E8E5DF] px-2">
            <button
              type="button"
              onClick={openChangePin}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#FAF9F6] hover:bg-[#4E7A65]/10 border border-[#E8E5DF] text-[#2B2A29] text-[11px] font-semibold py-2 transition"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#4E7A65]" />
              <span>{activeProfile?.pin ? `Ganti Password ${activeProfile?.name}` : `Pasang Password ${activeProfile?.name}`}</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal Masukkan Password untuk Pindah ke Profil Lain */}
      <FormModal
        open={Boolean(unlockTarget)}
        onClose={() => setUnlockTarget(null)}
        title={`Masuk ke Profil ${unlockTarget?.name || ''}`}
        subtitle="Profil ini dilindungi password pribadi"
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleUnlockSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-[#6E6A65] mb-1">
              Password {unlockTarget?.name}
            </label>
            <input
              type="password"
              required
              autoFocus
              value={unlockPin}
              onChange={(e) => setUnlockPin(e.target.value)}
              placeholder="Masukkan password..."
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2.5 text-sm focus:border-[#4E7A65] focus:outline-none"
            />
          </div>
          {unlockErr && <p className="text-xs font-medium text-[#C84B31]">{unlockErr}</p>}
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5 transition"
          >
            Buka Profil {unlockTarget?.name}
          </button>
        </form>
      </FormModal>

      {/* Modal Atur / Ganti Password Profil Aktif */}
      <FormModal
        open={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        title={`Password Profil ${activeProfile?.name || ''}`}
        subtitle="Hanya berlaku untuk masuk ke profil kamu"
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleSavePin} className="space-y-3">
          {activeProfile?.pin && (
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Password Lama</label>
              <input
                type="password"
                required
                autoFocus
                value={currentPin}
                onChange={(e) => setCurrentPin(e.target.value)}
                placeholder="Masukkan password saat ini"
                className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-[#6E6A65] mb-1">
              Password Baru {activeProfile?.pin ? '(kosongkan untuk hapus)' : ''}
            </label>
            <input
              type="password"
              autoFocus={!activeProfile?.pin}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              placeholder="Ketik password baru..."
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6E6A65] mb-1">Ulangi Password Baru</label>
            <input
              type="password"
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value)}
              placeholder="Ketik ulang password baru..."
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
            />
          </div>
          {pinErr && <p className="text-xs font-medium text-[#C84B31]">{pinErr}</p>}
          {pinOk && <p className="text-xs font-medium text-[#4E7A65]">{pinOk}</p>}
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5 transition"
          >
            Simpan Password
          </button>
        </form>
      </FormModal>
    </div>
  );
}
