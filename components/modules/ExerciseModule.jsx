'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, Dumbbell, Target } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import '@/lib/chartSetup';
import { BASE_CHART_OPTIONS } from '@/lib/chartSetup';
import { useApp } from '@/context/AppContext';
import { formatDateID, generateId, getTodayISO } from '@/lib/formatters';
import SearchBar from '@/components/common/SearchBar';
import PhotoUploader, { PhotoThumb } from '@/components/common/PhotoUploader';
import FormModal from '@/components/common/FormModal';
import ChartCard from '@/components/common/ChartCard';
import InsightsAndChartRow from '@/components/common/InsightsAndChartRow';
import TagInput, { TagBadges, normalizeTags } from '@/components/common/TagInput';

export default function ExerciseModule() {
  const { data, updateData, confirmDelete, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logEditingId, setLogEditingId] = useState(null);
  const [targetModalOpen, setTargetModalOpen] = useState(false);
  const [targetEditingId, setTargetEditingId] = useState(null);
  const [detailLog, setDetailLog] = useState(null);

  // Log form
  const [type, setType] = useState('');
  const [duration, setDuration] = useState(30);
  const [date, setDate] = useState(getTodayISO());
  const [tags, setTags] = useState([]);
  const [note, setNote] = useState('');
  const [photoId, setPhotoId] = useState(null);

  // Target form
  const [tName, setTName] = useState('');
  const [tCurrent, setTCurrent] = useState(0);
  const [tGoal, setTGoal] = useState(4);
  const [tUnit, setTUnit] = useState('sesi');

  const exercise = useMemo(() => data.exercise || { streak: 0, targets: [], logs: [] }, [data.exercise]);
  const logs = useMemo(() => exercise.logs || [], [exercise.logs]);
  const targets = exercise.targets || [];

  const openAddLog = () => {
    setLogEditingId(null);
    setType('');
    setDuration(30);
    setDate(getTodayISO());
    setTags([]);
    setNote('');
    setPhotoId(null);
    setLogModalOpen(true);
  };

  const openEditLog = (l) => {
    setLogEditingId(l.id);
    setType(l.type || '');
    setDuration(Number(l.duration) || 15);
    setDate(l.date || getTodayISO());
    setTags(normalizeTags(l));
    setNote(l.note || '');
    setPhotoId(l.photoId || null);
    setLogModalOpen(true);
  };

  const saveLog = (e) => {
    e.preventDefault();
    if (!type.trim()) return;
    const payload = {
      date: date || getTodayISO(),
      type: type.trim(),
      duration: Number(duration) || 15,
      tags,
      tag: tags[0] || '',
      note: note.trim(),
      photoId,
    };
    updateData((prev) => ({
      ...prev,
      exercise: {
        ...prev.exercise,
        logs: logEditingId
          ? prev.exercise.logs.map((l) => (l.id === logEditingId ? { ...l, ...payload } : l))
          : [{ id: generateId('ex'), ...payload }, ...(prev.exercise?.logs || [])],
      },
    }));
    setLogEditingId(null);
    setLogModalOpen(false);
  };

  const deleteLog = (id) => {
    confirmDelete({
      title: 'Hapus Log Olahraga?',
      message: 'Yakin ingin menghapus sesi olahraga ini?',
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          exercise: {
            ...prev.exercise,
            logs: prev.exercise.logs.filter((l) => l.id !== id),
          },
        }));
        showToast('Log olahraga dihapus', 'info');
      },
    });
  };

  const openAddTarget = () => {
    setTargetEditingId(null);
    setTName('');
    setTCurrent(0);
    setTGoal(4);
    setTUnit('sesi');
    setTargetModalOpen(true);
  };

  const openEditTarget = (t) => {
    setTargetEditingId(t.id);
    setTName(t.name || '');
    setTCurrent(Number(t.current) || 0);
    setTGoal(Number(t.goal) || 1);
    setTUnit(t.unit || 'sesi');
    setTargetModalOpen(true);
  };

  const saveTarget = (e) => {
    e.preventDefault();
    if (!tName.trim()) return;
    const payload = {
      name: tName.trim(),
      current: Math.max(0, Number(tCurrent) || 0),
      goal: Math.max(1, Number(tGoal) || 1),
      unit: tUnit.trim() || 'sesi',
    };
    updateData((prev) => ({
      ...prev,
      exercise: {
        ...prev.exercise,
        targets: targetEditingId
          ? prev.exercise.targets.map((t) => (t.id === targetEditingId ? { ...t, ...payload } : t))
          : [...(prev.exercise?.targets || []), { id: generateId('et'), ...payload }],
      },
    }));
    setTargetEditingId(null);
    setTargetModalOpen(false);
  };

  const adjustTarget = (id, delta) => {
    updateData((prev) => ({
      ...prev,
      exercise: {
        ...prev.exercise,
        targets: prev.exercise.targets.map((t) =>
          t.id === id ? { ...t, current: Math.max(0, (Number(t.current) || 0) + delta) } : t
        ),
      },
    }));
  };

  const deleteTarget = (id) => {
    confirmDelete({
      title: 'Hapus Target Olahraga?',
      message: 'Yakin ingin menghapus target ini?',
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          exercise: {
            ...prev.exercise,
            targets: prev.exercise.targets.filter((t) => t.id !== id),
          },
        }));
        showToast('Target dihapus', 'info');
      },
    });
  };

  const filteredLogs = useMemo(
    () =>
      logs.filter(
        (l) => !search || `${l.type} ${normalizeTags(l).join(' ')} ${l.note || ''}`.toLowerCase().includes(search.toLowerCase())
      ),
    [logs, search]
  );

  const chartData = useMemo(() => {
    const recent = [...logs].slice(0, 7).reverse();
    return {
      labels: recent.map((l) => formatDateID(l.date)),
      datasets: [
        {
          label: 'Durasi (menit)',
          data: recent.map((l) => Number(l.duration) || 0),
          backgroundColor: '#4E7A65',
          borderRadius: 8,
        },
      ],
    };
  }, [logs]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-[#4E7A65]" />
            <h3 className="text-sm font-bold text-[#2B2A29]">Target Olahraga Dinamis</h3>
          </div>
          <button
            type="button"
            onClick={openAddTarget}
            className="inline-flex items-center gap-1 rounded-xl border border-[#4E7A65] text-[#4E7A65] hover:bg-[#4E7A65]/10 px-3 py-1.5 text-xs font-semibold transition"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah Target</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {targets.map((t) => {
            const pct = Math.min(100, Math.round(((t.current || 0) / Math.max(1, t.goal)) * 100));
            return (
              <div key={t.id} className="rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] p-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#2B2A29]">{t.name}</p>
                    <p className="text-xs text-[#6E6A65]">
                      {t.current} / {t.goal} {t.unit} ({pct}%)
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditTarget(t)}
                      className="text-[#6E6A65] hover:text-[#4E7A65]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTarget(t.id)}
                      className="text-[#6E6A65] hover:text-[#C84B31]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-[#FFFFFF] border border-[#E8E5DF] overflow-hidden">
                  <div className="h-full bg-[#4E7A65] rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => adjustTarget(t.id, -1)}
                    className="px-2.5 py-1 rounded-lg border border-[#E8E5DF] bg-[#FFFFFF] text-xs font-semibold text-[#6E6A65]"
                  >
                    -1
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustTarget(t.id, 1)}
                    className="flex-1 py-1 rounded-lg bg-[#4E7A65] hover:bg-[#3F6553] text-white text-xs font-semibold"
                  >
                    +1 {t.unit}
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustTarget(t.id, 5)}
                    className="px-2.5 py-1 rounded-lg bg-[#4E7A65]/10 text-[#3F6553] text-xs font-semibold"
                  >
                    +5
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <InsightsAndChartRow moduleKey="exercise" moduleName="Exercise">
        <ChartCard title="Durasi Olahraga Terakhir" subtitle="Menit per sesi" heightClass="h-40">
          <Bar data={chartData} options={BASE_CHART_OPTIONS} />
        </ChartCard>
      </InsightsAndChartRow>

      <div className="flex items-center gap-3">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Cari log olahraga..." />
        </div>
        <button
          type="button"
          onClick={openAddLog}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white font-semibold text-xs sm:text-sm py-2 px-3.5 shadow-sm transition"
        >
          <Plus className="h-4 w-4" />
          <span>Catat Olahraga</span>
        </button>
      </div>

      {filteredLogs.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-8 text-center text-sm text-[#6E6A65]">
          Belum ada log olahraga tercatat.
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredLogs.map((l) => (
            <div
              key={l.id}
              onClick={() => setDetailLog(l)}
              className="group cursor-pointer rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] shadow-sm hover:border-[#4E7A65]/50 transition overflow-hidden flex flex-col"
            >
              <div className="relative w-full aspect-[4/3] bg-[#FAF9F6] border-b border-[#E8E5DF] overflow-hidden flex items-center justify-center">
                {l.photoId ? (
                  <PhotoThumb photoId={l.photoId} className="w-full h-full rounded-none border-0" />
                ) : (
                  <Dumbbell className="h-7 w-7 text-[#4E7A65]/35" />
                )}
                <div
                  className="absolute top-1.5 right-1.5 flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => openEditLog(l)}
                    className="p-1.5 rounded-lg bg-white/90 border border-[#E8E5DF] text-[#6E6A65] hover:text-[#4E7A65] shadow-sm"
                    title="Edit sesi"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteLog(l.id)}
                    className="p-1.5 rounded-lg bg-white/90 border border-[#E8E5DF] text-[#6E6A65] hover:text-[#C84B31] shadow-sm"
                    title="Hapus sesi"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
                <span className="absolute bottom-1.5 left-1.5 rounded-md bg-white/90 border border-[#E8E5DF] px-1.5 py-0.5 text-[10px] font-semibold text-[#4E7A65]">
                  {l.duration} menit
                </span>
              </div>

              <div className="p-3 space-y-1 flex-1 flex flex-col">
                <h4 className="text-xs sm:text-sm font-bold text-[#2B2A29] line-clamp-2 leading-snug">
                  {l.type}
                </h4>
                <p className="text-[11px] text-[#6E6A65]">
                  {formatDateID(l.date, { fullMonth: true, relative: true })}
                </p>
                <div className="flex flex-wrap items-center gap-1">
                  <TagBadges item={l} />
                </div>
                {l.note && <p className="text-[11px] text-[#2B2A29] line-clamp-2 pt-0.5">{l.note}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Detail Olahraga */}
      <FormModal
        open={Boolean(detailLog)}
        onClose={() => setDetailLog(null)}
        title={detailLog?.type || 'Detail Sesi Olahraga'}
        maxWidth="max-w-md"
      >
        {detailLog && (
          <div className="space-y-4">
            {detailLog.photoId && (
              <PhotoThumb photoId={detailLog.photoId} className="w-full h-52 rounded-2xl" />
            )}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs px-2.5 py-1 rounded-lg bg-[#4E7A65]/10 text-[#3F6553] font-semibold">
                {detailLog.duration} menit
              </span>
              <span className="text-xs text-[#6E6A65]">
                {formatDateID(detailLog.date, { fullMonth: true, relative: true })}
              </span>
              <TagBadges item={detailLog} />
            </div>
            {detailLog.note && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6E6A65] mb-1">Catatan</p>
                <p className="text-xs text-[#2B2A29] leading-relaxed whitespace-pre-line">{detailLog.note}</p>
              </div>
            )}
            <div className="flex items-center gap-2 pt-2 border-t border-[#E8E5DF]">
              <button
                type="button"
                onClick={() => {
                  const target = detailLog;
                  setDetailLog(null);
                  openEditLog(target);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] hover:bg-[#F3F0EA] text-xs font-semibold text-[#2B2A29] py-2"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit Sesi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = detailLog.id;
                  setDetailLog(null);
                  deleteLog(id);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C84B31]/30 bg-[#C84B31]/5 hover:bg-[#C84B31]/10 text-xs font-semibold text-[#C84B31] px-3.5 py-2"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        )}
      </FormModal>

      <FormModal
        open={logModalOpen}
        onClose={() => setLogModalOpen(false)}
        title={logEditingId ? 'Edit Sesi Olahraga' : 'Catat Sesi Olahraga'}
      >
        <form onSubmit={saveLog} className="space-y-3">
          <input
            type="text"
            required
            autoFocus
            value={type}
            onChange={(e) => setType(e.target.value)}
            placeholder="Jenis olahraga (mis. Jalan Pagi / Yoga / Sepeda)"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Durasi (menit)</label>
              <input
                type="number"
                min={1}
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Tanggal</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <TagInput value={tags} onChange={setTags} placeholder="Tag opsional (ketik lalu tekan Enter)..." />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Catatan (opsional)"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <PhotoUploader photoId={photoId} onChange={setPhotoId} label="Upload Foto Olahraga" />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
          >
            {logEditingId ? 'Simpan Perubahan' : 'Simpan Log Olahraga'}
          </button>
        </form>
      </FormModal>

      <FormModal
        open={targetModalOpen}
        onClose={() => setTargetModalOpen(false)}
        title={targetEditingId ? 'Edit Target Olahraga' : 'Tambah Target Olahraga'}
      >
        <form onSubmit={saveTarget} className="space-y-3">
          <input
            type="text"
            required
            autoFocus
            value={tName}
            onChange={(e) => setTName(e.target.value)}
            placeholder="Nama target (mis. Lari Bulanan)"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Saat Ini</label>
              <input
                type="number"
                min={0}
                value={tCurrent}
                onChange={(e) => setTCurrent(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Target</label>
              <input
                type="number"
                min={1}
                required
                value={tGoal}
                onChange={(e) => setTGoal(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Satuan</label>
              <input
                type="text"
                required
                value={tUnit}
                onChange={(e) => setTUnit(e.target.value)}
                placeholder="sesi / km"
                className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
          >
            {targetEditingId ? 'Simpan Perubahan' : 'Simpan Target'}
          </button>
        </form>
      </FormModal>
    </div>
  );
}
