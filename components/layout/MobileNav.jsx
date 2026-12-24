'use client';

import { useState } from 'react';
import { Home, Wallet, CheckSquare, LayoutGrid, Plus, X, Settings } from 'lucide-react';
import { PILLARS } from '@/lib/modulesConfig';
import { useApp } from '@/context/AppContext';

export default function MobileNav() {
  const { activeModule, setActiveModule, setQuickAddOpen, setSettingsOpen } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSelect = (key) => {
    setActiveModule(key);
    setDrawerOpen(false);
  };

  const navBtn = (key, label, Icon) => {
    const active = activeModule === key;
    return (
      <button
        type="button"
        onClick={() => handleSelect(key)}
        className={`flex flex-col items-center justify-center gap-1 py-2 px-2 flex-1 text-[11px] font-medium transition ${
          active ? 'text-[#4E7A65] font-semibold' : 'text-[#6E6A65]'
        }`}
      >
        <Icon className="h-5 w-5" />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <>
      {/* Floating Action Button (+) Terracotta */}
      <button
        type="button"
        onClick={() => setQuickAddOpen(true)}
        aria-label="Catat Cepat"
        className="md:hidden fixed bottom-20 right-4 z-40 h-14 w-14 rounded-full bg-[#D96B43] hover:bg-[#C25A34] text-white shadow-lg flex items-center justify-center transition active:scale-95"
      >
        <Plus className="h-7 w-7 stroke-[2.75]" />
      </button>

      {/* Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFFFF]/95 backdrop-blur border-t border-[#E8E5DF] flex items-center justify-around px-2 pb-safe">
        {navBtn('home', 'Beranda', Home)}
        {navBtn('finance', 'Finance', Wallet)}
        {navBtn('todos', 'Daily', CheckSquare)}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className={`flex flex-col items-center justify-center gap-1 py-2 px-2 flex-1 text-[11px] font-medium transition ${
            drawerOpen ? 'text-[#4E7A65] font-semibold' : 'text-[#6E6A65]'
          }`}
        >
          <LayoutGrid className="h-5 w-5" />
          <span>Semua</span>
        </button>
      </nav>

      {/* Drawer Semua Modul (11) */}
      {drawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/35 backdrop-blur-[1px]">
          <div
            className="flex-1"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="bg-[#FAF9F6] rounded-t-3xl border-t border-[#E8E5DF] max-h-[82vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8E5DF] bg-[#FFFFFF] rounded-t-3xl">
              <div>
                <h2 className="text-base font-bold text-[#2B2A29]">Semua Modul (11)</h2>
                <p className="text-xs text-[#6E6A65]">Pilih modul untuk dicatat atau dipantau</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    setSettingsOpen(true);
                  }}
                  className="p-2 rounded-xl border border-[#E8E5DF] text-[#6E6A65] hover:bg-[#FAF9F6]"
                  title="Pengaturan"
                >
                  <Settings className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-xl border border-[#E8E5DF] text-[#6E6A65] hover:bg-[#FAF9F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-4 space-y-5 pb-8">
              {PILLARS.map((pillar) => (
                <div key={pillar.id} className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6E6A65] px-1">
                    {pillar.label}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {pillar.modules.map((mod) => {
                      const Icon = mod.icon;
                      const active = activeModule === mod.key;
                      return (
                        <button
                          key={mod.key}
                          type="button"
                          onClick={() => handleSelect(mod.key)}
                          className={`flex items-start gap-2.5 p-3 rounded-2xl border text-left transition ${
                            active
                              ? 'bg-[#4E7A65]/10 border-[#4E7A65] text-[#3F6553]'
                              : 'bg-[#FFFFFF] border-[#E8E5DF] text-[#2B2A29] hover:border-[#4E7A65]/50'
                          }`}
                        >
                          <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${active ? 'text-[#4E7A65]' : 'text-[#6E6A65]'}`} />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">{mod.label}</p>
                            <p className="text-[11px] text-[#6E6A65] line-clamp-1">{mod.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
