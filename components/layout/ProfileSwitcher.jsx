'use client';

import { useEffect, useRef, useState } from 'react';
import { User, ChevronDown, Check } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function ProfileSwitcher() {
  const { profiles, activeProfile, activeProfileId, switchProfile } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Ganti profil personal (tersimpan per perangkat)"
        className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E5DF] bg-[#FAF9F6] hover:bg-[#FFFFFF] px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-[#2B2A29] transition"
      >
        <User className="h-3.5 w-3.5 text-[#D96B43]" />
        <span className="max-w-[70px] sm:max-w-[96px] truncate">{activeProfile?.name || 'Profil'}</span>
        <ChevronDown className="h-3 w-3 text-[#6E6A65]" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] shadow-xl py-1.5 z-40">
          <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#6E6A65]">
            Profil Personal
          </p>
          {profiles.map((p) => {
            const active = p.id === activeProfileId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  switchProfile(p.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 text-xs text-left transition ${
                  active ? 'bg-[#D96B43]/10 text-[#C25A34] font-bold' : 'text-[#2B2A29] hover:bg-[#FAF9F6]'
                }`}
              >
                <span className="w-3.5">
                  {active && <Check className="h-3.5 w-3.5 text-[#D96B43]" />}
                </span>
                <span className="truncate">{p.name}</span>
              </button>
            );
          })}
          <p className="px-3 pt-1.5 pb-1 mt-1 border-t border-[#E8E5DF] text-[10px] text-[#6E6A65] leading-snug">
            Berlaku untuk To-Do, Exercise, Books, Projects &amp; Notes.
          </p>
        </div>
      )}
    </div>
  );
}
