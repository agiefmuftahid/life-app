'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_BOTTOM_NAV,
  DEFAULT_PROFILES,
  createDefaultData,
  createEmptyPersonalSlice,
  createNewYearSlice,
  extractPersonalSlice,
  normalizeRootData,
  normalizeYearSlice,
} from '@/lib/defaultData';
import {
  ensureAppFolders,
  fetchPhotoObjectUrl,
  findDataFile,
  isGoogleConfigured,
  readDataFile,
  requestAccessToken,
  uploadPhotoToDrive,
  writeDataFile,
} from '@/lib/driveSync';
import { generateId, getTodayISO } from '@/lib/formatters';

const CACHE_KEY = 'life_app_cache';
const LOCAL_PHOTOS_KEY = 'life_app_local_photos';
const PASSCODE_KEY = 'life_app_passcode';
const PROFILE_KEY = 'life_app_active_profile';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [rootData, setRootData] = useState(() => normalizeRootData(createDefaultData()));
  const [hydrated, setHydrated] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [activeModule, setActiveModule] = useState('home');
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState(null);
  const [toast, setToast] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const toastTimerRef = useRef(null);
  const lastPullRef = useRef(0);

  const showToast = useCallback((message, type = 'success') => {
    if (!message) return;
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  const confirmDelete = useCallback(({ title = 'Hapus Item?', message = 'Item yang dihapus tidak dapat dikembalikan.', onConfirm }) => {
    setConfirmState({ title, message, onConfirm });
  }, []);

  const closeConfirm = useCallback(() => setConfirmState(null), []);

  // Device-local active profile (so HP Agief & iPhone Nia each keep their own active profile)
  const [activeProfileId, setActiveProfileId] = useState('suami');
  const [profileChosen, setProfileChosen] = useState(false);

  // Sync mode: 'server' (Fixed 1-account Drive) vs 'client' (manual OAuth)
  const [serverDriveEnabled, setServerDriveEnabled] = useState(false);
  const [passcodeLocked, setPasscodeLocked] = useState(false);
  const passcodeRef = useRef('');

  // Google Drive sync state
  const [syncStatus, setSyncStatus] = useState('local'); // 'local' | 'saving' | 'saved' | 'needs_sync'
  const [syncMessage, setSyncMessage] = useState(() =>
    isGoogleConfigured() ? 'Hubungkan Drive' : 'Mode Lokal'
  );
  const [driveError, setDriveError] = useState('');
  const [driveAuth, setDriveAuth] = useState({
    token: null,
    expiresAt: 0,
    rootFolderId: null,
    photosFolderId: null,
    dataFileId: null,
  });

  const [photoUrls, setPhotoUrls] = useState({});
  const localPhotosRef = useRef({});
  const syncTimerRef = useRef(null);
  const latestRootRef = useRef(rootData);
  const serverEnabledRef = useRef(false);

  useEffect(() => {
    latestRootRef.current = rootData;
  }, [rootData]);

  useEffect(() => {
    serverEnabledRef.current = serverDriveEnabled;
  }, [serverDriveEnabled]);

  const activeYear = rootData.activeYear;
  const availableYears = useMemo(
    () => Object.keys(rootData.years || {}).sort((a, b) => Number(b) - Number(a)),
    [rootData.years]
  );

  const profiles = useMemo(
    () => (rootData.settings?.profiles?.length ? rootData.settings.profiles : DEFAULT_PROFILES),
    [rootData.settings]
  );

  const resolvedProfileId = useMemo(() => {
    return profiles.some((p) => p.id === activeProfileId) ? activeProfileId : profiles[0].id;
  }, [profiles, activeProfileId]);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === resolvedProfileId) || profiles[0],
    [profiles, resolvedProfileId]
  );

  const switchProfile = useCallback(
    (profileId, pinInput = '') => {
      const target = profiles.find((p) => p.id === profileId);
      if (!target) return { ok: false, error: 'Profil tidak ditemukan.' };
      const requiresPin = (target.id !== resolvedProfileId || !profileChosen) && Boolean(target.pin);
      if (requiresPin && target.pin !== String(pinInput || '')) {
        return { ok: false, error: `Password untuk ${target.name} salah.` };
      }
      setActiveProfileId(profileId);
      setProfileChosen(true);
      try {
        localStorage.setItem(PROFILE_KEY, profileId);
      } catch {}
      return { ok: true };
    },
    [profiles, resolvedProfileId, profileChosen]
  );

  const data = useMemo(() => {
    const yearSlice =
      rootData.years?.[activeYear] || normalizeYearSlice(createDefaultData(), profiles);
    const personal =
      yearSlice.personal?.[resolvedProfileId] || createEmptyPersonalSlice();
    return {
      version: rootData.version,
      updatedAt: rootData.updatedAt,
      settings: rootData.settings,
      ...personal,
    };
  }, [rootData, activeYear, profiles, resolvedProfileId]);

  const persistLocal = useCallback((nextRoot) => {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(nextRoot));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  // Push to Server Fixed Drive
  const pushToServerDrive = useCallback(async (dataToSave) => {
    setSyncStatus('saving');
    setSyncMessage('Menyimpan...');
    try {
      const res = await fetch('/api/drive/data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(passcodeRef.current ? { 'x-app-passcode': passcodeRef.current } : {}),
        },
        body: JSON.stringify(dataToSave),
      });
      if (res.status === 401) {
        setPasscodeLocked(true);
        setSyncStatus('needs_sync');
        setSyncMessage('PIN Diperlukan');
        return;
      }
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || 'Gagal menyimpan ke Drive');
      }
      setSyncStatus('saved');
      setSyncMessage('Tersimpan di Google Drive');
      setDriveError('');
    } catch (err) {
      setDriveError(err.message || 'Gagal sync ke Drive');
      setSyncStatus('needs_sync');
      setSyncMessage('Gagal sync — klik coba lagi');
    }
  }, []);

  // Pull from Server Fixed Drive on startup or unlock
  const syncFromServerDrive = useCallback(
    async (passcodeOverride = null, { notifyOnUpdate = false } = {}) => {
      const code = passcodeOverride !== null ? passcodeOverride : passcodeRef.current;
      try {
        const res = await fetch('/api/drive/data', {
          headers: code ? { 'x-app-passcode': code } : {},
          cache: 'no-store',
        });
        const json = await res.json().catch(() => ({}));

        if (!json.configured) {
          setServerDriveEnabled(false);
          return false;
        }

        setServerDriveEnabled(true);
        if (res.status === 401 || json.locked) {
          setPasscodeLocked(true);
          if (passcodeOverride !== null) {
            setDriveError('PIN salah, coba lagi.');
          }
          return false;
        }

        if (!res.ok) {
          setDriveError(json.error || 'Gagal terhubung ke Google Drive.');
          setSyncStatus('needs_sync');
          setSyncMessage('Perlu Sync');
          return false;
        }

        // Unlocked & connected
        lastPullRef.current = Date.now();
        if (code) {
          passcodeRef.current = code;
          try {
            localStorage.setItem(PASSCODE_KEY, code);
          } catch {}
        }
        setPasscodeLocked(false);
        setDriveError('');

        const localRoot = latestRootRef.current;
        if (json.exists && json.data && typeof json.data === 'object') {
          const remoteTime = new Date(json.modifiedTime || json.data.updatedAt || 0).getTime();
          const localTime = new Date(localRoot.updatedAt || 0).getTime();
          if (remoteTime > localTime) {
            const normalized = normalizeRootData(json.data);
            setRootData(normalized);
            persistLocal(normalized);
            setSyncStatus('saved');
            setSyncMessage('Tersimpan di Google Drive');
            if (notifyOnUpdate) showToast('Data terbaru disinkronkan dari Drive', 'info');
          } else if (remoteTime === localTime) {
            setSyncStatus('saved');
            setSyncMessage('Tersimpan di Google Drive');
          } else {
            await pushToServerDrive(localRoot);
          }
        } else {
          await pushToServerDrive(localRoot);
        }
        return true;
      } catch {
        return false;
      }
    },
    [persistLocal, pushToServerDrive, showToast]
  );

  // Auto-pull latest data when returning to the app / Safari PWA (2-phone sync!)
  useEffect(() => {
    const handleResume = () => {
      if (document.visibilityState !== 'visible') return;
      if (!serverEnabledRef.current || syncTimerRef.current) return;
      if (Date.now() - lastPullRef.current < 15000) return;
      syncFromServerDrive(null, { notifyOnUpdate: true });
    };
    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('focus', handleResume);
    return () => {
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('focus', handleResume);
    };
  }, [syncFromServerDrive]);

  // Load localStorage cache + check Fixed Server Drive on mount
  useEffect(() => {
    let active = true;
    Promise.resolve().then(async () => {
      if (!active) return;
      try {
        const savedPin = localStorage.getItem(PASSCODE_KEY) || '';
        passcodeRef.current = savedPin;

        const savedProfile = localStorage.getItem(PROFILE_KEY);
        if (savedProfile) {
          setActiveProfileId(savedProfile);
          setProfileChosen(true);
        }

        const raw = localStorage.getItem(CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            const normalized = normalizeRootData(parsed);
            latestRootRef.current = normalized;
            setRootData(normalized);
          }
        }
        const rawPhotos = localStorage.getItem(LOCAL_PHOTOS_KEY);
        if (rawPhotos) {
          const parsedPhotos = JSON.parse(rawPhotos);
          localPhotosRef.current = parsedPhotos || {};
          setPhotoUrls((prev) => ({ ...parsedPhotos, ...prev }));
        }
      } catch {
        // Ignore corrupt cache
      } finally {
        if (active) setHydrated(true);
      }

      if (active) {
        await syncFromServerDrive();
      }
    });
    return () => {
      active = false;
    };
  }, [syncFromServerDrive]);

  // Client-side OAuth fallback push
  const pushToClientDrive = useCallback(async (dataToSave, authState) => {
    if (!authState?.token || Date.now() >= authState.expiresAt) {
      if (authState?.token) {
        setSyncStatus('needs_sync');
        setSyncMessage('Sesi Drive berakhir (1 jam) — klik untuk sync');
      }
      return;
    }

    setSyncStatus('saving');
    setSyncMessage('Menyimpan...');
    try {
      const res = await writeDataFile({
        fileId: authState.dataFileId,
        rootFolderId: authState.rootFolderId,
        data: dataToSave,
        token: authState.token,
      });
      setDriveAuth((prev) => ({ ...prev, dataFileId: res.id || prev.dataFileId }));
      setSyncStatus('saved');
      setSyncMessage('Tersimpan di Google Drive');
    } catch (err) {
      if (err.code === 401) {
        setSyncStatus('needs_sync');
        setSyncMessage('Perlu Sync (Refresh Izin)');
      } else {
        setSyncStatus('needs_sync');
        setSyncMessage('Gagal sync — coba lagi');
      }
    }
  }, []);

  const scheduleSync = useCallback(
    (stampedRoot) => {
      persistLocal(stampedRoot);
      if (serverEnabledRef.current) {
        setSyncStatus('saving');
        setSyncMessage('Menyimpan...');
        if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
        syncTimerRef.current = setTimeout(() => {
          syncTimerRef.current = null;
          pushToServerDrive(latestRootRef.current);
        }, 2500);
        return;
      }

      if (driveAuth.token) {
        setSyncStatus('saving');
        setSyncMessage('Menyimpan...');
        if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
        syncTimerRef.current = setTimeout(() => {
          pushToClientDrive(latestRootRef.current, driveAuth);
        }, 2500);
      }
    },
    [driveAuth, persistLocal, pushToClientDrive, pushToServerDrive]
  );

  const updateData = useCallback(
    (updater) => {
      setRootData((prevRoot) => {
        const yr = prevRoot.activeYear;
        const profs = prevRoot.settings?.profiles?.length ? prevRoot.settings.profiles : DEFAULT_PROFILES;
        const pid = profs.some((p) => p.id === resolvedProfileId) ? resolvedProfileId : profs[0].id;
        const prevYearSlice = normalizeYearSlice(prevRoot.years?.[yr], profs);
        const currentFlat = {
          version: prevRoot.version,
          updatedAt: prevRoot.updatedAt,
          settings: prevRoot.settings,
          ...(prevYearSlice.personal?.[pid] || createEmptyPersonalSlice()),
        };
        const nextFlat = typeof updater === 'function' ? updater(currentFlat) : updater;
        const nextPersonal = extractPersonalSlice(nextFlat);

        const nextRoot = {
          ...prevRoot,
          updatedAt: new Date().toISOString(),
          settings: nextFlat.settings || prevRoot.settings,
          years: {
            ...prevRoot.years,
            [yr]: {
              personal: {
                ...prevYearSlice.personal,
                [pid]: nextPersonal,
              },
            },
          },
        };
        scheduleSync(nextRoot);
        return nextRoot;
      });
    },
    [resolvedProfileId, scheduleSync]
  );

  const switchYear = useCallback(
    (yearStr) => {
      const target = String(yearStr);
      setRootData((prevRoot) => {
        if (!prevRoot.years?.[target]) return prevRoot;
        const nextRoot = {
          ...prevRoot,
          activeYear: target,
          updatedAt: new Date().toISOString(),
        };
        scheduleSync(nextRoot);
        return nextRoot;
      });
    },
    [scheduleSync]
  );

  const addYear = useCallback(
    (yearStr, { carryOver = true } = {}) => {
      const target = String(yearStr).trim();
      if (!/^\d{4}$/.test(target)) {
        throw new Error('Tahun harus berupa 4 digit angka (contoh: 2027).');
      }
      setRootData((prevRoot) => {
        if (prevRoot.years?.[target]) {
          const nextRoot = { ...prevRoot, activeYear: target };
          scheduleSync(nextRoot);
          return nextRoot;
        }
        const sourceSlice = prevRoot.years?.[prevRoot.activeYear];
        const profs = prevRoot.settings?.profiles?.length ? prevRoot.settings.profiles : DEFAULT_PROFILES;
        const newSlice = createNewYearSlice(sourceSlice, { carryOver, profiles: profs });
        const nextRoot = {
          ...prevRoot,
          activeYear: target,
          updatedAt: new Date().toISOString(),
          years: {
            ...prevRoot.years,
            [target]: newSlice,
          },
        };
        scheduleSync(nextRoot);
        return nextRoot;
      });
    },
    [scheduleSync]
  );

  const deleteYear = useCallback(
    (yearStr) => {
      const target = String(yearStr);
      setRootData((prevRoot) => {
        const keys = Object.keys(prevRoot.years || {});
        if (keys.length <= 1 || !prevRoot.years?.[target]) return prevRoot;
        const nextYears = { ...prevRoot.years };
        delete nextYears[target];
        const remaining = Object.keys(nextYears).sort((a, b) => Number(b) - Number(a));
        const nextRoot = {
          ...prevRoot,
          activeYear: prevRoot.activeYear === target ? remaining[0] : prevRoot.activeYear,
          updatedAt: new Date().toISOString(),
          years: nextYears,
        };
        scheduleSync(nextRoot);
        return nextRoot;
      });
    },
    [scheduleSync]
  );

  const activeBottomNav = useMemo(() => {
    const nav = activeProfile?.bottomNav;
    return Array.isArray(nav) && nav.length === 3 ? nav : DEFAULT_BOTTOM_NAV;
  }, [activeProfile]);

  const updateActiveProfileBottomNav = useCallback(
    (slots) => {
      if (!Array.isArray(slots) || slots.length !== 3) return;
      setRootData((prevRoot) => {
        const prevProfs = prevRoot.settings?.profiles?.length ? prevRoot.settings.profiles : DEFAULT_PROFILES;
        const nextProfs = prevProfs.map((p) =>
          p.id === resolvedProfileId ? { ...p, bottomNav: [...slots] } : p
        );
        const nextRoot = {
          ...prevRoot,
          updatedAt: new Date().toISOString(),
          settings: {
            ...prevRoot.settings,
            profiles: nextProfs,
          },
        };
        scheduleSync(nextRoot);
        return nextRoot;
      });
      showToast('Menu bawah berhasil disimpan');
    },
    [resolvedProfileId, scheduleSync, showToast]
  );

  const updateActiveProfilePin = useCallback(
    ({ currentPin = '', newPin = '' }) => {
      const target = profiles.find((p) => p.id === resolvedProfileId);
      if (!target) return { ok: false, error: 'Profil tidak ditemukan.' };
      if (target.pin && target.pin !== String(currentPin || '')) {
        return { ok: false, error: 'Password lama salah.' };
      }
      const cleaned = String(newPin || '').trim();
      setRootData((prevRoot) => {
        const prevProfs = prevRoot.settings?.profiles?.length ? prevRoot.settings.profiles : DEFAULT_PROFILES;
        const nextProfs = prevProfs.map((p) =>
          p.id === resolvedProfileId ? { ...p, pin: cleaned } : p
        );
        const nextRoot = {
          ...prevRoot,
          updatedAt: new Date().toISOString(),
          settings: {
            ...prevRoot.settings,
            profiles: nextProfs,
          },
        };
        scheduleSync(nextRoot);
        return nextRoot;
      });
      return { ok: true };
    },
    [profiles, resolvedProfileId, scheduleSync]
  );

  // Client-side OAuth fallback connect
  const connectDrive = useCallback(
    async ({ silent = false } = {}) => {
      if (serverEnabledRef.current) {
        return syncFromServerDrive();
      }
      if (!isGoogleConfigured()) {
        throw new Error('Google Drive belum dikonfigurasi di .env.local');
      }
      setDriveError('');
      setSyncStatus('saving');
      setSyncMessage('Menghubungkan Drive...');
      try {
        const { accessToken, expiresAt } = await requestAccessToken({
          prompt: silent ? '' : 'consent',
        });
        const { rootFolderId, photosFolderId } = await ensureAppFolders(accessToken);
        const existingFile = await findDataFile(rootFolderId, accessToken);

        let dataFileId = existingFile?.id || null;
        let activeRoot = latestRootRef.current;

        if (existingFile) {
          const remoteTime = new Date(existingFile.modifiedTime).getTime();
          const localTime = new Date(activeRoot.updatedAt || 0).getTime();
          if (remoteTime > localTime) {
            const remoteData = await readDataFile(existingFile.id, accessToken);
            if (remoteData && typeof remoteData === 'object') {
              activeRoot = normalizeRootData(remoteData);
              setRootData(activeRoot);
              persistLocal(activeRoot);
            }
          } else if (localTime > remoteTime) {
            const saved = await writeDataFile({
              fileId: existingFile.id,
              rootFolderId,
              data: activeRoot,
              token: accessToken,
            });
            dataFileId = saved.id;
          }
        } else {
          const created = await writeDataFile({
            fileId: null,
            rootFolderId,
            data: activeRoot,
            token: accessToken,
          });
          dataFileId = created.id;
        }

        setDriveAuth({
          token: accessToken,
          expiresAt,
          rootFolderId,
          photosFolderId,
          dataFileId,
        });
        setSyncStatus('saved');
        setSyncMessage('Tersimpan di Google Drive');
        setDriveError('');
        return true;
      } catch (err) {
        setDriveError(err.message || 'Gagal menghubungkan Google Drive.');
        setSyncStatus(driveAuth.token ? 'needs_sync' : 'local');
        setSyncMessage(driveAuth.token ? 'Perlu Sync' : isGoogleConfigured() ? 'Hubungkan Drive' : 'Mode Lokal');
        throw err;
      }
    },
    [driveAuth.token, persistLocal, syncFromServerDrive]
  );

  const uploadPhoto = useCallback(
    async (compressed) => {
      // 1. Fixed Server Drive mode
      if (serverEnabledRef.current) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 20000);
        try {
          const form = new FormData();
          form.append('file', compressed.blob, compressed.fileName);
          const res = await fetch('/api/drive/photos', {
            method: 'POST',
            headers: passcodeRef.current ? { 'x-app-passcode': passcodeRef.current } : {},
            body: form,
            signal: controller.signal,
          });
          if (res.ok) {
            const uploaded = await res.json();
            if (uploaded?.id) {
              setPhotoUrls((prev) => ({ ...prev, [uploaded.id]: compressed.dataUrl }));
              return uploaded.id;
            }
          } else {
            showToast('Upload foto ke Drive gagal, tersimpan lokal saja', 'error');
          }
        } catch {
          showToast('Upload foto ke Drive timeout/gagal, tersimpan lokal saja', 'error');
        } finally {
          clearTimeout(timer);
        }
      }

      // 2. Client OAuth Drive mode
      if (driveAuth.token && Date.now() < driveAuth.expiresAt && driveAuth.photosFolderId) {
        try {
          const uploaded = await uploadPhotoToDrive({
            blob: compressed.blob,
            fileName: compressed.fileName,
            photosFolderId: driveAuth.photosFolderId,
            token: driveAuth.token,
          });
          setPhotoUrls((prev) => ({ ...prev, [uploaded.id]: compressed.dataUrl }));
          return uploaded.id;
        } catch {
          // Fallback
        }
      }

      // 3. Local fallback
      const localId = generateId('localphoto');
      localPhotosRef.current = { ...localPhotosRef.current, [localId]: compressed.dataUrl };
      try {
        localStorage.setItem(LOCAL_PHOTOS_KEY, JSON.stringify(localPhotosRef.current));
      } catch {}
      setPhotoUrls((prev) => ({ ...prev, [localId]: compressed.dataUrl }));
      return localId;
    },
    [driveAuth, showToast]
  );

  const resolvePhotoUrl = useCallback(
    async (photoId) => {
      if (!photoId) return null;
      if (photoUrls[photoId]) return photoUrls[photoId];
      if (localPhotosRef.current[photoId]) return localPhotosRef.current[photoId];

      if (!photoId.startsWith('localphoto_')) {
        if (serverDriveEnabled || serverEnabledRef.current) {
          const directUrl = passcodeRef.current
            ? `/api/drive/photos/${encodeURIComponent(photoId)}?passcode=${encodeURIComponent(passcodeRef.current)}`
            : `/api/drive/photos/${encodeURIComponent(photoId)}`;
          setPhotoUrls((prev) => ({ ...prev, [photoId]: directUrl }));
          return directUrl;
        }

        if (driveAuth.token) {
          try {
            const objUrl = await fetchPhotoObjectUrl(photoId, driveAuth.token);
            setPhotoUrls((prev) => ({ ...prev, [photoId]: objUrl }));
            return objUrl;
          } catch {
            return null;
          }
        }
      }
      return null;
    },
    [driveAuth.token, photoUrls, serverDriveEnabled]
  );

  const downloadFile = (filename, content, mime = 'application/json') => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportBackupJSON = () => {
    downloadFile(`life-app-backup-${getTodayISO()}.json`, JSON.stringify(rootData, null, 2));
  };

  const exportFinanceCSV = () => {
    const cats = Object.fromEntries((data.finance?.categories || []).map((c) => [c.id, c.name]));
    const wallets = Object.fromEntries((data.finance?.wallets || []).map((w) => [w.id, w.name]));
    const rows = [['Tanggal', 'Tipe', 'Judul', 'Nominal', 'Pos Anggaran', 'Dompet', 'Catatan']];
    (data.finance?.transactions || []).forEach((t) => {
      rows.push([
        t.date,
        t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
        `"${(t.title || '').replace(/"/g, '""')}"`,
        t.amount,
        `"${(cats[t.categoryId] || '').replace(/"/g, '""')}"`,
        `"${(wallets[t.walletId] || '').replace(/"/g, '""')}"`,
        `"${(t.note || '').replace(/"/g, '""')}"`,
      ]);
    });
    downloadFile(`life-app-finance-${activeYear}-${getTodayISO()}.csv`, rows.map((r) => r.join(',')).join('\n'), 'text/csv');
  };

  const exportMedsCSV = () => {
    const rows = [['Nama Obat', 'Kegunaan', 'Dosis', 'Untuk', 'Kadaluarsa']];
    (data.health?.meds || []).forEach((m) => {
      rows.push([
        `"${(m.name || '').replace(/"/g, '""')}"`,
        `"${(m.purpose || '').replace(/"/g, '""')}"`,
        `"${(m.dosage || '').replace(/"/g, '""')}"`,
        m.forWho || '',
        m.expiryDate || '',
      ]);
    });
    downloadFile(`life-app-obat-${activeYear}-${getTodayISO()}.csv`, rows.map((r) => r.join(',')).join('\n'), 'text/csv');
  };

  const importBackupJSON = (jsonObj) => {
    if (!jsonObj || typeof jsonObj !== 'object' || (!jsonObj.finance && !jsonObj.years)) {
      throw new Error('Format file backup tidak valid.');
    }
    const normalized = normalizeRootData(jsonObj);
    setRootData(normalized);
    scheduleSync(normalized);
  };

  const syncNow = useCallback(async () => {
    if (serverEnabledRef.current) {
      await pushToServerDrive(latestRootRef.current);
      showToast('Tersimpan di Google Drive');
    } else {
      await pushToClientDrive(latestRootRef.current, driveAuth);
    }
  }, [driveAuth, pushToClientDrive, pushToServerDrive, showToast]);

  const refreshData = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    const minDelay = new Promise((resolve) => setTimeout(resolve, 480));
    try {
      if (serverEnabledRef.current) {
        const [ok] = await Promise.all([
          syncFromServerDrive(null, { notifyOnUpdate: false }),
          minDelay,
        ]);
        showToast(ok ? 'Data terbaru berhasil dimuat' : 'Gagal menyegarkan dari Drive', ok ? 'success' : 'info');
      } else {
        await minDelay;
        showToast('Tampilan diperbarui', 'info');
      }
    } finally {
      setIsRefreshing(false);
    }
  }, [isRefreshing, showToast, syncFromServerDrive]);

  const unlockWithPasscode = useCallback(
    async (pin) => {
      return syncFromServerDrive(pin);
    },
    [syncFromServerDrive]
  );

  return (
    <AppContext.Provider
      value={{
        data,
        hydrated,
        isRefreshing,
        refreshData,
        updateData,
        activeYear,
        availableYears,
        switchYear,
        addYear,
        deleteYear,
        profiles,
        activeProfile,
        activeProfileId: resolvedProfileId,
        needsProfilePick: hydrated && !passcodeLocked && !profileChosen,
        switchProfile,
        updateActiveProfilePin,
        activeBottomNav,
        updateActiveProfileBottomNav,
        activeModule,
        setActiveModule,
        quickAddOpen,
        setQuickAddOpen,
        globalSearchOpen,
        setGlobalSearchOpen,
        settingsOpen,
        setSettingsOpen,
        lightboxSrc,
        setLightboxSrc,
        toast,
        showToast,
        confirmState,
        confirmDelete,
        closeConfirm,
        syncStatus,
        syncMessage,
        driveError,
        serverDriveEnabled,
        passcodeLocked,
        unlockWithPasscode,
        driveConnected: serverDriveEnabled || Boolean(driveAuth.token),
        connectDrive,
        syncNow,
        uploadPhoto,
        resolvePhotoUrl,
        photoUrls,
        exportBackupJSON,
        exportFinanceCSV,
        exportMedsCSV,
        importBackupJSON,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus digunakan di dalam AppProvider');
  return ctx;
}
