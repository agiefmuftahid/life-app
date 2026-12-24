'use client';

import { Home, Plus, Settings } from 'lucide-react';
import { PILLARS } from '@/lib/modulesConfig';
import { useApp } from '@/context/AppContext';

export default function Sidebar() {
  const { activeModule, setActiveModule, setQuickAddOpen, setSettingsOpen, data } = useApp();

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:border-r md:border-[#E8E5DF] md:bg-[#FFFFFF] h-full shrink-0">
      {/* Brand + Global Quick Add */}
      <div className="p-4 border-b border-[#E8E5DF] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-[#4E7A65] flex items-center justify-center text-white font-bold text-sm">
              L
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-[#2B2A29]">life-app</h1>
              <p className="text-[11px] text-[#6E6A65] truncate max-w-[130px]">
                Halo, {data?.settings?.userName || 'Keluarga'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title="Pengaturan & Backup"
            className="p-1.5 rounded-lg text-[#6E6A65] hover:bg-[#FAF9F6] hover:text-[#2B2A29] transition"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setQuickAddOpen(true)}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#D96B43] hover:bg-[#C25A34] text-white font-semibold text-sm py-2.5 px-3 shadow-sm transition active:scale-[0.99]"
        >
          <Plus className="h-4 w-4 stroke-[2.75]" />
          <span>Catat Cepat</span>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        <div>
          <button
            type="button"
            onClick={() => setActiveModule('home')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition ${
              activeModule === 'home'
                ? 'bg-[#4E7A65]/10 text-[#3F6553] font-semibold'
                : 'text-[#2B2A29] hover:bg-[#FAF9F6]'
            }`}
          >
            <Home className="h-4 w-4 shrink-0" />
            <span>Beranda</span>
          </button>
        </div>

        {PILLARS.map((pillar) => (
          <div key={pillar.id} className="space-y-1">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#6E6A65]">
              {pillar.label}
            </p>
            <div className="space-y-0.5">
              {pillar.modules.map((mod) => {
                const Icon = mod.icon;
                const active = activeModule === mod.key;
                return (
                  <button
                    key={mod.key}
                    type="button"
                    onClick={() => setActiveModule(mod.key)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition ${
                      active
                        ? 'bg-[#4E7A65]/10 text-[#3F6553] font-semibold'
                        : 'text-[#2B2A29] hover:bg-[#FAF9F6] font-medium'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#4E7A65]' : 'text-[#6E6A65]'}`} />
                    <span className="truncate">{mod.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
