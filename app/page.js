'use client';

import { useEffect } from 'react';
import { Settings } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getModuleMeta } from '@/lib/modulesConfig';
import Sidebar from '@/components/layout/Sidebar';
import MobileNav from '@/components/layout/MobileNav';
import SyncBadge from '@/components/layout/SyncBadge';
import YearSwitcher from '@/components/layout/YearSwitcher';
import ProfileSwitcher from '@/components/layout/ProfileSwitcher';
import { PERSONAL_MODULES } from '@/lib/defaultData';
import QuickAddModal from '@/components/common/QuickAddModal';
import PhotoLightbox from '@/components/common/PhotoLightbox';
import PasscodeGate from '@/components/common/PasscodeGate';
import SettingsModal from '@/components/modules/SettingsModal';

import HomeModule from '@/components/modules/HomeModule';
import FinanceModule from '@/components/modules/FinanceModule';
import TodoModule from '@/components/modules/TodoModule';
import FoodPrepModule from '@/components/modules/FoodPrepModule';
import ExerciseModule from '@/components/modules/ExerciseModule';
import HealthModule from '@/components/modules/HealthModule';
import HomeUpgradeModule from '@/components/modules/HomeUpgradeModule';
import KidsModule from '@/components/modules/KidsModule';
import TravelModule from '@/components/modules/TravelModule';
import BooksModule from '@/components/modules/BooksModule';
import ProjectsModule from '@/components/modules/ProjectsModule';
import NotesModule from '@/components/modules/NotesModule';

const MODULE_MAP = {
  home: HomeModule,
  finance: FinanceModule,
  todos: TodoModule,
  food: FoodPrepModule,
  exercise: ExerciseModule,
  health: HealthModule,
  homeUpgrade: HomeUpgradeModule,
  kids: KidsModule,
  travel: TravelModule,
  books: BooksModule,
  projects: ProjectsModule,
  notes: NotesModule,
};

export default function LifeAppShell() {
  const { activeModule, activeYear, activeProfile, activeProfileId, setSettingsOpen, hydrated } = useApp();

  // Register lightweight PWA Service Worker
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  const meta = getModuleMeta(activeModule);
  const ActiveComponent = MODULE_MAP[activeModule] || HomeModule;
  const isPersonalModule = PERSONAL_MODULES.includes(activeModule);

  return (
    <div className="h-screen w-full flex overflow-hidden bg-[#FAF9F6] text-[#2B2A29]">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Header */}
        <header className="relative z-30 shrink-0 h-16 px-4 sm:px-6 border-b border-[#E8E5DF] bg-[#FFFFFF]/90 backdrop-blur flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#2B2A29] truncate">
                {meta.label}
              </h1>
              {activeModule !== 'home' && (
                <span
                  className={`hidden sm:inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    isPersonalModule
                      ? 'bg-[#D96B43]/10 text-[#C25A34]'
                      : 'bg-[#4E7A65]/10 text-[#3F6553]'
                  }`}
                >
                  {isPersonalModule ? `Personal • ${activeProfile?.name}` : 'Bersama'}
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-[#6E6A65] truncate">{meta.desc}</p>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <ProfileSwitcher />
            <YearSwitcher />
            <SyncBadge />
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Pengaturan"
              className="md:hidden p-2 rounded-xl border border-[#E8E5DF] text-[#6E6A65] hover:bg-[#FAF9F6]"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Module Container */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 pb-28 md:pb-8">
          <div className="max-w-6xl mx-auto">
            {hydrated ? (
              <ActiveComponent key={`${activeYear}_${activeProfileId}`} />
            ) : (
              <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-8 text-center text-sm text-[#6E6A65]">
                Memuat data life-app...
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Mobile Navigation + Global Modals */}
      <MobileNav />
      <QuickAddModal />
      <SettingsModal />
      <PhotoLightbox />
      <PasscodeGate />
    </div>
  );
}
