'use client';

import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  CheckSquare,
  Wallet,
  Dumbbell,
  Landmark,
  Calendar as CalendarIcon,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { aggregateCalendarEvents, MODULE_COLORS } from '@/lib/calendarAggregator';
import { addDaysISO, daysUntil, formatDateID, formatRupiah, getTodayISO } from '@/lib/formatters';

const DAYS_HEADER = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export default function HomeModule() {
  const { data, setActiveModule, activeYear } = useApp();
  const today = getTodayISO();
  const [selectedDate, setSelectedDate] = useState(today);
  const [moduleFilter, setModuleFilter] = useState('all');
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return { year: Number(activeYear) || now.getFullYear(), month: now.getMonth() };
  });

  const summary = useMemo(() => {
    const todosToday = (data.todos || []).filter((t) => t.date === today);
    const todosDone = todosToday.filter((t) => t.done).length;

    const expenseToday = (data.finance?.transactions || [])
      .filter((t) => t.type === 'expense' && t.date === today)
      .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

    const monthKey = today.slice(0, 7);
    const expenseMonth = (data.finance?.transactions || [])
      .filter((t) => t.type === 'expense' && t.date?.startsWith(monthKey))
      .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

    const weekStart = addDaysISO(today, -6);
    const logsWeek = (data.exercise?.logs || []).filter((l) => l.date >= weekStart && l.date <= today);
    const minsWeek = logsWeek.reduce((acc, l) => acc + (Number(l.duration) || 0), 0);

    const totalBalance = (data.finance?.wallets || []).reduce(
      (acc, w) => acc + (Number(w.balance) || 0),
      0
    );

    return {
      todosTodayCount: todosToday.length,
      todosDone,
      expenseToday,
      expenseMonth,
      sessionsWeek: logsWeek.length,
      minsWeek,
      totalBalance,
    };
  }, [data, today]);

  const urgentAlerts = useMemo(() => {
    const alerts = [];

    const overdueCount = (data.todos || []).filter((t) => !t.done && t.date && t.date < today).length;
    if (overdueCount > 0) {
      alerts.push({
        id: 'overdue',
        module: 'todos',
        text: `${overdueCount} tugas sudah melewati jadwal`,
        tone: 'text-[#C84B31] bg-[#C84B31]/10 border-[#C84B31]/20',
      });
    }

    const expiringMeds = (data.health?.meds || []).filter((m) => {
      const d = daysUntil(m.expiryDate);
      return d !== null && d <= 30;
    });
    if (expiringMeds.length > 0) {
      alerts.push({
        id: 'meds',
        module: 'health',
        text: `${expiringMeds.length} obat mendekati / lewat kadaluarsa`,
        tone: 'text-[#9B6D12] bg-[#D99B26]/12 border-[#D99B26]/25',
      });
    }

    const monthKey = today.slice(0, 7);
    const overBudget = (data.finance?.categories || []).filter((cat) => {
      if (!cat.limit || cat.limit <= 0) return false;
      const spent = (data.finance?.transactions || [])
        .filter((t) => t.type === 'expense' && t.categoryId === cat.id && t.date?.startsWith(monthKey))
        .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
      return spent / cat.limit >= 0.9;
    });
    if (overBudget.length > 0) {
      alerts.push({
        id: 'budget',
        module: 'finance',
        text: `${overBudget.length} pos anggaran bulan ini sudah ≥ 90%`,
        tone: 'text-[#C25A34] bg-[#D96B43]/10 border-[#D96B43]/25',
      });
    }

    return alerts;
  }, [data, today]);

  const allEvents = useMemo(() => aggregateCalendarEvents(data), [data]);

  const monthPrefix = `${viewMonth.year}-${String(viewMonth.month + 1).padStart(2, '0')}`;

  const monthCounts = useMemo(() => {
    const counts = {};
    allEvents.forEach((ev) => {
      if (ev.date?.startsWith(monthPrefix)) {
        counts[ev.module] = (counts[ev.module] || 0) + 1;
      }
    });
    return counts;
  }, [allEvents, monthPrefix]);

  const eventsByDate = useMemo(() => {
    const map = {};
    allEvents.forEach((ev) => {
      if (moduleFilter !== 'all' && ev.module !== moduleFilter) return;
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    });
    return map;
  }, [allEvents, moduleFilter]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewMonth.year, viewMonth.month, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(viewMonth.year, viewMonth.month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < startWeekday; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const mStr = String(viewMonth.month + 1).padStart(2, '0');
      const dStr = String(day).padStart(2, '0');
      cells.push(`${viewMonth.year}-${mStr}-${dStr}`);
    }
    return cells;
  }, [viewMonth]);

  const prevMonth = () => {
    setViewMonth((prev) =>
      prev.month === 0 ? { year: prev.year - 1, month: 11 } : { year: prev.year, month: prev.month - 1 }
    );
  };

  const nextMonth = () => {
    setViewMonth((prev) =>
      prev.month === 11 ? { year: prev.year + 1, month: 0 } : { year: prev.year, month: prev.month + 1 }
    );
  };

  const selectedEvents = eventsByDate[selectedDate] || [];

  return (
    <div className="space-y-5">
      {/* 4 Kartu Ringkasan Bersih */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setActiveModule('todos')}
          className="text-left rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 hover:border-[#4E7A65]/50 transition shadow-sm"
        >
          <div className="flex items-center justify-between text-[#6E6A65] mb-2">
            <span className="text-xs font-medium">Tugas Hari Ini</span>
            <CheckSquare className="h-4 w-4 text-[#D96B43]" />
          </div>
          <p className="text-lg sm:text-xl font-bold text-[#2B2A29]">
            {summary.todosDone}/{summary.todosTodayCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('finance')}
          className="text-left rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 hover:border-[#4E7A65]/50 transition shadow-sm"
        >
          <div className="flex items-center justify-between text-[#6E6A65] mb-2">
            <span className="text-xs font-medium">Pengeluaran</span>
            <Wallet className="h-4 w-4 text-[#D96B43]" />
          </div>
          <p className="text-lg sm:text-xl font-bold text-[#2B2A29] truncate">
            {formatRupiah(summary.expenseToday)}
          </p>
          <p className="text-[11px] text-[#6E6A65] mt-0.5 truncate">
            Bulan ini: {formatRupiah(summary.expenseMonth)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('exercise')}
          className="text-left rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 hover:border-[#4E7A65]/50 transition shadow-sm"
        >
          <div className="flex items-center justify-between text-[#6E6A65] mb-2">
            <span className="text-xs font-medium">Olahraga 7 Hari</span>
            <Dumbbell className="h-4 w-4 text-[#4E7A65]" />
          </div>
          <p className="text-lg sm:text-xl font-bold text-[#2B2A29]">
            {summary.sessionsWeek} sesi
            <span className="text-xs font-normal text-[#6E6A65] ml-1.5">({summary.minsWeek}m)</span>
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('finance')}
          className="text-left rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 hover:border-[#4E7A65]/50 transition shadow-sm"
        >
          <div className="flex items-center justify-between text-[#6E6A65] mb-2">
            <span className="text-xs font-medium">Total Saldo</span>
            <Landmark className="h-4 w-4 text-[#4E7A65]" />
          </div>
          <p className="text-lg sm:text-xl font-bold text-[#4E7A65] truncate">
            {formatRupiah(summary.totalBalance)}
          </p>
        </button>
      </div>

      {/* Peringatan Penting Otomatis — hanya tampil jika ada hal mendesak */}
      {urgentAlerts.length > 0 && (
        <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-3.5 space-y-2 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#2B2A29]">
            <AlertTriangle className="h-3.5 w-3.5 text-[#D96B43]" />
            <span>Perlu Perhatian</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {urgentAlerts.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setActiveModule(a.module)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition hover:opacity-85 ${a.tone}`}
              >
                <span>{a.text}</span>
                <ArrowRight className="h-3 w-3 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Kalender Modern + Panel Agenda */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-3xl border border-[#E8E5DF] bg-[#FFFFFF] shadow-sm overflow-hidden">
          {/* Header Kalender */}
          <div className="px-4 sm:px-5 py-3.5 bg-[#FAF9F6]/80 border-b border-[#E8E5DF] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-xl bg-[#4E7A65] text-white flex items-center justify-center shrink-0 shadow-sm">
                <CalendarIcon className="h-4 w-4" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-[#2B2A29] truncate">
                {MONTHS_ID[viewMonth.month]} {viewMonth.year}
              </h2>
            </div>

            <div className="inline-flex items-center rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] p-0.5 shrink-0">
              <button
                type="button"
                onClick={prevMonth}
                aria-label="Bulan sebelumnya"
                className="p-1.5 rounded-lg text-[#6E6A65] hover:bg-[#FAF9F6] hover:text-[#2B2A29] transition"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setViewMonth({ year: now.getFullYear(), month: now.getMonth() });
                  setSelectedDate(today);
                }}
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#4E7A65] hover:bg-[#4E7A65]/10 whitespace-nowrap transition"
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={nextMonth}
                aria-label="Bulan berikutnya"
                className="p-1.5 rounded-lg text-[#6E6A65] hover:bg-[#FAF9F6] hover:text-[#2B2A29] transition"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Grid Hari */}
          <div className="p-3 sm:p-5">
            <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center">
              {DAYS_HEADER.map((d, i) => (
                <div
                  key={d}
                  className={`py-1.5 text-[11px] font-semibold uppercase tracking-wider ${
                    i === 0 || i === 6 ? 'text-[#D96B43]/80' : 'text-[#6E6A65]'
                  }`}
                >
                  {d}
                </div>
              ))}

              {calendarCells.map((iso, idx) => {
                if (!iso) return <div key={`empty_${idx}`} className="h-11 sm:h-12" />;
                const dayNum = parseInt(iso.split('-')[2], 10);
                const evs = eventsByDate[iso] || [];
                const isToday = iso === today;
                const isSelected = iso === selectedDate;
                const uniqueModules = [...new Set(evs.map((e) => e.module))].slice(0, 4);

                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedDate(iso)}
                    className={`h-11 sm:h-12 rounded-2xl flex flex-col items-center justify-center gap-1 transition active:scale-95 ${
                      isSelected
                        ? 'bg-[#4E7A65] text-white font-bold shadow-sm'
                        : isToday
                        ? 'bg-[#D96B43]/10 text-[#C25A34] ring-1 ring-[#D96B43]/40 font-bold'
                        : evs.length > 0
                        ? 'bg-[#FAF9F6] hover:bg-[#4E7A65]/10 text-[#2B2A29] font-semibold'
                        : 'hover:bg-[#FAF9F6] text-[#2B2A29]/85'
                    }`}
                  >
                    <span className="text-xs sm:text-sm leading-none">{dayNum}</span>
                    <div className="flex items-center gap-0.5 h-1.5">
                      {uniqueModules.map((mod) => (
                        <span
                          key={mod}
                          className={`h-1.5 w-1.5 rounded-full ${
                            isSelected ? 'bg-white/90' : MODULE_COLORS[mod]?.dot || 'bg-gray-400'
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Legenda Interaktif Simetris (Filter Kalender per Modul) */}
          <div className="px-3 sm:px-5 py-3 bg-[#FAF9F6]/80 border-t border-[#E8E5DF] grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {Object.entries(MODULE_COLORS).map(([key, meta]) => {
              const active = moduleFilter === key;
              const count = monthCounts[key] || 0;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setModuleFilter((prev) => (prev === key ? 'all' : key))}
                  title={`Filter kalender: ${meta.label}`}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition ${
                    active
                      ? 'bg-[#4E7A65] text-white border-[#4E7A65] shadow-sm'
                      : 'bg-[#FFFFFF] text-[#2B2A29] border-[#E8E5DF] hover:border-[#4E7A65]/50'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${active ? 'bg-white' : meta.dot}`}
                  />
                  <span className="truncate">{meta.label}</span>
                  {count > 0 && (
                    <span
                      className={`text-[10px] font-bold ${
                        active ? 'text-white/85' : 'text-[#6E6A65]'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Panel Agenda Tanggal Terpilih */}
        <div className="rounded-3xl border border-[#E8E5DF] bg-[#FFFFFF] shadow-sm overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 bg-[#FAF9F6]/80 border-b border-[#E8E5DF] flex items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold text-[#2B2A29] truncate">
              {formatDateID(selectedDate, { fullMonth: true, relative: true })}
            </h3>
            {selectedEvents.length > 0 && (
              <span className="rounded-full bg-[#4E7A65]/10 text-[#3F6553] px-2.5 py-0.5 text-[11px] font-bold shrink-0">
                {selectedEvents.length} agenda
              </span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2.5 max-h-[340px]">
            {selectedEvents.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center gap-2 text-[#6E6A65]">
                <div className="h-10 w-10 rounded-2xl bg-[#FAF9F6] border border-[#E8E5DF] flex items-center justify-center">
                  <CalendarIcon className="h-4 w-4 text-[#6E6A65]/70" />
                </div>
                <p className="text-xs">Belum ada agenda di tanggal ini.</p>
              </div>
            ) : (
              selectedEvents.map((ev) => {
                const modStyle = MODULE_COLORS[ev.module] || {};
                return (
                  <div
                    key={ev.id}
                    className="rounded-2xl border border-[#E8E5DF] bg-[#FAF9F6]/70 p-3 flex items-center justify-between gap-2.5 hover:border-[#4E7A65]/40 transition"
                  >
                    <div className="min-w-0 space-y-1">
                      <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${modStyle.badge}`}>
                        {modStyle.label}
                      </span>
                      <p className="text-xs sm:text-sm font-semibold text-[#2B2A29] truncate">{ev.title}</p>
                      <p className="text-[11px] text-[#6E6A65] truncate">{ev.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveModule(ev.module)}
                      className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-[11px] font-semibold px-2.5 py-1.5 transition"
                    >
                      <span>Buka</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
