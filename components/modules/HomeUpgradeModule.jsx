'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, Hammer, PiggyBank } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import '@/lib/chartSetup';
import { RUPIAH_CHART_OPTIONS } from '@/lib/chartSetup';
import { useApp } from '@/context/AppContext';
import { formatRupiah, generateId } from '@/lib/formatters';
import RupiahInput from '@/components/common/RupiahInput';
import SearchBar from '@/components/common/SearchBar';
import PhotoUploader, { PhotoThumb } from '@/components/common/PhotoUploader';
import FormModal from '@/components/common/FormModal';
import ChartCard from '@/components/common/ChartCard';
import InsightsAndChartRow from '@/components/common/InsightsAndChartRow';

const STATUSES = ['Ide', 'Nabung', 'Proses', 'Selesai'];

export default function HomeUpgradeModule() {
  const { data, updateData, confirmDelete, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [title, setTitle] = useState('');
  const [estimate, setEstimate] = useState(0);
  const [saved, setSaved] = useState(0);
  const [status, setStatus] = useState('Nabung');
  const [note, setNote] = useState('');
  const [photoId, setPhotoId] = useState(null);

  const items = useMemo(() => data.homeUpgrade || [], [data.homeUpgrade]);

  const openAdd = () => {
    setEditingId(null);
    setTitle('');
    setEstimate(0);
    setSaved(0);
    setStatus('Nabung');
    setNote('');
    setPhotoId(null);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setTitle(item.title || '');
    setEstimate(Number(item.estimate) || 0);
    setSaved(Number(item.saved) || 0);
    setStatus(item.status || 'Nabung');
    setNote(item.note || '');
    setPhotoId(item.photoId || null);
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      estimate: Number(estimate) || 0,
      saved: Number(saved) || 0,
      status,
      note: note.trim(),
      photoId,
    };
    updateData((prev) => ({
      ...prev,
      homeUpgrade: editingId
        ? prev.homeUpgrade.map((i) => (i.id === editingId ? { ...i, ...payload } : i))
        : [{ id: generateId('hu'), ...payload }, ...(prev.homeUpgrade || [])],
    }));
    setEditingId(null);
    setModalOpen(false);
  };

  const addSaving100k = (id) => {
    updateData((prev) => ({
      ...prev,
      homeUpgrade: prev.homeUpgrade.map((i) =>
        i.id === id ? { ...i, saved: (Number(i.saved) || 0) + 100000 } : i
      ),
    }));
  };

  const updateStatus = (id, nextStatus) => {
    updateData((prev) => ({
      ...prev,
      homeUpgrade: prev.homeUpgrade.map((i) => (i.id === id ? { ...i, status: nextStatus } : i)),
    }));
  };

  const deleteItem = (id) => {
    confirmDelete({
      title: 'Hapus Rencana?',
      message: 'Yakin ingin menghapus rencana Home Upgrade ini?',
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          homeUpgrade: prev.homeUpgrade.filter((i) => i.id !== id),
        }));
        showToast('Rencana dihapus', 'info');
      },
    });
  };

  const filtered = useMemo(
    () =>
      items.filter(
        (i) => !search || `${i.title} ${i.note || ''}`.toLowerCase().includes(search.toLowerCase())
      ),
    [items, search]
  );

  const chartData = useMemo(() => {
    const totalEstimate = items.reduce((acc, i) => acc + (Number(i.estimate) || 0), 0);
    const totalSaved = items.reduce((acc, i) => acc + (Number(i.saved) || 0), 0);
    return {
      labels: ['Estimasi Total', 'Tabungan Terkumpul'],
      datasets: [
        {
          label: 'Rupiah',
          data: [totalEstimate, totalSaved],
          backgroundColor: ['#D96B43', '#4E7A65'],
          borderRadius: 8,
        },
      ],
    };
  }, [items]);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Cari rencana home upgrade..." />
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white font-semibold text-xs sm:text-sm py-2 px-3.5 shadow-sm transition"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Rencana</span>
        </button>
      </div>

      <InsightsAndChartRow moduleKey="homeUpgrade" moduleName="Home Upgrade">
        <ChartCard title="Progres Dana Home Upgrade" subtitle="Estimasi vs tabungan terkumpul" heightClass="h-40">
          <Bar data={chartData} options={RUPIAH_CHART_OPTIONS} />
        </ChartCard>
      </InsightsAndChartRow>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((item) => {
            const pct = item.estimate > 0 ? Math.min(100, Math.round((item.saved / item.estimate) * 100)) : 0;
            return (
              <div key={item.id} className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 space-y-3">
                <div className="flex justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Hammer className="h-4 w-4 text-[#4E7A65]" />
                      <h4 className="text-sm font-bold text-[#2B2A29]">{item.title}</h4>
                      <select
                        value={item.status}
                        onChange={(e) => updateStatus(item.id, e.target.value)}
                        className="text-[11px] font-semibold rounded-lg border border-[#E8E5DF] bg-[#FAF9F6] px-2 py-0.5"
                      >
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    {item.note && <p className="text-xs text-[#6E6A65]">{item.note}</p>}
                  </div>
                  <div className="flex items-start gap-1.5">
                    <PhotoThumb photoId={item.photoId} className="h-14 w-14" />
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="p-1 text-[#6E6A65] hover:text-[#4E7A65]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      className="p-1 text-[#6E6A65] hover:text-[#C84B31]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#4E7A65]">Terkumpul: {formatRupiah(item.saved)}</span>
                    <span className="text-[#6E6A65]">Target: {formatRupiah(item.estimate)} ({pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#FAF9F6] border border-[#E8E5DF] overflow-hidden">
                    <div className="h-full bg-[#4E7A65] rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => addSaving100k(item.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-xs font-semibold px-3 py-1.5 transition"
                >
                  <PiggyBank className="h-3.5 w-3.5" />
                  <span>+ Tabung 100rb</span>
                </button>
              </div>
            );
          })}
      </div>

      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Rencana Home Upgrade' : 'Tambah Rencana Home Upgrade'}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <input
            type="text"
            required
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nama rencana (mis. Rak Sepatu Kayu)"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-3 py-2 text-sm"
          >
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Estimasi Biaya</label>
              <RupiahInput value={estimate} onChange={setEstimate} placeholder="Rp 1.000.000" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Tabungan Terkumpul</label>
              <RupiahInput value={saved} onChange={setSaved} placeholder="Rp 0" />
            </div>
          </div>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Catatan ukuran / toko / referensi"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <PhotoUploader photoId={photoId} onChange={setPhotoId} label="Upload Foto Referensi" />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
          >
            {editingId ? 'Simpan Perubahan' : 'Simpan Rencana'}
          </button>
        </form>
      </FormModal>
    </div>
  );
}
