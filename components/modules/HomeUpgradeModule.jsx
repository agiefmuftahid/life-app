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
  const [detailItem, setDetailItem] = useState(null);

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
      <InsightsAndChartRow moduleKey="homeUpgrade" moduleName="Home Upgrade">
        <ChartCard title="Progres Dana Home Upgrade" subtitle="Estimasi vs tabungan terkumpul" heightClass="h-40">
          <Bar data={chartData} options={RUPIAH_CHART_OPTIONS} />
        </ChartCard>
      </InsightsAndChartRow>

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

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {filtered.map((item) => {
          const pct = item.estimate > 0 ? Math.min(100, Math.round((item.saved / item.estimate) * 100)) : 0;
          return (
            <div
              key={item.id}
              onClick={() => setDetailItem(item)}
              className="group cursor-pointer rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] shadow-sm hover:border-[#4E7A65]/50 transition overflow-hidden flex flex-col"
            >
              <div className="relative w-full aspect-[4/3] bg-[#FAF9F6] border-b border-[#E8E5DF] overflow-hidden flex items-center justify-center">
                {item.photoId ? (
                  <PhotoThumb photoId={item.photoId} className="w-full h-full rounded-none border-0" />
                ) : (
                  <Hammer className="h-7 w-7 text-[#4E7A65]/35" />
                )}
                <div
                  className="absolute top-1.5 right-1.5 flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="p-1.5 rounded-lg bg-white/90 border border-[#E8E5DF] text-[#6E6A65] hover:text-[#4E7A65] shadow-sm"
                    title="Edit rencana"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteItem(item.id)}
                    className="p-1.5 rounded-lg bg-white/90 border border-[#E8E5DF] text-[#6E6A65] hover:text-[#C84B31] shadow-sm"
                    title="Hapus rencana"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
                <span className="absolute bottom-1.5 left-1.5 rounded-md bg-white/90 border border-[#E8E5DF] px-1.5 py-0.5 text-[10px] font-semibold text-[#2B2A29]">
                  {item.status}
                </span>
              </div>

              <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <h4 className="text-xs sm:text-sm font-bold text-[#2B2A29] line-clamp-2 leading-snug">
                    {item.title}
                  </h4>
                  {item.note && <p className="text-[11px] text-[#6E6A65] line-clamp-2">{item.note}</p>}
                </div>

                <div className="space-y-1.5 pt-1" onClick={(e) => e.stopPropagation()}>
                  <div className="text-[11px] font-semibold text-[#4E7A65] truncate">
                    {formatRupiah(item.saved)}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[#6E6A65]">
                    <span className="truncate">Target {formatRupiah(item.estimate)}</span>
                    <span className="shrink-0 font-semibold">{pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#FAF9F6] border border-[#E8E5DF] overflow-hidden">
                    <div className="h-full bg-[#4E7A65] rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <button
                    type="button"
                    onClick={() => addSaving100k(item.id)}
                    className="w-full inline-flex items-center justify-center gap-1 rounded-lg bg-[#4E7A65] hover:bg-[#3F6553] text-white text-[10px] font-semibold py-1 transition"
                  >
                    <PiggyBank className="h-3 w-3" />
                    <span>+100rb</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Detail Home Upgrade */}
      <FormModal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.title || 'Detail Rencana'}
        maxWidth="max-w-md"
      >
        {detailItem && (() => {
          const pct = detailItem.estimate > 0 ? Math.min(100, Math.round((detailItem.saved / detailItem.estimate) * 100)) : 0;
          return (
            <div className="space-y-4">
              {detailItem.photoId && (
                <PhotoThumb photoId={detailItem.photoId} className="w-full h-52 rounded-2xl" />
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#6E6A65]">Status Rencana</span>
                <select
                  value={detailItem.status}
                  onChange={(e) => {
                    const next = e.target.value;
                    updateStatus(detailItem.id, next);
                    setDetailItem((prev) => (prev ? { ...prev, status: next } : null));
                  }}
                  className="text-xs font-semibold rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] px-2.5 py-1.5"
                >
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] p-3 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[#4E7A65]">Terkumpul: {formatRupiah(detailItem.saved)}</span>
                  <span className="text-[#6E6A65]">Target: {formatRupiah(detailItem.estimate)} ({pct}%)</span>
                </div>
                <div className="h-2 rounded-full bg-[#FFFFFF] border border-[#E8E5DF] overflow-hidden">
                  <div className="h-full bg-[#4E7A65] rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addSaving100k(detailItem.id);
                    setDetailItem((prev) => (prev ? { ...prev, saved: (Number(prev.saved) || 0) + 100000 } : null));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-xs font-semibold px-3 py-1.5 transition"
                >
                  <PiggyBank className="h-3.5 w-3.5" />
                  <span>+ Tabung 100rb</span>
                </button>
              </div>
              {detailItem.note && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6E6A65] mb-1">Catatan</p>
                  <p className="text-xs text-[#2B2A29] leading-relaxed">{detailItem.note}</p>
                </div>
              )}
              <div className="flex items-center gap-2 pt-2 border-t border-[#E8E5DF]">
                <button
                  type="button"
                  onClick={() => {
                    const target = detailItem;
                    setDetailItem(null);
                    openEdit(target);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] hover:bg-[#F3F0EA] text-xs font-semibold text-[#2B2A29] py-2"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit Rencana</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = detailItem.id;
                    setDetailItem(null);
                    deleteItem(id);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C84B31]/30 bg-[#C84B31]/5 hover:bg-[#C84B31]/10 text-xs font-semibold text-[#C84B31] px-3.5 py-2"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          );
        })()}
      </FormModal>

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
