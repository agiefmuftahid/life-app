'use client';

import { Cloud, CloudOff, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { isGoogleConfigured } from '@/lib/driveSync';

export default function SyncBadge() {
  const { syncStatus, syncMessage, driveConnected, serverDriveEnabled, connectDrive, syncNow, setSettingsOpen } = useApp();

  const handleClick = async () => {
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

  let badgeStyle = 'bg-[#FFFFFF] border-[#E8E5DF] text-[#6E6A65] hover:bg-[#FAF9F6]';
  let Icon = CloudOff;

  if (syncStatus === 'saved') {
    badgeStyle = 'bg-[#4E7A65]/10 border-[#4E7A65]/25 text-[#3F6553]';
    Icon = CheckCircle2;
  } else if (syncStatus === 'saving') {
    badgeStyle = 'bg-amber-50 border-amber-200 text-amber-800';
    Icon = RefreshCw;
  } else if (syncStatus === 'needs_sync') {
    badgeStyle = 'bg-[#D96B43]/10 border-[#D96B43]/30 text-[#C25A34]';
    Icon = AlertCircle;
  } else if (driveConnected) {
    Icon = Cloud;
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Status sinkronisasi Google Drive"
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${badgeStyle}`}
    >
      <Icon className={`h-3.5 w-3.5 ${syncStatus === 'saving' ? 'animate-spin' : ''}`} />
      <span className="hidden sm:inline">{syncMessage}</span>
      <span className="sm:hidden">
        {syncStatus === 'saved'
          ? 'Drive OK'
          : syncStatus === 'saving'
          ? 'Sync...'
          : syncStatus === 'needs_sync'
          ? 'Sync!'
          : isGoogleConfigured()
          ? 'Login Drive'
          : 'Lokal'}
      </span>
    </button>
  );
}
