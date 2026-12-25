'use client';

import { useState } from 'react';
import { LayoutGrid, Plus, X, Settings, SlidersHorizontal, RotateCcw, Check } from 'lucide-react';
import { ALL_MODULES, PILLARS, getModuleMeta } from '@/lib/modulesConfig';
import { DEFAULT_BOTTOM_NAV } from '@/lib/defaultData';
import { useApp } from '@/context/AppContext';

export default function MobileNav() {
  const {
    activeModule,
    setActiveModule,
    setQuickAddOpen,
    setSettingsOpen,
    activeProfile,
    activeBottomNav,
    updateActiveProfileBottomNav,
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [draftSlots, setDraftSlots] = useState(DEFAULT_BOTTOM_NAV);
  const [selectedSlotIdx, setSelectedSlotIdx] = useState(0);

  const handleSelect = (key) => {
    setActiveModule(key);
    setDrawerOpen(false);
    setCustomizing(false);
  };

  const openCustomize = () => {
    setDraftSlots([...activeBottomNav]);
    setSelectedSlotIdx(0);
    setCustomizing(true);
  };

  const assignModuleToSlot = (modKey) => {
    setDraftSlots((prev) => {
      const next = [...prev];
      const existingIdx = next.indexOf(modKey);
      if (existingIdx !== -1 && existingIdx !== selectedSlotIdx) {
        // Swap cleanly so there are no duplicate shortcuts
        next[existingIdx] = next[selectedSlotIdx];
      }
      next[selectedSlotIdx] = modKey;
      return next;
    });
  };

  const saveCustomNav = () => {
    updateActiveProfileBottomNav(draftSlots);
    setCustomizing(false);
    setDrawerOpen(false);
  };

  const navBtn = (key) => {
    const meta = getModuleMeta(key);
    const Icon = meta.icon;
    const active = activeModule === meta.key;
    return (
      <button
        key={meta.key}
        type="button"
        onClick={() => handleSelect(meta.key)}
        className={`flex flex-col items-center justify-center gap-0.5 py-2 px-1 flex-1 min-w-0 text-[10px] font-medium transition ${
          active ? 'text-[#4E7A65] font-semibold' : 'text-[#6E6A65]'
        }`}
      >
        <Icon className="h-5 w-5 shrink-0" />
        <span className="truncate max-w-full">{meta.shortLabel || meta.label}</span>
      </button>
    );
  };

  const previewSlotBtn = (slotIdx) => {
    const meta = getModuleMeta(draftSlots[slotIdx]);
    const Icon = meta.icon;
    const isSelected = selectedSlotIdx === slotIdx;
    return (
      <button
        type="button"
        onClick={() => setSelectedSlotIdx(slotIdx)}
        className={`flex flex-col items-center justify-center gap-0.5 py-2 px-1 flex-1 min-w-0 rounded-xl border-2 text-[10px] font-semibold transition ${
          isSelected
            ? 'border-[#4E7A65] bg-[#4E7A65]/10 text-[#3F6553]'
            : 'border-dashed border-[#E8E5DF] bg-[#FAF9F6] text-[#6E6A65]'
        }`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="truncate max-w-full">{meta.shortLabel || meta.label}</span>
      </button>
    );
  };

  return (
    <>
      {/* Bottom Navigation Bar — 5 slot simetris (3 slot bisa diatur user + tombol (+) tengah + Semua) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFFFF]/95 backdrop-blur border-t border-[#E8E5DF] flex items-center justify-around px-1.5 pb-safe">
        {navBtn(activeBottomNav[0])}
        {navBtn(activeBottomNav[1])}

        {/* Center Quick Add (+) Button */}
        <div className="flex-1 flex items-center justify-center py-1">
          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            aria-label="Catat Cepat"
            className="h-11 w-11 rounded-2xl bg-[#D96B43] hover:bg-[#C25A34] text-white shadow-md flex items-center justify-center transition active:scale-95"
          >
            <Plus className="h-6 w-6 stroke-[2.75]" />
          </button>
        </div>

        {navBtn(activeBottomNav[2])}

        <button
          type="button"
          onClick={() => {
            setCustomizing(false);
            setDrawerOpen(true);
          }}
          className={`flex flex-col items-center justify-center gap-0.5 py-2 px-1 flex-1 min-w-0 text-[10px] font-medium transition ${
            drawerOpen ? 'text-[#4E7A65] font-semibold' : 'text-[#6E6A65]'
          }`}
        >
          <LayoutGrid className="h-5 w-5 shrink-0" />
          <span>Semua</span>
        </button>
      </nav>

      {/* Drawer Semua Modul & Kustomisasi Menu Bawah */}
      {drawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-[#2B2A29]/45">
          <div
            className="flex-1"
            onClick={() => {
              setDrawerOpen(false);
              setCustomizing(false);
            }}
          />
          <div className="bg-[#FAF9F6] rounded-t-3xl border-t border-[#E8E5DF] max-h-[85vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E8E5DF] bg-[#FFFFFF] rounded-t-3xl">
              <h2 className="text-base font-bold text-[#2B2A29]">
                {customizing ? 'Atur Menu Bawah' : 'Semua Modul'}
              </h2>
              <div className="flex items-center gap-1.5">
                {!customizing ? (
                  <>
                    <button
                      type="button"
                      onClick={openCustomize}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] text-xs font-semibold text-[#2B2A29] hover:border-[#4E7A65]"
                      title="Atur shortcut menu bawah"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 text-[#4E7A65]" />
                      <span>Atur Menu</span>
                    </button>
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
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDraftSlots([...DEFAULT_BOTTOM_NAV])}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] text-xs font-semibold text-[#6E6A65] hover:text-[#2B2A29]"
                    title="Reset ke bawaan"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (customizing) {
                      setCustomizing(false);
                    } else {
                      setDrawerOpen(false);
                    }
                  }}
                  className="p-2 rounded-xl border border-[#E8E5DF] text-[#6E6A65] hover:bg-[#FAF9F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {customizing ? (
              <div className="overflow-y-auto p-4 space-y-4 pb-8">
                {/* Preview 5 slot bottom bar */}
                <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-3 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] text-[#6E6A65]">
                    <span>Ketuk slot yang ingin diganti, lalu pilih modul di bawah:</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {previewSlotBtn(0)}
                    {previewSlotBtn(1)}
                    <div className="flex flex-col items-center justify-center py-1 px-1.5 opacity-60">
                      <div className="h-8 w-8 rounded-xl bg-[#D96B43] text-white flex items-center justify-center">
                        <Plus className="h-4 w-4" />
                      </div>
                    </div>
                    {previewSlotBtn(2)}
                    <div className="flex flex-col items-center justify-center gap-0.5 py-2 px-1 flex-1 min-w-0 rounded-xl bg-[#FAF9F6] text-[10px] text-[#6E6A65] opacity-60">
                      <LayoutGrid className="h-4 w-4" />
                      <span>Semua</span>
                    </div>
                  </div>
                </div>

                {/* Pilihan semua modul termasuk Beranda */}
                <div className="grid grid-cols-3 gap-2">
                  {ALL_MODULES.map((mod) => {
                    const Icon = mod.icon;
                    const assignedIdx = draftSlots.indexOf(mod.key);
                    const isCurrentSlot = assignedIdx === selectedSlotIdx;
                    const isOtherSlot = assignedIdx !== -1 && !isCurrentSlot;
                    return (
                      <button
                        key={mod.key}
                        type="button"
                        onClick={() => assignModuleToSlot(mod.key)}
                        className={`relative flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border text-center transition ${
                          isCurrentSlot
                            ? 'bg-[#4E7A65] border-[#4E7A65] text-white shadow-sm'
                            : isOtherSlot
                            ? 'bg-[#4E7A65]/10 border-[#4E7A65]/40 text-[#3F6553]'
                            : 'bg-[#FFFFFF] border-[#E8E5DF] text-[#2B2A29] hover:border-[#4E7A65]/50'
                        }`}
                      >
                        <Icon className="h-5 w-5 shrink-0" />
                        <span className="text-[11px] font-semibold truncate w-full">
                          {mod.shortLabel || mod.label}
                        </span>
                        {assignedIdx !== -1 && (
                          <span
                            className={`absolute top-1.5 right-1.5 h-4 w-4 rounded-full text-[9px] font-bold flex items-center justify-center ${
                              isCurrentSlot
                                ? 'bg-white text-[#4E7A65]'
                                : 'bg-[#4E7A65] text-white'
                            }`}
                          >
                            {assignedIdx + 1}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={saveCustomNav}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5 shadow-sm transition"
                  >
                    <Check className="h-4 w-4" />
                    <span>Simpan Menu untuk {activeProfile?.name}</span>
                  </button>
                  <p className="text-[11px] text-center text-[#6E6A65]">
                    Pengaturan ini khusus profil {activeProfile?.name} dan otomatis tersinkron.
                  </p>
                </div>
              </div>
            ) : (
              <div className="overflow-y-auto p-4 space-y-5 pb-8">
                {!activeBottomNav.includes('home') && (() => {
                  const homeMeta = getModuleMeta('home');
                  const HomeIcon = homeMeta.icon;
                  const active = activeModule === 'home';
                  return (
                    <button
                      type="button"
                      onClick={() => handleSelect('home')}
                      className={`w-full flex items-center gap-2.5 p-3 rounded-2xl border text-left transition ${
                        active
                          ? 'bg-[#4E7A65]/10 border-[#4E7A65] text-[#3F6553]'
                          : 'bg-[#FFFFFF] border-[#E8E5DF] text-[#2B2A29] hover:border-[#4E7A65]/50'
                      }`}
                    >
                      <HomeIcon className={`h-5 w-5 shrink-0 ${active ? 'text-[#4E7A65]' : 'text-[#6E6A65]'}`} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{homeMeta.label}</p>
                        <p className="text-[11px] text-[#6E6A65] line-clamp-1">{homeMeta.desc}</p>
                      </div>
                    </button>
                  );
                })()}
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
            )}
          </div>
        </div>
      )}
    </>
  );
}
