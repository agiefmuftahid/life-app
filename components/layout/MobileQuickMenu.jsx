'use client';

import { useState } from 'react';
import {
  ChevronDown,
  Check,
  Lock,
  KeyRound,
  Calendar,
  Plus,
  Trash2,
  Settings,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  CloudOff,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import FormModal from '@/components/common/FormModal';
import { isGoogleConfigured } from '@/lib/driveSync';
import { getProfileColorHex } from '@/lib/defaultData';

export default function MobileQuickMenu() {
  const {
    profiles,
    activeProfile,
    activeProfileId,
    switchProfile,
    updateActiveProfilePin,
    activeYear,
    availableYears,
    switchYear,
    addYear,
    deleteYear,
    setSettingsOpen,
    syncStatus,
    driveConnected,
    serverDriveEnabled,
    connectDrive,
    syncNow,
  } = useApp();

  const [sheetOpen, setSheetOpen] = useState(false);

  // Unlock profile modal
  const [unlockTarget, setUnlockTarget] = useState(null);
  const [unlockPin, setUnlockPin] = useState('');
  const [unlockErr, setUnlockErr] = useState('');

  // Change password modal
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinErr, setPinErr] = useState('');
  const [pinOk, setPinOk] = useState('');

  // Add year modal
  const [yearModalOpen, setYearModalOpen] = useState(false);
  const [newYear, setNewYear] = useState('');
  const [carryOver, setCarryOver] = useState(true);
  const [yearErr, setYearErr] = useState('');

  const handleSyncClick = async () => {
    if (serverDriveEnabled) {
      await syncNow();
      return;
    }
    if (!isGoogleConfigured()) {
      setSettingsOpen(true);
      return;
    }
    if (!driveConnected || syncStatus === 'needs_sync') {
      try {
        await connectDrive({ silent: false });
      } catch {
        setSettingsOpen(true);
      }
      return;
    }
    await syncNow();
  };

  const handleSelectProfile = (p) => {
    if (p.id === activeProfileId) return;
    if (p.pin) {
      setSheetOpen(false);
      setUnlockTarget(p);
      setUnlockPin('');
      setUnlockErr('');
      return;
    }
    switchProfile(p.id);
    setSheetOpen(false);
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
    setSheetOpen(false);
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
    setTimeout(() => setPinModalOpen(false), 900);
  };

  const openAddYear = () => {
    const maxYear = Math.max(...availableYears.map((y) => Number(y) || new Date().getFullYear()));
    setNewYear(String(maxYear + 1));
    setCarryOver(true);
    setYearErr('');
    setSheetOpen(false);
    setYearModalOpen(true);
  };

  const handleAddYear = (e) => {
    e.preventDefault();
    setYearErr('');
    try {
      addYear(newYear, { carryOver });
      setYearModalOpen(false);
    } catch (error) {
      setYearErr(error.message || 'Tahun tidak valid');
    }
  };

  // Compact Drive icon
  let SyncIcon = CloudOff;
  let syncColor = 'text-[#6E6A65] bg-[#FAF9F6] border-[#E8E5DF]';
  if (syncStatus === 'saved') {
    SyncIcon = CheckCircle2;
    syncColor = 'text-[#3F6553] bg-[#4E7A65]/10 border-[#4E7A65]/25';
  } else if (syncStatus === 'saving') {
    SyncIcon = RefreshCw;
    syncColor = 'text-amber-700 bg-amber-50 border-amber-200';
  } else if (syncStatus === 'needs_sync') {
    SyncIcon = AlertCircle;
    syncColor = 'text-[#C25A34] bg-[#D96B43]/10 border-[#D96B43]/30';
  }

  const initial = (activeProfile?.name || 'A').charAt(0).toUpperCase();
  const activeIdx = profiles.findIndex((p) => p.id === activeProfileId);
  const activeColorHex = getProfileColorHex(activeProfile?.color, activeIdx >= 0 ? activeIdx : 0);

  return (
    <div className="flex md:hidden items-center gap-1.5 shrink-0">
      {/* Compact Drive Status Icon Button */}
      <button
        type="button"
        onClick={handleSyncClick}
        aria-label="Status Google Drive"
        className={`h-8 w-8 rounded-full border flex items-center justify-center transition ${syncColor}`}
      >
        <SyncIcon className={`h-3.5 w-3.5 ${syncStatus === 'saving' ? 'animate-spin' : ''}`} />
      </button>

      {/* Combined Pill: Agief · 2026 ▾ */}
      <button
        type="button"
        onClick={() => setSheetOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E5DF] bg-[#FAF9F6] hover:bg-[#FFFFFF] pl-1 pr-2.5 py-1 text-xs font-semibold text-[#2B2A29] transition active:scale-[0.98]"
      >
        <span
          className="h-6 w-6 rounded-full text-white text-[11px] font-bold flex items-center justify-center shrink-0"
          style={{ backgroundColor: activeColorHex }}
        >
          {initial}
        </span>
        <span className="max-w-[58px] truncate">{activeProfile?.name || 'Agief'}</span>
        <span className="text-[#6E6A65]/60">·</span>
        <span className="text-[#4E7A65]">{activeYear}</span>
        <ChevronDown className="h-3 w-3 text-[#6E6A65]" />
      </button>

      {/* Unified Bottom Sheet: Profil + Tahun + Pengaturan */}
      <FormModal
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Profil & Tahun"
      >
        <div className="space-y-5">
          {/* Profil Personal */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6A65]">
              Profil Pengguna
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {profiles.map((p, idx) => {
                const active = p.id === activeProfileId;
                const pHex = getProfileColorHex(p.color, idx);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectProfile(p)}
                    className={`flex items-center justify-between gap-2 rounded-2xl border p-3 text-left transition ${
                      active
                        ? 'bg-[#4E7A65]/10 border-[#4E7A65] text-[#2B2A29]'
                        : 'bg-[#FFFFFF] border-[#E8E5DF] text-[#2B2A29]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-7 w-7 rounded-full text-xs font-bold text-white flex items-center justify-center shrink-0"
                        style={{ backgroundColor: pHex }}
                      >
                        {(p.name || 'P').charAt(0).toUpperCase()}
                      </span>
                      <span className="text-sm font-bold truncate">{p.name}</span>
                    </div>
                    {active ? (
                      <Check className="h-4 w-4 text-[#D96B43] shrink-0" />
                    ) : p.pin ? (
                      <Lock className="h-3.5 w-3.5 text-[#6E6A65] shrink-0" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={openChangePin}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] py-2 text-xs font-semibold text-[#2B2A29] hover:border-[#4E7A65]"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#4E7A65]" />
              <span>
                {activeProfile?.pin
                  ? `Ganti Password ${activeProfile?.name}`
                  : `Pasang Password ${activeProfile?.name}`}
              </span>
            </button>
          </div>

          {/* Master Tahun */}
          <div className="space-y-2.5 pt-3 border-t border-[#E8E5DF]">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6A65]">
                Master Tahun
              </p>
              <button
                type="button"
                onClick={openAddYear}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#4E7A65]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Tahun</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {availableYears.map((yr) => {
                const isActive = yr === activeYear;
                return (
                  <div
                    key={yr}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                      isActive
                        ? 'bg-[#4E7A65] text-white border-[#4E7A65]'
                        : 'bg-[#FFFFFF] text-[#2B2A29] border-[#E8E5DF]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        switchYear(yr);
                        setSheetOpen(false);
                      }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{yr}</span>
                    </button>
                    {availableYears.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteYear(yr)}
                        className={`ml-1 ${isActive ? 'text-white/80 hover:text-white' : 'text-[#6E6A65] hover:text-[#C84B31]'}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pengaturan & Backup */}
          <div className="pt-3 border-t border-[#E8E5DF]">
            <button
              type="button"
              onClick={() => {
                setSheetOpen(false);
                setSettingsOpen(true);
              }}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5 transition"
            >
              <Settings className="h-4 w-4" />
              <span>Pengaturan & Backup Data</span>
            </button>
          </div>
        </div>
      </FormModal>

      {/* Modal Unlock Profil */}
      <FormModal
        open={Boolean(unlockTarget)}
        onClose={() => setUnlockTarget(null)}
        title={`Masuk ke Profil ${unlockTarget?.name || ''}`}
        subtitle="Profil ini dilindungi password pribadi"
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleUnlockSubmit} className="space-y-3.5">
          <input
            type="password"
            required
            autoFocus
            value={unlockPin}
            onChange={(e) => setUnlockPin(e.target.value)}
            placeholder={`Password ${unlockTarget?.name || ''}...`}
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2.5 text-sm focus:border-[#4E7A65] focus:outline-none"
          />
          {unlockErr && <p className="text-xs font-medium text-[#C84B31]">{unlockErr}</p>}
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
          >
            Buka Profil {unlockTarget?.name}
          </button>
        </form>
      </FormModal>

      {/* Modal Pasang / Ganti Password */}
      <FormModal
        open={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        title={`Password Profil ${activeProfile?.name || ''}`}
        subtitle="Hanya berlaku untuk masuk ke profil kamu"
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleSavePin} className="space-y-3">
          {activeProfile?.pin && (
            <input
              type="password"
              required
              autoFocus
              value={currentPin}
              onChange={(e) => setCurrentPin(e.target.value)}
              placeholder="Password lama"
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
            />
          )}
          <input
            type="password"
            autoFocus={!activeProfile?.pin}
            value={newPin}
            onChange={(e) => setNewPin(e.target.value)}
            placeholder={activeProfile?.pin ? 'Password baru (kosongkan utk hapus)' : 'Password baru'}
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <input
            type="password"
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value)}
            placeholder="Ulangi password baru"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          {pinErr && <p className="text-xs font-medium text-[#C84B31]">{pinErr}</p>}
          {pinOk && <p className="text-xs font-medium text-[#4E7A65]">{pinOk}</p>}
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
          >
            Simpan Password
          </button>
        </form>
      </FormModal>

      {/* Modal Tambah Tahun */}
      <FormModal
        open={yearModalOpen}
        onClose={() => setYearModalOpen(false)}
        title="Tambah Tahun Baru"
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleAddYear} className="space-y-4">
          <input
            type="number"
            min={2000}
            max={2100}
            required
            autoFocus
            value={newYear}
            onChange={(e) => setNewYear(e.target.value)}
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm font-semibold"
          />
          <label className="flex items-start gap-2.5 rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={carryOver}
              onChange={(e) => setCarryOver(e.target.checked)}
              className="mt-0.5 accent-[#4E7A65]"
            />
            <span className="text-xs text-[#2B2A29] leading-relaxed">
              <strong>Bawa data master dari {activeYear}</strong> (Dompet, Pos Anggaran, Resep, Obat &amp; Alergi).
            </span>
          </label>
          {yearErr && <p className="text-xs font-medium text-[#C84B31]">{yearErr}</p>}
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
          >
            Buat &amp; Pindah ke Tahun {newYear || '...'}
          </button>
        </form>
      </FormModal>
    </div>
  );
}
