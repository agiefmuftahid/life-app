'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, Baby } from 'lucide-react';
import { Doughnut } from 'react-chartjs-2';
import '@/lib/chartSetup';
import { DOUGHNUT_CHART_OPTIONS } from '@/lib/chartSetup';
import { useApp } from '@/context/AppContext';
import { formatDateID, generateId, getTodayISO } from '@/lib/formatters';
import SearchBar from '@/components/common/SearchBar';
import PhotoUploader, { PhotoThumb } from '@/components/common/PhotoUploader';
import FormModal from '@/components/common/FormModal';
import ChartCard from '@/components/common/ChartCard';
import InsightsAndChartRow from '@/components/common/InsightsAndChartRow';

const CATEGORIES = ['Imunisasi & Dokter', 'Milestone', 'Kebutuhan Anak'];

export default function KidsModule() {
  const { data, updateData, confirmDelete, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [date, setDate] = useState(getTodayISO());
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [photoId, setPhotoId] = useState(null);

  const items = useMemo(() => data.kids || [], [data.kids]);

  const openAdd = () => {
    setEditingId(null);
    setDate(getTodayISO());
    setCategory(CATEGORIES[0]);
    setTitle('');
    setNote('');
    setPhotoId(null);
    setModalOpen(true);
  };

  const openEdit = (k) => {
    setEditingId(k.id);
    setDate(k.date || getTodayISO());
    setCategory(k.category || CATEGORIES[0]);
    setTitle(k.title || '');
    setNote(k.note || '');
    setPhotoId(k.photoId || null);
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      date: date || getTodayISO(),
      category,
      title: title.trim(),
      note: note.trim(),
      photoId,
    };
    updateData((prev) => ({
      ...prev,
      kids: editingId
        ? prev.kids.map((k) => (k.id === editingId ? { ...k, ...payload } : k))
        : [{ id: generateId('k'), ...payload }, ...(prev.kids || [])],
    }));
    setEditingId(null);
    setModalOpen(false);
  };

  const deleteItem = (id) => {
    confirmDelete({
      title: 'Hapus Catatan Anak?',
      message: 'Yakin ingin menghapus catatan ini?',
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          kids: prev.kids.filter((k) => k.id !== id),
        }));
        showToast('Catatan dihapus', 'info');
      },
    });
  };

  const filtered = useMemo(
    () =>
      items.filter((k) => {
        if (catFilter !== 'all' && k.category !== catFilter) return false;
        if (search && !`${k.title} ${k.note || ''}`.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
      }),
    [items, catFilter, search]
  );

  const chartData = useMemo(
    () => ({
      labels: CATEGORIES,
      datasets: [
        {
          data: CATEGORIES.map((c) => items.filter((k) => k.category === c).length),
          backgroundColor: ['#D96B43', '#4E7A65', '#D99B26'],
          borderWidth: 0,
        },
      ],
    }),
    [items]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCatFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
              catFilter === 'all' ? 'bg-[#4E7A65] text-white border-[#4E7A65]' : 'bg-[#FFFFFF] text-[#6E6A65] border-[#E8E5DF]'
            }`}
          >
            Semua
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                catFilter === c ? 'bg-[#4E7A65] text-white border-[#4E7A65]' : 'bg-[#FFFFFF] text-[#6E6A65] border-[#E8E5DF]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 flex-1">
          <div className="flex-1">
            <SearchBar value={search} onChange={setSearch} placeholder="Cari catatan anak..." />
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white font-semibold text-xs sm:text-sm py-2 px-3.5 shadow-sm transition"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Catatan</span>
          </button>
        </div>
      </div>

      <InsightsAndChartRow moduleKey="kids" moduleName="Kids / Parenting">
        <ChartCard title="Catatan per Kategori" subtitle="Imunisasi, milestone & kebutuhan" heightClass="h-40">
          <div className="h-full flex items-center justify-center">
            <Doughnut data={chartData} options={DOUGHNUT_CHART_OPTIONS} />
          </div>
        </ChartCard>
      </InsightsAndChartRow>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((k) => (
            <div key={k.id} className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 flex justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Baby className="h-4 w-4 text-rose-500" />
                  <h4 className="text-sm font-bold text-[#2B2A29]">{k.title}</h4>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-medium">
                    {k.category}
                  </span>
                </div>
                <p className="text-xs text-[#6E6A65]">{formatDateID(k.date, { fullMonth: true, relative: true })}</p>
                {k.note && <p className="text-xs text-[#2B2A29]">{k.note}</p>}
              </div>
              <div className="flex items-start gap-1.5">
                <PhotoThumb photoId={k.photoId} className="h-14 w-14" />
                <button
                  type="button"
                  onClick={() => openEdit(k)}
                  className="p-1 text-[#6E6A65] hover:text-[#4E7A65]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteItem(k.id)}
                  className="p-1 text-[#6E6A65] hover:text-[#C84B31]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
      </div>

      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Catatan Kids / Parenting' : 'Tambah Catatan Kids / Parenting'}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-3 py-2 text-sm"
            >
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <input
            type="text"
            required
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul (mis. Imunisasi DPT)"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Catatan detail (mis. berat badan, dokter, dll.)"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <PhotoUploader photoId={photoId} onChange={setPhotoId} label="Upload Foto Momen" />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
          >
            {editingId ? 'Simpan Perubahan' : 'Simpan Catatan'}
          </button>
        </form>
      </FormModal>
    </div>
  );
}
