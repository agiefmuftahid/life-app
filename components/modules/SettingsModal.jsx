'use client';

import { useRef, useState } from 'react';
import { X, Cloud, Download, Upload, FileSpreadsheet, KeyRound, User } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { isGoogleConfigured } from '@/lib/driveSync';
import { PROFILE_COLORS } from '@/lib/defaultData';

export default function SettingsModal() {
  const {
    settingsOpen,
    setSettingsOpen,
    data,
    updateData,
    profiles,
    driveConnected,
    serverDriveEnabled,
    driveError,
    connectDrive,
    syncNow,
    exportBackupJSON,
    exportFinanceCSV,
    exportMedsCSV,
    importBackupJSON,
  } = useApp();

  const [userName, setUserName] = useState(data?.settings?.userName || 'Keluarga');
  const [profileNames, setProfileNames] = useState(() =>
    Object.fromEntries((profiles || []).map((p) => [p.id, p.name]))
  );
  const [profileColors, setProfileColors] = useState(() =>
    Object.fromEntries((profiles || []).map((p, idx) => [p.id, p.color || (idx === 0 ? 'sage' : 'terracotta')]))
  );
  const [geminiKey, setGeminiKey] = useState(data?.settings?.geminiApiKey || '');
  const [statusMsg, setStatusMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const fileRef = useRef(null);

  if (!settingsOpen) return null;

  const geminiOptionEnabled = process.env.NEXT_PUBLIC_ENABLE_GEMINI_OPTION !== 'false';
  const googleReady = isGoogleConfigured();

  const handleSaveSettings = (e) => {
    e.preventDefault();
    const updatedProfiles = (profiles || []).map((p, idx) => ({
      ...p,
      name: (profileNames[p.id] || p.name).trim() || p.name,
      color: profileColors[p.id] || p.color || (idx === 0 ? 'sage' : 'terracotta'),
    }));
    updateData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        userName: userName.trim() || 'Keluarga',
        geminiApiKey: geminiKey.trim(),
        profiles: updatedProfiles,
      },
    }));
    setStatusMsg('Pengaturan berhasil disimpan.');
    setErrMsg('');
  };

  const handleConnectDrive = async () => {
    setErrMsg('');
    setStatusMsg('');
    try {
      await connectDrive({ silent: false });
      setStatusMsg('Berhasil terhubung & tersinkron ke Google Drive!');
    } catch (err) {
      setErrMsg(err.message || 'Gagal menghubungkan Google Drive.');
    }
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        importBackupJSON(parsed);
        setStatusMsg('Backup JSON berhasil dipulihkan!');
        setErrMsg('');
      } catch (err) {
        setErrMsg(err.message || 'File JSON tidak valid.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2A29]/45 p-4">
      <div className="w-full max-w-lg bg-[#FFFFFF] rounded-2xl border border-[#E8E5DF] shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8E5DF]">
          <h2 className="text-base font-bold text-[#2B2A29]">Pengaturan & Backup</h2>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            className="p-1.5 rounded-lg text-[#6E6A65] hover:bg-[#FAF9F6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-6">
          {/* Profile & Gemini */}
          <form onSubmit={handleSaveSettings} className="space-y-3">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#6E6A65] mb-1">
                <User className="h-3.5 w-3.5" /> Nama Keluarga (Header Sidebar)
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1.5">
                Profil Pengguna (Nama & Warna Avatar)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(profiles || []).map((p, idx) => {
                  const chosenColor = profileColors[p.id] || p.color || (idx === 0 ? 'sage' : 'terracotta');
                  const hex = PROFILE_COLORS.find((c) => c.key === chosenColor)?.hex || '#4E7A65';
                  const displayName = profileNames[p.id] ?? p.name;
                  return (
                    <div key={p.id} className="rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] p-2.5 space-y-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-8 w-8 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-sm"
                          style={{ backgroundColor: hex }}
                        >
                          {(displayName || 'P').charAt(0).toUpperCase()}
                        </span>
                        <input
                          type="text"
                          value={displayName}
                          onChange={(e) =>
                            setProfileNames((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                          placeholder={`Profil ${idx + 1}`}
                          className="flex-1 min-w-0 rounded-lg border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-1.5 text-sm focus:border-[#4E7A65] focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-1.5 pl-1">
                        {PROFILE_COLORS.map((c) => (
                          <button
                            key={c.key}
                            type="button"
                            onClick={() => setProfileColors((prev) => ({ ...prev, [p.id]: c.key }))}
                            title={c.label}
                            className={`h-5 w-5 rounded-full transition ${
                              chosenColor === c.key ? 'ring-2 ring-offset-1 ring-[#2B2A29] scale-110' : 'opacity-70 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {geminiOptionEnabled && (
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#6E6A65] mb-1">
                  <KeyRound className="h-3.5 w-3.5" /> Gemini API Key (Opsional)
                </label>
                <input
                  type="password"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  placeholder="AIza..."
                  className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
                />
                <p className="text-[11px] text-[#6E6A65] mt-1">
                  Disimpan lokal/Drive pribadi Anda untuk tombol &ldquo;Tanya Gemini&rdquo; di tiap modul.
                </p>
              </div>
            )}

            <button
              type="submit"
              className="rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold px-4 py-2 transition"
            >
              Simpan Profil
            </button>
          </form>

          {/* Google Drive */}
          <div className="rounded-2xl border border-[#E8E5DF] bg-[#FAF9F6] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4 text-[#4E7A65]" />
                <span className="text-sm font-semibold text-[#2B2A29]">
                  {serverDriveEnabled ? 'Google Drive (Fixed 1 Akun)' : 'Google Drive Sync'}
                </span>
              </div>
              <span className={`text-xs font-medium ${driveConnected ? 'text-[#4E7A65]' : 'text-[#6E6A65]'}`}>
                {serverDriveEnabled ? 'Otomatis Aktif' : driveConnected ? 'Terhubung' : 'Belum terhubung'}
              </span>
            </div>
            <p className="text-xs text-[#6E6A65]">
              {serverDriveEnabled
                ? 'Mode Fixed 1 Akun aktif: semua perangkat langsung tersinkron ke life-app/data.json di 1 Google Drive tanpa perlu login Google.'
                : 'Menyimpan life-app/data.json dan foto terkompresi di Google Drive pribadi Anda.'}
            </p>
            {!serverDriveEnabled && !googleReady && (
              <p className="text-xs text-[#D99B26]">
                Isi <code className="bg-white px-1 rounded">GOOGLE_CLIENT_ID</code>, <code className="bg-white px-1 rounded">GOOGLE_CLIENT_SECRET</code>, dan <code className="bg-white px-1 rounded">GOOGLE_REFRESH_TOKEN</code> di <code className="bg-white px-1 rounded">.env.local</code> untuk mode Fixed 1 Akun.
              </p>
            )}
            <button
              type="button"
              onClick={serverDriveEnabled ? syncNow : handleConnectDrive}
              className="rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-xs font-semibold px-4 py-2 transition"
            >
              {serverDriveEnabled
                ? 'Sync Sekarang'
                : driveConnected
                ? 'Sync Ulang / Refresh Izin'
                : 'Hubungkan Google Drive'}
            </button>
          </div>

          {/* Backup & Export */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6A65]">
              Backup & Export Data
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={exportBackupJSON}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] hover:bg-[#FAF9F6] px-3 py-2.5 text-xs font-semibold text-[#2B2A29] transition"
              >
                <Download className="h-4 w-4 text-[#4E7A65]" />
                <span>Download Backup JSON</span>
              </button>

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] hover:bg-[#FAF9F6] px-3 py-2.5 text-xs font-semibold text-[#2B2A29] transition"
              >
                <Upload className="h-4 w-4 text-[#D96B43]" />
                <span>Restore Backup JSON</span>
              </button>
              <input ref={fileRef} type="file" accept=".json" onChange={handleImportJSON} className="hidden" />

              <button
                type="button"
                onClick={exportFinanceCSV}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] hover:bg-[#FAF9F6] px-3 py-2.5 text-xs font-semibold text-[#2B2A29] transition"
              >
                <FileSpreadsheet className="h-4 w-4 text-[#4E7A65]" />
                <span>Export Finance CSV</span>
              </button>

              <button
                type="button"
                onClick={exportMedsCSV}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] hover:bg-[#FAF9F6] px-3 py-2.5 text-xs font-semibold text-[#2B2A29] transition"
              >
                <FileSpreadsheet className="h-4 w-4 text-[#4E7A65]" />
                <span>Export Obat CSV</span>
              </button>
            </div>
          </div>

          {statusMsg && <p className="text-xs font-medium text-[#4E7A65]">{statusMsg}</p>}
          {(errMsg || driveError) && <p className="text-xs font-medium text-[#C84B31]">{errMsg || driveError}</p>}
        </div>
      </div>
    </div>
  );
}
