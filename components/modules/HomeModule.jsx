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
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { aggregateCalendarEvents, MODULE_COLORS } from '@/lib/calendarAggregator';
import { addDaysISO, formatDateID, formatRupiah, getTodayISO } from '@/lib/formatters';

const DAYS_HEADER = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export default function HomeModule() {
  const { data, setActiveModule, activeYear } = useApp();
  const today = getTodayISO();
  const [selectedDate, setSelectedDate] = useState(today);
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return { year: Number(activeYear) || now.getFullYear(), month: now.getMonth() };
  });

  // Ringkasan cepat hari ini
  const summary = useMemo(() => {
    const todosToday = (data.todos || []).filter((t) => t.date === today);
    const todosDone = todosToday.filter((t) => t.done).length;

    const expenseToday = (data.finance?.transactions || [])
      .filter((t) => t.type === 'expense' && t.date === today)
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
      sessionsWeek: logsWeek.length,
      minsWeek,
      totalBalance,
    };
  }, [data, today]);

  // Calendar events
  const eventsByDate = useMemo(() => {
    const all = aggregateCalendarEvents(data);
    const map = {};
    all.forEach((ev) => {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    });
    return map;
  }, [data]);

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
    <div className="space-y-6">
      {/* Summary 4 Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setActiveModule('todos')}
          className="text-left rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 hover:border-[#4E7A65]/50 transition"
        >
          <div className="flex items-center justify-between text-[#6E6A65] mb-2">
            <span className="text-xs font-medium">Tugas Hari Ini</span>
            <CheckSquare className="h-4 w-4 text-[#D96B43]" />
          </div>
          <p className="text-xl font-bold text-[#2B2A29]">
            {summary.todosDone}/{summary.todosTodayCount}
          </p>
          <p className="text-[11px] text-[#6E6A65] mt-0.5">Selesai hari ini</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('finance')}
          className="text-left rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 hover:border-[#4E7A65]/50 transition"
        >
          <div className="flex items-center justify-between text-[#6E6A65] mb-2">
            <span className="text-xs font-medium">Pengeluaran Hari Ini</span>
            <Wallet className="h-4 w-4 text-[#D96B43]" />
          </div>
          <p className="text-xl font-bold text-[#2B2A29] truncate">
            {formatRupiah(summary.expenseToday)}
          </p>
          <p className="text-[11px] text-[#6E6A65] mt-0.5">Klik untuk catat</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('exercise')}
          className="text-left rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 hover:border-[#4E7A65]/50 transition"
        >
          <div className="flex items-center justify-between text-[#6E6A65] mb-2">
            <span className="text-xs font-medium">Olahraga 7 Hari</span>
            <Dumbbell className="h-4 w-4 text-[#4E7A65]" />
          </div>
          <p className="text-xl font-bold text-[#2B2A29]">
            {summary.sessionsWeek} sesi
          </p>
          <p className="text-[11px] text-[#6E6A65] mt-0.5">Total {summary.minsWeek} menit</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('finance')}
          className="text-left rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 hover:border-[#4E7A65]/50 transition"
        >
          <div className="flex items-center justify-between text-[#6E6A65] mb-2">
            <span className="text-xs font-medium">Total Saldo</span>
            <Landmark className="h-4 w-4 text-[#4E7A65]" />
          </div>
          <p className="text-xl font-bold text-[#4E7A65] truncate">
            {formatRupiah(summary.totalBalance)}
          </p>
          <p className="text-[11px] text-[#6E6A65] mt-0.5">
            {(data.finance?.wallets || []).length} dompet aktif
          </p>
        </button>
      </div>

      {/* Kalender Terpadu + Agenda Hari Terpilih */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-[#4E7A65]" />
              <h2 className="text-base font-bold text-[#2B2A29]">
                Kalender Terpadu — {MONTHS_ID[viewMonth.month]} {viewMonth.year}
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={prevMonth}
                className="p-1.5 rounded-lg border border-[#E8E5DF] text-[#6E6A65] hover:bg-[#FAF9F6]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setViewMonth({ year: now.getFullYear(), month: now.getMonth() });
                  setSelectedDate(today);
                }}
                className="px-2.5 py-1 rounded-lg border border-[#E8E5DF] text-xs font-medium text-[#2B2A29] hover:bg-[#FAF9F6]"
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={nextMonth}
                className="p-1.5 rounded-lg border border-[#E8E5DF] text-[#6E6A65] hover:bg-[#FAF9F6]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Grid Kalender */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {DAYS_HEADER.map((d) => (
              <div key={d} className="py-1.5 text-[11px] font-semibold text-[#6E6A65]">
                {d}
              </div>
            ))}
            {calendarCells.map((iso, idx) => {
              if (!iso) return <div key={`empty_${idx}`} className="h-12 sm:h-14" />;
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
                  className={`h-12 sm:h-14 rounded-xl flex flex-col items-center justify-center gap-1 border transition ${
                    isSelected
                      ? 'border-[#4E7A65] bg-[#4E7A65]/10 font-bold text-[#3F6553]'
                      : isToday
                      ? 'border-[#D96B43]/50 bg-[#D96B43]/5 font-semibold text-[#D96B43]'
                      : 'border-transparent hover:bg-[#FAF9F6] text-[#2B2A29]'
                  }`}
                >
                  <span className="text-xs sm:text-sm">{dayNum}</span>
                  <div className="flex items-center gap-0.5 h-1.5">
                    {uniqueModules.map((mod) => (
                      <span
                        key={mod}
                        className={`h-1.5 w-1.5 rounded-full ${MODULE_COLORS[mod]?.dot || 'bg-gray-400'}`}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Legenda 6 Modul */}
          <div className="flex flex-wrap gap-3 pt-2 border-t border-[#E8E5DF]">
            {Object.entries(MODULE_COLORS).map(([key, meta]) => (
              <div key={key} className="flex items-center gap-1.5 text-[11px] text-[#6E6A65]">
                <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                <span>{meta.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Panel Agenda Tanggal Terpilih */}
        <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 sm:p-5 flex flex-col">
          <div className="pb-3 border-b border-[#E8E5DF]">
            <p className="text-xs font-medium text-[#6E6A65]">Agenda Tanggal</p>
            <h3 className="text-base font-bold text-[#2B2A29]">
              {formatDateID(selectedDate, { fullMonth: true, relative: true })}
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto py-3 space-y-2.5 max-h-[340px]">
            {selectedEvents.length === 0 ? (
              <p className="text-sm text-[#6E6A65] py-8 text-center">
                Tidak ada agenda tercatat di tanggal ini.
              </p>
            ) : (
              selectedEvents.map((ev) => {
                const modStyle = MODULE_COLORS[ev.module] || {};
                return (
                  <div
                    key={ev.id}
                    className="rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] p-3 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0 space-y-1">
                      <span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-semibold ${modStyle.badge}`}>
                        {modStyle.label}
                      </span>
                      <p className="text-sm font-semibold text-[#2B2A29] truncate">{ev.title}</p>
                      <p className="text-xs text-[#6E6A65] truncate">{ev.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveModule(ev.module)}
                      className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-[#4E7A65] hover:bg-[#3F6553] text-white text-[11px] font-semibold px-2.5 py-1.5 transition"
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
