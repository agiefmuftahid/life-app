'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getModuleMeta } from '@/lib/modulesConfig';
import Sidebar from '@/components/layout/Sidebar';
import MobileNav from '@/components/layout/MobileNav';
import SyncBadge from '@/components/layout/SyncBadge';
import YearSwitcher from '@/components/layout/YearSwitcher';
import ProfileSwitcher from '@/components/layout/ProfileSwitcher';
import MobileQuickMenu from '@/components/layout/MobileQuickMenu';
import QuickAddModal from '@/components/common/QuickAddModal';
import GlobalSearchModal from '@/components/common/GlobalSearchModal';
import PullToRefresh from '@/components/common/PullToRefresh';
import ModuleSkeleton from '@/components/common/ModuleSkeleton';
import PhotoLightbox from '@/components/common/PhotoLightbox';
import PasscodeGate from '@/components/common/PasscodeGate';
import ProfilePickerGate from '@/components/common/ProfilePickerGate';
import ToastAndConfirm from '@/components/common/ToastAndConfirm';
import SettingsModal from '@/components/modules/SettingsModal';

import HomeModule from '@/components/modules/HomeModule';

const moduleLoading = () => <ModuleSkeleton variant="module" />;

const FinanceModule = dynamic(() => import('@/components/modules/FinanceModule'), { loading: moduleLoading });
const TodoModule = dynamic(() => import('@/components/modules/TodoModule'), { loading: moduleLoading });
const FoodPrepModule = dynamic(() => import('@/components/modules/FoodPrepModule'), { loading: moduleLoading });
const ExerciseModule = dynamic(() => import('@/components/modules/ExerciseModule'), { loading: moduleLoading });
const HealthModule = dynamic(() => import('@/components/modules/HealthModule'), { loading: moduleLoading });
const HomeUpgradeModule = dynamic(() => import('@/components/modules/HomeUpgradeModule'), { loading: moduleLoading });
const KidsModule = dynamic(() => import('@/components/modules/KidsModule'), { loading: moduleLoading });
const TravelModule = dynamic(() => import('@/components/modules/TravelModule'), { loading: moduleLoading });
const BooksModule = dynamic(() => import('@/components/modules/BooksModule'), { loading: moduleLoading });
const ProjectsModule = dynamic(() => import('@/components/modules/ProjectsModule'), { loading: moduleLoading });
const NotesModule = dynamic(() => import('@/components/modules/NotesModule'), { loading: moduleLoading });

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
  const {
    activeModule,
    activeYear,
    activeProfileId,
    hydrated,
    isRefreshing,
    refreshData,
    setGlobalSearchOpen,
  } = useApp();

  // Register lightweight PWA Service Worker
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  const meta = getModuleMeta(activeModule);
  const ActiveComponent = MODULE_MAP[activeModule] || HomeModule;

  return (
    <div className="h-screen w-full flex overflow-hidden bg-[#FAF9F6] text-[#2B2A29]">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Header — 1 baris ramping & aman dari notch/Dynamic Island iPhone */}
        <header className="relative z-30 shrink-0 pt-safe border-b border-[#E8E5DF] bg-[#FFFFFF]/95 backdrop-blur">
          <div className="h-14 md:h-16 px-4 sm:px-6 flex items-center justify-between gap-2">
            <div className="min-w-0 flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#2B2A29] truncate">
                {meta.label}
              </h1>
            </div>

            {/* Mobile: Search + 1 ikon Drive + 1 pill gabungan "Agief · 2026 ▾" */}
            <div className="flex md:hidden items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setGlobalSearchOpen(true)}
                aria-label="Cari di semua modul"
                className="h-8 w-8 rounded-full border border-[#E8E5DF] bg-[#FAF9F6] text-[#6E6A65] hover:text-[#2B2A29] flex items-center justify-center transition"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
              <MobileQuickMenu />
            </div>

            {/* Desktop: kontrol lengkap 1 baris */}
            <div className="hidden md:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setGlobalSearchOpen(true)}
                title="Cari di semua modul (Ctrl+K)"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E5DF] bg-[#FAF9F6] hover:bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#6E6A65] hover:text-[#2B2A29] transition"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Cari...</span>
                <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-[#FFFFFF] border border-[#E8E5DF] text-[#6E6A65]">
                  Ctrl K
                </kbd>
              </button>
              <ProfileSwitcher />
              <YearSwitcher />
              <SyncBadge />
            </div>
          </div>
        </header>

        {/* Scrollable Module Container with Pull-to-Refresh & Skeleton Loading */}
        <PullToRefresh
          onRefresh={refreshData}
          isRefreshing={isRefreshing}
          className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 pb-28 md:pb-8"
        >
          <div className="max-w-6xl mx-auto">
            {!hydrated || isRefreshing ? (
              <ModuleSkeleton variant={activeModule === 'home' ? 'home' : 'module'} />
            ) : (
              <ActiveComponent key={`${activeYear}_${activeProfileId}`} />
            )}
          </div>
        </PullToRefresh>
      </div>

      {/* Mobile Navigation + Global Modals */}
      <MobileNav />
      <QuickAddModal />
      <GlobalSearchModal />
      <SettingsModal />
      <PhotoLightbox />
      <PasscodeGate />
      <ProfilePickerGate />
      <ToastAndConfirm />
    </div>
  );
}
