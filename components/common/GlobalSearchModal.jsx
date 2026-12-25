'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ALL_MODULES, getModuleMeta } from '@/lib/modulesConfig';
import { formatDateID, formatRupiah } from '@/lib/formatters';
import { normalizeTags } from '@/components/common/TagInput';

export default function GlobalSearchModal() {
  const { globalSearchOpen, setGlobalSearchOpen, data, setActiveModule } = useApp();
  const [query, setQuery] = useState('');

  // Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setGlobalSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape' && globalSearchOpen) {
        setGlobalSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [globalSearchOpen, setGlobalSearchOpen]);

  const handleClose = () => {
    setGlobalSearchOpen(false);
    setQuery('');
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !data) return [];
    const items = [];

    const push = (moduleKey, title, subtitle) => {
      if (items.length >= 30) return;
      items.push({ id: `${moduleKey}_${items.length}`, moduleKey, title, subtitle });
    };

    // Finance
    (data.finance?.transactions || []).forEach((t) => {
      if (`${t.title} ${t.note || ''}`.toLowerCase().includes(q)) {
        push(
          'finance',
          t.title,
          `${t.type === 'income' ? '+' : '-'}${formatRupiah(t.amount)} • ${formatDateID(t.date)}`
        );
      }
    });

    // To-Do
    (data.todos || []).forEach((t) => {
      if (`${t.title} ${t.priority || ''}`.toLowerCase().includes(q)) {
        push('todos', t.title, `${t.done ? 'Selesai' : 'Belum'} • ${formatDateID(t.date)}`);
      }
    });

    // Food Prep
    (data.food?.recipes || []).forEach((r) => {
      if (`${r.title} ${r.category || ''} ${r.ingredients || ''} ${normalizeTags(r).join(' ')}`.toLowerCase().includes(q)) {
        push('food', r.title, `Resep • ${r.category || 'Masakan'}`);
      }
    });
    (data.food?.groceries || []).forEach((g) => {
      if (`${g.name} ${normalizeTags(g).join(' ')}`.toLowerCase().includes(q)) {
        push('food', g.name, g.checked ? 'Belanja (Sudah dibeli)' : 'Daftar Belanja');
      }
    });
    (data.food?.planner || []).forEach((p) => {
      if (`${p.menu} ${p.day} ${p.meal}`.toLowerCase().includes(q)) {
        push('food', p.menu, `Meal Plan • ${p.day} (${p.meal})`);
      }
    });

    // Exercise
    (data.exercise?.logs || []).forEach((l) => {
      if (`${l.type} ${l.note || ''} ${normalizeTags(l).join(' ')}`.toLowerCase().includes(q)) {
        push('exercise', l.type, `${l.duration} menit • ${formatDateID(l.date)}`);
      }
    });

    // Health
    (data.health?.meds || []).forEach((m) => {
      if (`${m.name} ${m.purpose || ''} ${normalizeTags(m).join(' ')}`.toLowerCase().includes(q)) {
        push('health', m.name, m.purpose || `Obat (${m.forWho})`);
      }
    });
    (data.health?.allergies || []).forEach((a) => {
      if (`${a.trigger} ${a.forWho || ''} ${a.reaction || ''}`.toLowerCase().includes(q)) {
        push('health', `Alergi: ${a.trigger}`, `${a.forWho} • ${a.severity}`);
      }
    });
    (data.health?.illnesses || []).forEach((i) => {
      if (`${i.diagnosis} ${i.who || ''} ${i.doctor || ''}`.toLowerCase().includes(q)) {
        push('health', i.diagnosis, `Riwayat Sakit • ${formatDateID(i.date)}`);
      }
    });

    // Home Upgrade
    (data.homeUpgrade || []).forEach((h) => {
      if (`${h.title} ${h.note || ''} ${h.status || ''}`.toLowerCase().includes(q)) {
        push('homeUpgrade', h.title, `${h.status} • Target ${formatRupiah(h.estimate)}`);
      }
    });

    // Kids
    (data.kids || []).forEach((k) => {
      if (`${k.title} ${k.category || ''} ${k.note || ''}`.toLowerCase().includes(q)) {
        push('kids', k.title, `${k.category} • ${formatDateID(k.date)}`);
      }
    });

    // Travel
    (data.travel || []).forEach((tr) => {
      if (`${tr.name} ${tr.destination || ''}`.toLowerCase().includes(q)) {
        push('travel', tr.name, `${tr.destination || ''} • ${formatDateID(tr.startDate)}`);
      }
    });

    // Books
    (data.books || []).forEach((b) => {
      if (`${b.title} ${b.author || ''} ${b.notes || ''} ${normalizeTags(b).join(' ')}`.toLowerCase().includes(q)) {
        push('books', b.title, `${b.author || 'Buku'} • ${b.status}`);
      }
    });

    // Projects
    (data.projects || []).forEach((p) => {
      const subText = (p.subtasks || []).map((s) => s.title).join(' ');
      if (`${p.title} ${subText}`.toLowerCase().includes(q)) {
        push('projects', p.title, `${p.status} • Deadline ${formatDateID(p.deadline)}`);
      }
    });

    // Notes
    (data.notes || []).forEach((n) => {
      if (`${n.title} ${n.content || ''} ${normalizeTags(n).join(' ')}`.toLowerCase().includes(q)) {
        push('notes', n.title, (n.content || '').slice(0, 60));
      }
    });

    return items;
  }, [query, data]);

  if (!globalSearchOpen) return null;

  const jumpTo = (moduleKey) => {
    setActiveModule(moduleKey);
    handleClose();
  };

  return (
    <div className="fixed inset-0 z-[75] flex items-start justify-center bg-[#2B2A29]/45 p-4 pt-12 sm:pt-20">
      <div className="fixed inset-0" onClick={handleClose} />
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
        {/* Search Input */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#E8E5DF]">
          <Search className="h-4 w-4 text-[#4E7A65] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari di semua modul (resep, obat, transaksi, catatan...)"
            className="flex-1 text-sm text-[#2B2A29] placeholder:text-[#6E6A65] focus:outline-none bg-transparent"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs text-[#6E6A65] hover:text-[#2B2A29] px-1.5"
            >
              Hapus
            </button>
          )}
          <button
            type="button"
            onClick={handleClose}
            className="p-1 rounded-lg text-[#6E6A65] hover:bg-[#FAF9F6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results or Quick Jump */}
        <div className="overflow-y-auto p-3 space-y-2">
          {!query.trim() ? (
            <div className="space-y-2.5 p-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6A65]">
                Lompat Cepat ke Modul
              </p>
              <div className="grid grid-cols-3 gap-2">
                {ALL_MODULES.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <button
                      key={mod.key}
                      type="button"
                      onClick={() => jumpTo(mod.key)}
                      className="flex items-center gap-2 rounded-xl border border-[#E8E5DF] bg-[#FAF9F6]/70 hover:bg-[#FFFFFF] hover:border-[#4E7A65]/50 px-2.5 py-2 text-left transition"
                    >
                      <Icon className="h-4 w-4 text-[#4E7A65] shrink-0" />
                      <span className="text-xs font-semibold text-[#2B2A29] truncate">
                        {mod.shortLabel || mod.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#6E6A65]">
              Tidak ada hasil untuk &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="divide-y divide-[#E8E5DF]">
              {results.map((item) => {
                const meta = getModuleMeta(item.moduleKey);
                const Icon = meta.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpTo(item.moduleKey)}
                    className="w-full flex items-center justify-between gap-3 py-2.5 px-2 hover:bg-[#FAF9F6] rounded-xl text-left transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-8 w-8 rounded-xl bg-[#4E7A65]/10 text-[#4E7A65] flex items-center justify-center shrink-0">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-[#2B2A29] truncate">{item.title}</p>
                        <p className="text-[11px] text-[#6E6A65] truncate">
                          <span className="font-medium text-[#4E7A65]">{meta.shortLabel || meta.label}</span>
                          {item.subtitle ? ` • ${item.subtitle}` : ''}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-[#6E6A65] shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
