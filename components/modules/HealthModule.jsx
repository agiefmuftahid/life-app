'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, Pill, AlertTriangle, Stethoscope } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import '@/lib/chartSetup';
import { BASE_CHART_OPTIONS } from '@/lib/chartSetup';
import { useApp } from '@/context/AppContext';
import { daysUntil, formatDateID, generateId, getTodayISO } from '@/lib/formatters';
import SearchBar from '@/components/common/SearchBar';
import PhotoUploader, { PhotoThumb } from '@/components/common/PhotoUploader';
import FormModal from '@/components/common/FormModal';
import ChartCard from '@/components/common/ChartCard';
import IconTabs from '@/components/common/IconTabs';
import InsightsAndChartRow from '@/components/common/InsightsAndChartRow';
import TagInput, { TagBadges, normalizeTags } from '@/components/common/TagInput';

const SEVERITY_BADGE = {
  Ringan: 'bg-[#4E7A65]/10 text-[#3F6553]',
  Sedang: 'bg-[#D99B26]/15 text-[#9B6D12]',
  Berat: 'bg-[#C84B31]/15 text-[#C84B31]',
};

export default function HealthModule() {
  const { data, updateData, confirmDelete, showToast } = useApp();
  const [subTab, setSubTab] = useState('meds');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Med form
  const [medName, setMedName] = useState('');
  const [medPurpose, setMedPurpose] = useState('');
  const [medDosage, setMedDosage] = useState('');
  const [medForWho, setMedForWho] = useState('Keluarga');
  const [medTags, setMedTags] = useState([]);
  const [medExpiry, setMedExpiry] = useState('');
  const [medPhoto, setMedPhoto] = useState(null);

  // Allergy form
  const [algTrigger, setAlgTrigger] = useState('');
  const [algWho, setAlgWho] = useState('');
  const [algSeverity, setAlgSeverity] = useState('Ringan');
  const [algReaction, setAlgReaction] = useState('');
  const [algHandling, setAlgHandling] = useState('');

  // Illness form
  const [illDate, setIllDate] = useState(getTodayISO());
  const [illWho, setIllWho] = useState('');
  const [illDiag, setIllDiag] = useState('');
  const [illMeds, setIllMeds] = useState('');
  const [illDoctor, setIllDoctor] = useState('');
  const [illPhoto, setIllPhoto] = useState(null);

  const health = useMemo(() => data.health || { meds: [], allergies: [], illnesses: [] }, [data.health]);

  const openAdd = () => {
    setEditingId(null);
    setMedName('');
    setMedPurpose('');
    setMedDosage('');
    setMedForWho('Keluarga');
    setMedTags([]);
    setMedExpiry('');
    setMedPhoto(null);
    setAlgTrigger('');
    setAlgWho('');
    setAlgSeverity('Ringan');
    setAlgReaction('');
    setAlgHandling('');
    setIllDate(getTodayISO());
    setIllWho('');
    setIllDiag('');
    setIllMeds('');
    setIllDoctor('');
    setIllPhoto(null);
    setModalOpen(true);
  };

  const openEditMed = (m) => {
    setEditingId(m.id);
    setMedName(m.name || '');
    setMedPurpose(m.purpose || '');
    setMedDosage(m.dosage || '');
    setMedForWho(m.forWho || 'Keluarga');
    setMedTags(normalizeTags(m));
    setMedExpiry(m.expiryDate || '');
    setMedPhoto(m.photoId || null);
    setModalOpen(true);
  };

  const openEditAllergy = (a) => {
    setEditingId(a.id);
    setAlgTrigger(a.trigger || '');
    setAlgWho(a.forWho || '');
    setAlgSeverity(a.severity || 'Ringan');
    setAlgReaction(a.reaction || '');
    setAlgHandling(a.handling || '');
    setModalOpen(true);
  };

  const openEditIllness = (i) => {
    setEditingId(i.id);
    setIllDate(i.date || getTodayISO());
    setIllWho(i.who || '');
    setIllDiag(i.diagnosis || '');
    setIllMeds(i.medsTaken || '');
    setIllDoctor(i.doctor || '');
    setIllPhoto(i.photoId || null);
    setModalOpen(true);
  };

  const saveMed = (e) => {
    e.preventDefault();
    if (!medName.trim()) return;
    const payload = {
      name: medName.trim(),
      purpose: medPurpose.trim(),
      dosage: medDosage.trim(),
      forWho: medForWho,
      tags: medTags,
      tag: medTags[0] || '',
      expiryDate: medExpiry,
      photoId: medPhoto,
    };
    updateData((prev) => ({
      ...prev,
      health: {
        ...prev.health,
        meds: editingId
          ? prev.health.meds.map((m) => (m.id === editingId ? { ...m, ...payload } : m))
          : [{ id: generateId('med'), ...payload }, ...(prev.health?.meds || [])],
      },
    }));
    setEditingId(null);
    setModalOpen(false);
  };

  const saveAllergy = (e) => {
    e.preventDefault();
    if (!algTrigger.trim()) return;
    const payload = {
      trigger: algTrigger.trim(),
      forWho: algWho.trim() || 'Keluarga',
      severity: algSeverity,
      reaction: algReaction.trim(),
      handling: algHandling.trim(),
    };
    updateData((prev) => ({
      ...prev,
      health: {
        ...prev.health,
        allergies: editingId
          ? prev.health.allergies.map((a) => (a.id === editingId ? { ...a, ...payload } : a))
          : [{ id: generateId('alg'), ...payload }, ...(prev.health?.allergies || [])],
      },
    }));
    setEditingId(null);
    setModalOpen(false);
  };

  const saveIllness = (e) => {
    e.preventDefault();
    if (!illDiag.trim()) return;
    const payload = {
      date: illDate || getTodayISO(),
      who: illWho.trim() || 'Keluarga',
      diagnosis: illDiag.trim(),
      medsTaken: illMeds.trim(),
      doctor: illDoctor.trim(),
      photoId: illPhoto,
    };
    updateData((prev) => ({
      ...prev,
      health: {
        ...prev.health,
        illnesses: editingId
          ? prev.health.illnesses.map((i) => (i.id === editingId ? { ...i, ...payload } : i))
          : [{ id: generateId('ill'), ...payload }, ...(prev.health?.illnesses || [])],
      },
    }));
    setEditingId(null);
    setModalOpen(false);
  };

  const deleteEntry = (key, id) => {
    confirmDelete({
      title: 'Hapus Catatan Kesehatan?',
      message: 'Yakin ingin menghapus data ini?',
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          health: {
            ...prev.health,
            [key]: prev.health[key].filter((x) => x.id !== id),
          },
        }));
        showToast('Data dihapus', 'info');
      },
    });
  };

  const chartData = useMemo(
    () => ({
      labels: ['Stok Obat', 'Daftar Alergi', 'Riwayat Sakit'],
      datasets: [
        {
          label: 'Total Catatan',
          data: [
            (health.meds || []).length,
            (health.allergies || []).length,
            (health.illnesses || []).length,
          ],
          backgroundColor: ['#4E7A65', '#C84B31', '#D99B26'],
          borderRadius: 8,
        },
      ],
    }),
    [health]
  );

  const addBtnLabel =
    subTab === 'meds' ? 'Tambah Obat' : subTab === 'allergies' ? 'Tambah Alergi' : 'Catat Riwayat';
  const modalTitle = editingId
    ? subTab === 'meds'
      ? 'Edit Data Obat'
      : subTab === 'allergies'
      ? 'Edit Data Alergi'
      : 'Edit Riwayat Sakit'
    : addBtnLabel;

  return (
    <div className="space-y-5">
      {/* Marketplace-style Icon Sub-Tabs */}
      <IconTabs
        activeKey={subTab}
        onChange={setSubTab}
        tabs={[
          { key: 'meds', label: 'Stok Obat', sublabel: `${(health.meds || []).length} obat`, icon: Pill, tint: 'bg-[#4E7A65]/10 text-[#4E7A65]' },
          { key: 'allergies', label: 'Alergi', sublabel: `${(health.allergies || []).length} catatan`, icon: AlertTriangle, tint: 'bg-[#C84B31]/10 text-[#C84B31]' },
          { key: 'illnesses', label: 'Riwayat Sakit', sublabel: `${(health.illnesses || []).length} riwayat`, icon: Stethoscope, tint: 'bg-amber-50 text-amber-700' },
        ]}
      />

      <div className="flex items-center gap-3">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Cari obat, alergi, riwayat..." />
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white font-semibold text-xs sm:text-sm py-2 px-3.5 shadow-sm transition"
        >
          <Plus className="h-4 w-4" />
          <span>{addBtnLabel}</span>
        </button>
      </div>

      <InsightsAndChartRow moduleKey="health" moduleName="Obat & Kesehatan">
        <ChartCard title="Ringkasan Kesehatan" subtitle="Obat, alergi & riwayat sakit" heightClass="h-40">
          <Bar data={chartData} options={BASE_CHART_OPTIONS} />
        </ChartCard>
      </InsightsAndChartRow>

      <div className="space-y-3">
          {subTab === 'meds' &&
            (health.meds || [])
              .filter((m) => !search || `${m.name} ${m.purpose} ${normalizeTags(m).join(' ')}`.toLowerCase().includes(search.toLowerCase()))
              .map((m) => {
                const diff = daysUntil(m.expiryDate);
                const expiringSoon = diff !== null && diff <= 30;
                return (
                  <div key={m.id} className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 flex justify-between gap-3">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Pill className="h-4 w-4 text-[#4E7A65]" />
                        <h4 className="text-sm font-bold text-[#2B2A29]">{m.name}</h4>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-[#FAF9F6] border border-[#E8E5DF] text-[#6E6A65]">
                          {m.forWho}
                        </span>
                        <TagBadges item={m} />
                        {expiringSoon && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#C84B31]/10 text-[#C84B31]">
                            {diff < 0 ? 'Kadaluarsa!' : `Exp ${diff} hari lagi`}
                          </span>
                        )}
                      </div>
                      {m.purpose && <p className="text-xs text-[#2B2A29]">Kegunaan: {m.purpose}</p>}
                      {m.dosage && <p className="text-xs text-[#6E6A65]">Dosis: {m.dosage}</p>}
                      {m.expiryDate && (
                        <p className="text-[11px] text-[#6E6A65]">Exp: {formatDateID(m.expiryDate)}</p>
                      )}
                    </div>
                    <div className="flex items-start gap-1.5">
                      <PhotoThumb photoId={m.photoId} className="h-14 w-14" />
                      <button
                        type="button"
                        onClick={() => openEditMed(m)}
                        className="p-1 text-[#6E6A65] hover:text-[#4E7A65]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEntry('meds', m.id)}
                        className="p-1 text-[#6E6A65] hover:text-[#C84B31]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

          {subTab === 'allergies' &&
            (health.allergies || [])
              .filter((a) => !search || `${a.trigger} ${a.forWho}`.toLowerCase().includes(search.toLowerCase()))
              .map((a) => (
                <div key={a.id} className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 flex justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-[#C84B31]" />
                      <h4 className="text-sm font-bold text-[#2B2A29]">{a.trigger}</h4>
                      <span className="text-[11px] text-[#6E6A65]">({a.forWho})</span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${SEVERITY_BADGE[a.severity] || ''}`}>
                        {a.severity}
                      </span>
                    </div>
                    {a.reaction && <p className="text-xs text-[#2B2A29]">Reaksi: {a.reaction}</p>}
                    {a.handling && <p className="text-xs text-[#6E6A65]">Penanganan: {a.handling}</p>}
                  </div>
                  <div className="flex items-start gap-1">
                    <button
                      type="button"
                      onClick={() => openEditAllergy(a)}
                      className="p-1 text-[#6E6A65] hover:text-[#4E7A65]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEntry('allergies', a.id)}
                      className="p-1 text-[#6E6A65] hover:text-[#C84B31]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}

          {subTab === 'illnesses' &&
            (health.illnesses || [])
              .filter((i) => !search || `${i.diagnosis} ${i.who} ${i.doctor}`.toLowerCase().includes(search.toLowerCase()))
              .map((i) => (
                <div key={i.id} className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 flex justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="h-4 w-4 text-[#4E7A65]" />
                      <h4 className="text-sm font-bold text-[#2B2A29]">{i.diagnosis}</h4>
                      <span className="text-xs text-[#6E6A65]">({i.who})</span>
                    </div>
                    <p className="text-[11px] text-[#6E6A65]">
                      {formatDateID(i.date, { fullMonth: true })} {i.doctor ? `• ${i.doctor}` : ''}
                    </p>
                    {i.medsTaken && <p className="text-xs text-[#2B2A29]">Obat: {i.medsTaken}</p>}
                  </div>
                  <div className="flex items-start gap-1.5">
                    <PhotoThumb photoId={i.photoId} className="h-14 w-14" />
                    <button
                      type="button"
                      onClick={() => openEditIllness(i)}
                      className="p-1 text-[#6E6A65] hover:text-[#4E7A65]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEntry('illnesses', i.id)}
                      className="p-1 text-[#6E6A65] hover:text-[#C84B31]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
      </div>

      <FormModal open={modalOpen} onClose={() => setModalOpen(false)} title={modalTitle}>
        {subTab === 'meds' && (
          <form onSubmit={saveMed} className="space-y-3">
            <input
              type="text"
              required
              autoFocus
              value={medName}
              onChange={(e) => setMedName(e.target.value)}
              placeholder="Nama Obat (mis. Paracetamol 500mg)"
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={medPurpose}
              onChange={(e) => setMedPurpose(e.target.value)}
              placeholder="Kegunaan (mis. Penurun demam)"
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={medDosage}
              onChange={(e) => setMedDosage(e.target.value)}
              placeholder="Dosis / Aturan Pakai"
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Untuk Siapa</label>
                <select
                  value={medForWho}
                  onChange={(e) => setMedForWho(e.target.value)}
                  className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-sm"
                >
                  <option>Dewasa</option>
                  <option>Anak</option>
                  <option>Keluarga</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Kadaluarsa</label>
                <input
                  type="date"
                  value={medExpiry}
                  onChange={(e) => setMedExpiry(e.target.value)}
                  className="w-full rounded-xl border border-[#E8E5DF] px-2.5 py-2 text-sm"
                />
              </div>
            </div>
            <TagInput value={medTags} onChange={setMedTags} placeholder="Tag opsional (ketik lalu tekan Enter)..." />
            <PhotoUploader photoId={medPhoto} onChange={setMedPhoto} label="Upload Foto Kemasan" />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
            >
              {editingId ? 'Simpan Perubahan' : 'Simpan Obat'}
            </button>
          </form>
        )}

        {subTab === 'allergies' && (
          <form onSubmit={saveAllergy} className="space-y-3">
            <input
              type="text"
              required
              autoFocus
              value={algTrigger}
              onChange={(e) => setAlgTrigger(e.target.value)}
              placeholder="Pemicu Alergi (mis. Udang)"
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={algWho}
                onChange={(e) => setAlgWho(e.target.value)}
                placeholder="Untuk Siapa (Ayah/Anak)"
                className="rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
              />
              <select
                value={algSeverity}
                onChange={(e) => setAlgSeverity(e.target.value)}
                className="rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-3 py-2 text-sm"
              >
                <option>Ringan</option>
                <option>Sedang</option>
                <option>Berat</option>
              </select>
            </div>
            <input
              type="text"
              value={algReaction}
              onChange={(e) => setAlgReaction(e.target.value)}
              placeholder="Reaksi yang muncul"
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={algHandling}
              onChange={(e) => setAlgHandling(e.target.value)}
              placeholder="Penanganan / Obat darurat"
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
            >
              {editingId ? 'Simpan Perubahan' : 'Simpan Alergi'}
            </button>
          </form>
        )}

        {subTab === 'illnesses' && (
          <form onSubmit={saveIllness} className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="date"
                value={illDate}
                onChange={(e) => setIllDate(e.target.value)}
                className="rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={illWho}
                onChange={(e) => setIllWho(e.target.value)}
                placeholder="Siapa yang sakit"
                className="rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              required
              autoFocus
              value={illDiag}
              onChange={(e) => setIllDiag(e.target.value)}
              placeholder="Diagnosis / Keluhan"
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={illMeds}
              onChange={(e) => setIllMeds(e.target.value)}
              placeholder="Obat yang diminum"
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={illDoctor}
              onChange={(e) => setIllDoctor(e.target.value)}
              placeholder="Dokter / Klinik"
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
            />
            <PhotoUploader photoId={illPhoto} onChange={setIllPhoto} label="Upload Foto Resep / Lab" />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
            >
              {editingId ? 'Simpan Perubahan' : 'Simpan Riwayat'}
            </button>
          </form>
        )}
      </FormModal>
    </div>
  );
}
