'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, CheckCircle2, Circle, Repeat } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import '@/lib/chartSetup';
import { BASE_CHART_OPTIONS } from '@/lib/chartSetup';
import { useApp } from '@/context/AppContext';
import { formatDateID, generateId, getTodayISO } from '@/lib/formatters';
import SearchBar from '@/components/common/SearchBar';
import FormModal from '@/components/common/FormModal';
import ChartCard from '@/components/common/ChartCard';
import InsightsAndChartRow from '@/components/common/InsightsAndChartRow';

const PRIORITY_BADGE = {
  Tinggi: 'bg-[#C84B31]/10 text-[#C84B31]',
  Sedang: 'bg-[#D99B26]/15 text-[#9B6D12]',
  Rendah: 'bg-[#4E7A65]/10 text-[#3F6553]',
};

export default function TodoModule() {
  const { data, updateData, confirmDelete, showToast } = useApp();
  const today = getTodayISO();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(today);
  const [priority, setPriority] = useState('Sedang');
  const [recurring, setRecurring] = useState('Tidak');
  const [dayFilter, setDayFilter] = useState('all');
  const [search, setSearch] = useState('');

  const todos = useMemo(() => data.todos || [], [data.todos]);

  const openAdd = () => {
    setEditingId(null);
    setTitle('');
    setDate(today);
    setPriority('Sedang');
    setRecurring('Tidak');
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditingId(t.id);
    setTitle(t.title || '');
    setDate(t.date || today);
    setPriority(t.priority || 'Sedang');
    setRecurring(t.recurring || 'Tidak');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editingId) {
      updateData((prev) => ({
        ...prev,
        todos: prev.todos.map((t) =>
          t.id === editingId
            ? { ...t, title: title.trim(), date: date || today, priority, recurring }
            : t
        ),
      }));
    } else {
      updateData((prev) => ({
        ...prev,
        todos: [
          {
            id: generateId('t'),
            date: date || today,
            title: title.trim(),
            priority,
            recurring,
            done: false,
          },
          ...(prev.todos || []),
        ],
      }));
    }
    setEditingId(null);
    setTitle('');
    setModalOpen(false);
  };

  const toggleTodo = (id) => {
    updateData((prev) => ({
      ...prev,
      todos: prev.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  };

  const doneCount = useMemo(() => todos.filter((t) => t.done).length, [todos]);

  const clearDoneTodos = () => {
    if (doneCount === 0) return;
    confirmDelete({
      title: 'Bersihkan Tugas Selesai?',
      message: `Hapus ${doneCount} tugas yang sudah selesai?`,
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          todos: prev.todos.filter((t) => !t.done),
        }));
        showToast(`${doneCount} tugas selesai dibersihkan`, 'info');
      },
    });
  };

  const deleteTodo = (id) => {
    confirmDelete({
      title: 'Hapus Tugas?',
      message: 'Yakin ingin menghapus tugas ini?',
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          todos: prev.todos.filter((t) => t.id !== id),
        }));
        showToast('Tugas dihapus', 'info');
      },
    });
  };

  const filtered = useMemo(() => {
    return todos.filter((t) => {
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
      if (dayFilter === 'today') return t.date === today;
      if (dayFilter === 'upcoming') return t.date > today;
      if (dayFilter === 'overdue') return !t.done && t.date < today;
      return true;
    });
  }, [todos, search, dayFilter, today]);

  const grouped = useMemo(() => {
    const map = {};
    filtered.forEach((t) => {
      const key = t.date || today;
      if (!map[key]) map[key] = [];
      map[key].push(t);
    });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered, today]);

  const chartData = useMemo(() => {
    const doneCount = todos.filter((t) => t.done).length;
    const pendingCount = todos.length - doneCount;
    return {
      labels: ['Selesai', 'Belum Selesai'],
      datasets: [
        {
          label: 'Jumlah Tugas',
          data: [doneCount, pendingCount],
          backgroundColor: ['#4E7A65', '#D96B43'],
          borderRadius: 8,
        },
      ],
    };
  }, [todos]);

  return (
    <div className="space-y-5">
      <InsightsAndChartRow moduleKey="todos" moduleName="To-Do List">
        <ChartCard title="Progres Tugas" subtitle="Selesai vs belum selesai" heightClass="h-40">
          <Bar data={chartData} options={BASE_CHART_OPTIONS} />
        </ChartCard>
      </InsightsAndChartRow>

      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="grid grid-cols-4 sm:flex gap-1.5">
          {[
            { key: 'all', label: 'Semua' },
            { key: 'today', label: 'Hari Ini' },
            { key: 'upcoming', label: 'Mendatang' },
            { key: 'overdue', label: 'Terlewat' },
          ].map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setDayFilter(f.key)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap text-center transition ${
                dayFilter === f.key
                  ? 'bg-[#4E7A65] text-white border-[#4E7A65]'
                  : 'bg-[#FFFFFF] text-[#6E6A65] border-[#E8E5DF] hover:text-[#2B2A29]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 flex-1">
          <div className="flex-1">
            <SearchBar value={search} onChange={setSearch} placeholder="Cari tugas..." />
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="shrink-0 inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white font-semibold text-xs sm:text-sm py-2 px-3.5 shadow-sm transition"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Tambah Tugas</span>
          </button>
        </div>
      </div>

      {doneCount > 0 && (
        <div className="flex items-center justify-end -mt-2">
          <button
            type="button"
            onClick={clearDoneTodos}
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#6E6A65] hover:text-[#C84B31] transition"
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" />
            <span>Bersihkan Selesai ({doneCount})</span>
          </button>
        </div>
      )}

      {/* Daftar Tugas per Hari */}
      <div className="space-y-4">
          {grouped.length === 0 ? (
            <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-8 text-center text-sm text-[#6E6A65]">
              Tidak ada tugas yang cocok dengan filter ini.
            </div>
          ) : (
            grouped.map(([dateKey, items]) => (
              <div key={dateKey} className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] overflow-hidden">
                <div className="px-4 py-2.5 bg-[#FAF9F6] border-b border-[#E8E5DF] flex items-center justify-between">
                  <span className="text-xs font-bold text-[#2B2A29]">
                    {formatDateID(dateKey, { fullMonth: true, relative: true })}
                  </span>
                  <span className="text-[11px] text-[#6E6A65]">
                    {items.filter((i) => i.done).length}/{items.length} selesai
                  </span>
                </div>
                <div className="divide-y divide-[#E8E5DF]">
                  {items.map((t) => (
                    <div key={t.id} className="px-4 py-3 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => toggleTodo(t.id)}
                        className="flex items-center gap-3 text-left min-w-0 flex-1"
                      >
                        {t.done ? (
                          <CheckCircle2 className="h-5 w-5 text-[#4E7A65] shrink-0" />
                        ) : (
                          <Circle className="h-5 w-5 text-[#6E6A65] shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium truncate ${
                              t.done ? 'line-through text-[#6E6A65]' : 'text-[#2B2A29]'
                            }`}
                          >
                            {t.title}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${PRIORITY_BADGE[t.priority] || ''}`}>
                              {t.priority}
                            </span>
                            {t.recurring && t.recurring !== 'Tidak' && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-[#6E6A65]">
                                <Repeat className="h-3 w-3" /> {t.recurring}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEdit(t)}
                          title="Edit tugas"
                          className="p-1.5 rounded-lg text-[#6E6A65] hover:text-[#4E7A65] hover:bg-[#FAF9F6]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTodo(t.id)}
                          title="Hapus tugas"
                          className="p-1.5 rounded-lg text-[#6E6A65] hover:text-[#C84B31] hover:bg-[#FAF9F6]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
      </div>

      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Tugas' : 'Tambah Tugas Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-[#6E6A65] mb-1">Nama Tugas</label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Apa yang perlu dikerjakan?"
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Tanggal</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] px-2.5 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Prioritas</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
              >
                <option value="Tinggi">Tinggi</option>
                <option value="Sedang">Sedang</option>
                <option value="Rendah">Rendah</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Berulang</label>
              <select
                value={recurring}
                onChange={(e) => setRecurring(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
              >
                <option value="Tidak">Tidak</option>
                <option value="Harian">Harian</option>
                <option value="Mingguan">Mingguan</option>
                <option value="Bulanan">Bulanan</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white font-semibold text-sm py-2.5 transition"
          >
            {editingId ? 'Simpan Perubahan' : 'Simpan Tugas'}
          </button>
        </form>
      </FormModal>
    </div>
  );
}
