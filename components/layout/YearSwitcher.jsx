'use client';

import { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronDown, Check, Plus, Trash2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import FormModal from '@/components/common/FormModal';

export default function YearSwitcher() {
  const { activeYear, availableYears, switchYear, addYear, deleteYear } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [newYear, setNewYear] = useState(() => String(Number(activeYear || new Date().getFullYear()) + 1));
  const [carryOver, setCarryOver] = useState(true);
  const [err, setErr] = useState('');
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [menuOpen]);

  const openAddModal = () => {
    const maxYear = Math.max(...availableYears.map((y) => Number(y) || new Date().getFullYear()));
    setNewYear(String(maxYear + 1));
    setCarryOver(true);
    setErr('');
    setMenuOpen(false);
    setModalOpen(true);
  };

  const handleAddYear = (e) => {
    e.preventDefault();
    setErr('');
    try {
      addYear(newYear, { carryOver });
      setModalOpen(false);
    } catch (error) {
      setErr(error.message || 'Tahun tidak valid');
    }
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        title="Pilih atau tambah tahun"
        className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E5DF] bg-[#FAF9F6] hover:bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#2B2A29] transition"
      >
        <Calendar className="h-3.5 w-3.5 text-[#4E7A65]" />
        <span>{activeYear}</span>
        <ChevronDown className="h-3 w-3 text-[#6E6A65]" />
      </button>

      {menuOpen && (
        <div className="absolute left-0 md:left-auto md:right-0 mt-2 w-48 rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] shadow-xl py-1.5 z-40">
          <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#6E6A65]">
            Master Tahun
          </p>
          <div className="max-h-52 overflow-y-auto">
            {availableYears.map((yr) => {
              const isActive = yr === activeYear;
              return (
                <div
                  key={yr}
                  className={`flex items-center justify-between px-3 py-1.5 text-xs transition ${
                    isActive ? 'bg-[#4E7A65]/10 text-[#3F6553] font-bold' : 'text-[#2B2A29] hover:bg-[#FAF9F6]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      switchYear(yr);
                      setMenuOpen(false);
                    }}
                    className="flex items-center gap-2 flex-1 text-left py-0.5"
                  >
                    <span className="w-3.5">
                      {isActive && <Check className="h-3.5 w-3.5 text-[#4E7A65]" />}
                    </span>
                    <span>Tahun {yr}</span>
                  </button>
                  {availableYears.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteYear(yr);
                      }}
                      title={`Hapus tahun ${yr}`}
                      className="p-1 text-[#6E6A65] hover:text-[#C84B31]"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-1 pt-1 border-t border-[#E8E5DF] px-2">
            <button
              type="button"
              onClick={openAddModal}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-xs font-semibold py-2 transition"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Tahun Baru</span>
            </button>
          </div>
        </div>
      )}

      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Tambah Tahun Baru"
        subtitle="Buat ruang pencatatan terpisah untuk tahun baru"
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleAddYear} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#6E6A65] mb-1">Tahun (4 digit)</label>
            <input
              type="number"
              min={2000}
              max={2100}
              required
              autoFocus
              value={newYear}
              onChange={(e) => setNewYear(e.target.value)}
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm font-semibold focus:border-[#4E7A65] focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-2.5 rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={carryOver}
              onChange={(e) => setCarryOver(e.target.checked)}
              className="mt-0.5 rounded border-[#E8E5DF] accent-[#4E7A65]"
            />
            <span className="text-xs text-[#2B2A29] leading-relaxed">
              <strong>Bawa data master dari {activeYear}</strong> (Dompet & saldo terakhir, Pos Anggaran, Resep, Library Obat, & Daftar Alergi). Transaksi & tugas mulai bersih.
            </span>
          </label>

          {err && <p className="text-xs font-medium text-[#C84B31]">{err}</p>}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5 transition"
          >
            Buat & Pindah ke Tahun {newYear || '...'}
          </button>
        </form>
      </FormModal>
    </div>
  );
}
