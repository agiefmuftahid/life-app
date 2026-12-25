'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, Plane, CheckSquare, Square } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import '@/lib/chartSetup';
import { RUPIAH_CHART_OPTIONS } from '@/lib/chartSetup';
import { useApp } from '@/context/AppContext';
import { formatDateID, formatRupiah, generateId, getTodayISO } from '@/lib/formatters';
import RupiahInput from '@/components/common/RupiahInput';
import SearchBar from '@/components/common/SearchBar';
import PhotoUploader, { PhotoThumb } from '@/components/common/PhotoUploader';
import FormModal from '@/components/common/FormModal';
import ChartCard from '@/components/common/ChartCard';
import InsightsAndChartRow from '@/components/common/InsightsAndChartRow';

const TRIP_STATUSES = ['Ide', 'Akan Datang', 'Selesai'];

export default function TravelModule() {
  const { data, updateData, confirmDelete, showToast } = useApp();
  const trips = useMemo(() => data.travel || [], [data.travel]);

  const [selectedTripId, setSelectedTripId] = useState(trips[0]?.id || null);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTripId, setEditingTripId] = useState(null);

  // New trip form
  const [dest, setDest] = useState('');
  const [startDate, setStartDate] = useState(getTodayISO());
  const [status, setStatus] = useState('Akan Datang');
  const [budget, setBudget] = useState(0);
  const [spent, setSpent] = useState(0);

  // Active trip sub-inputs
  const [itDay, setItDay] = useState('Hari 1');
  const [itAct, setItAct] = useState('');
  const [packItem, setPackItem] = useState('');
  const [newPhotoId, setNewPhotoId] = useState(null);

  const activeTrip = trips.find((t) => t.id === selectedTripId) || trips[0] || null;

  const openAddTrip = () => {
    setEditingTripId(null);
    setDest('');
    setStartDate(getTodayISO());
    setStatus('Akan Datang');
    setBudget(0);
    setSpent(0);
    setModalOpen(true);
  };

  const openEditTrip = (trip) => {
    setEditingTripId(trip.id);
    setDest(trip.destination || '');
    setStartDate(trip.startDate || getTodayISO());
    setStatus(trip.status || 'Akan Datang');
    setBudget(Number(trip.budget) || 0);
    setSpent(Number(trip.spent) || 0);
    setModalOpen(true);
  };

  const saveTrip = (e) => {
    e.preventDefault();
    if (!dest.trim()) return;
    if (editingTripId) {
      updateData((prev) => ({
        ...prev,
        travel: prev.travel.map((t) =>
          t.id === editingTripId
            ? {
                ...t,
                destination: dest.trim(),
                startDate,
                status,
                budget: Number(budget) || 0,
                spent: Number(spent) || 0,
              }
            : t
        ),
      }));
    } else {
      const newId = generateId('tr');
      updateData((prev) => ({
        ...prev,
        travel: [
          {
            id: newId,
            destination: dest.trim(),
            startDate,
            status,
            budget: Number(budget) || 0,
            spent: Number(spent) || 0,
            itinerary: [],
            packing: [],
            photos: [],
          },
          ...(prev.travel || []),
        ],
      }));
      setSelectedTripId(newId);
    }
    setEditingTripId(null);
    setDest('');
    setBudget(0);
    setSpent(0);
    setModalOpen(false);
  };

  const updateTripField = (tripId, updater) => {
    updateData((prev) => ({
      ...prev,
      travel: prev.travel.map((t) => (t.id === tripId ? updater(t) : t)),
    }));
  };

  const deleteTrip = (tripId) => {
    confirmDelete({
      title: 'Hapus Destinasi Trip?',
      message: 'Semua itinerary & packing list di trip ini akan ikut terhapus.',
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          travel: prev.travel.filter((t) => t.id !== tripId),
        }));
        showToast('Trip dihapus', 'info');
      },
    });
  };

  const addItinerary = (e) => {
    e.preventDefault();
    if (!activeTrip || !itAct.trim()) return;
    updateTripField(activeTrip.id, (t) => ({
      ...t,
      itinerary: [...(t.itinerary || []), { id: generateId('it'), day: itDay, activity: itAct.trim() }],
    }));
    setItAct('');
  };

  const addPacking = (e) => {
    e.preventDefault();
    if (!activeTrip || !packItem.trim()) return;
    updateTripField(activeTrip.id, (t) => ({
      ...t,
      packing: [...(t.packing || []), { id: generateId('pk'), item: packItem.trim(), packed: false }],
    }));
    setPackItem('');
  };

  const handleAddGalleryPhoto = (pid) => {
    if (!activeTrip || !pid) return;
    updateTripField(activeTrip.id, (t) => ({
      ...t,
      photos: [...(t.photos || []), pid],
    }));
    setNewPhotoId(null);
  };

  const filteredTrips = useMemo(
    () => trips.filter((t) => !search || t.destination.toLowerCase().includes(search.toLowerCase())),
    [trips, search]
  );

  const chartData = useMemo(() => {
    if (!activeTrip) return { labels: [], datasets: [] };
    return {
      labels: ['Bujet', 'Realisasi'],
      datasets: [
        {
          label: activeTrip.destination,
          data: [Number(activeTrip.budget) || 0, Number(activeTrip.spent) || 0],
          backgroundColor: ['#4E7A65', '#D96B43'],
          borderRadius: 8,
        },
      ],
    };
  }, [activeTrip]);

  return (
    <div className="space-y-5">
      {activeTrip && (
        <InsightsAndChartRow moduleKey="travel" moduleName="Travel">
          <ChartCard title="Realisasi Bujet Trip" subtitle={activeTrip.destination} heightClass="h-40">
            <Bar data={chartData} options={RUPIAH_CHART_OPTIONS} />
          </ChartCard>
        </InsightsAndChartRow>
      )}

      {/* Selector Multi-Trip + Search + Tombol Tambah Trip */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {filteredTrips.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTripId(t.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                activeTrip?.id === t.id
                  ? 'bg-[#4E7A65] text-white border-[#4E7A65]'
                  : 'bg-[#FFFFFF] text-[#2B2A29] border-[#E8E5DF] hover:border-[#4E7A65]/50'
              }`}
            >
              <Plane className="h-3.5 w-3.5" />
              <span>{t.destination}</span>
              <span className="opacity-75">({t.status})</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 flex-1">
          <div className="flex-1">
            <SearchBar value={search} onChange={setSearch} placeholder="Cari destinasi..." />
          </div>
          <button
            type="button"
            onClick={openAddTrip}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white font-semibold text-xs sm:text-sm py-2 px-3.5 shadow-sm transition"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Trip</span>
          </button>
        </div>
      </div>

      {/* Detail Trip Aktif */}
      {activeTrip ? (
        <div className="space-y-4">
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#2B2A29]">{activeTrip.destination}</h3>
                <p className="text-xs text-[#6E6A65]">
                  Mulai {formatDateID(activeTrip.startDate, { fullMonth: true })} • Bujet {formatRupiah(activeTrip.budget)} • Realisasi {formatRupiah(activeTrip.spent)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={activeTrip.status}
                  onChange={(e) =>
                    updateTripField(activeTrip.id, (t) => ({ ...t, status: e.target.value }))
                  }
                  className="rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-semibold"
                >
                  {TRIP_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <button
                  type="button"
                  onClick={() => openEditTrip(activeTrip)}
                  title="Edit info trip"
                  className="p-1.5 text-[#6E6A65] hover:text-[#4E7A65]"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteTrip(activeTrip.id)}
                  className="p-1.5 text-[#6E6A65] hover:text-[#C84B31]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Update Bujet</label>
                <RupiahInput
                  value={activeTrip.budget}
                  onChange={(val) => updateTripField(activeTrip.id, (t) => ({ ...t, budget: val }))}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Update Realisasi</label>
                <RupiahInput
                  value={activeTrip.spent}
                  onChange={(val) => updateTripField(activeTrip.id, (t) => ({ ...t, spent: val }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 space-y-3">
                <h4 className="text-sm font-bold text-[#2B2A29]">Itinerary</h4>
                <form onSubmit={addItinerary} className="flex gap-1.5">
                  <input
                    type="text"
                    value={itDay}
                    onChange={(e) => setItDay(e.target.value)}
                    className="w-20 rounded-xl border border-[#E8E5DF] px-2 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={itAct}
                    onChange={(e) => setItAct(e.target.value)}
                    placeholder="Aktivitas..."
                    className="flex-1 rounded-xl border border-[#E8E5DF] px-2.5 py-1.5 text-xs"
                  />
                  <button type="submit" className="rounded-xl bg-[#4E7A65] text-white px-2.5 text-xs font-semibold">
                    +
                  </button>
                </form>
                <div className="space-y-2">
                  {(activeTrip.itinerary || []).map((it) => (
                    <div key={it.id} className="flex justify-between gap-2 text-xs border-b border-[#E8E5DF] pb-1.5">
                      <span>
                        <strong className="text-[#4E7A65]">{it.day}:</strong> {it.activity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateTripField(activeTrip.id, (t) => ({
                            ...t,
                            itinerary: t.itinerary.filter((x) => x.id !== it.id),
                          }))
                        }
                        className="text-[#6E6A65] hover:text-[#C84B31]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 space-y-3">
                <h4 className="text-sm font-bold text-[#2B2A29]">Packing Checklist</h4>
                <form onSubmit={addPacking} className="flex gap-1.5">
                  <input
                    type="text"
                    required
                    value={packItem}
                    onChange={(e) => setPackItem(e.target.value)}
                    placeholder="Barang bawaan..."
                    className="flex-1 rounded-xl border border-[#E8E5DF] px-2.5 py-1.5 text-xs"
                  />
                  <button type="submit" className="rounded-xl bg-[#4E7A65] text-white px-2.5 text-xs font-semibold">
                    +
                  </button>
                </form>
                <div className="space-y-2">
                  {(activeTrip.packing || []).map((pk) => (
                    <div key={pk.id} className="flex items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          updateTripField(activeTrip.id, (t) => ({
                            ...t,
                            packing: t.packing.map((x) => (x.id === pk.id ? { ...x, packed: !x.packed } : x)),
                          }))
                        }
                        className="flex items-center gap-2 text-left flex-1"
                      >
                        {pk.packed ? (
                          <CheckSquare className="h-4 w-4 text-[#4E7A65]" />
                        ) : (
                          <Square className="h-4 w-4 text-[#6E6A65]" />
                        )}
                        <span className={pk.packed ? 'line-through text-[#6E6A65]' : 'text-[#2B2A29]'}>
                          {pk.item}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateTripField(activeTrip.id, (t) => ({
                            ...t,
                            packing: t.packing.filter((x) => x.id !== pk.id),
                          }))
                        }
                        className="text-[#6E6A65] hover:text-[#C84B31]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#2B2A29]">Galeri Foto & Tiket</h4>
                <PhotoUploader photoId={newPhotoId} onChange={handleAddGalleryPhoto} label="Upload Foto / Tiket" />
              </div>
              <div className="flex flex-wrap gap-2.5">
                {(activeTrip.photos || []).length === 0 ? (
                  <p className="text-xs text-[#6E6A65]">Belum ada foto atau tiket diunggah.</p>
                ) : (
                  activeTrip.photos.map((pid, idx) => (
                    <div key={`${pid}_${idx}`} className="relative">
                      <PhotoThumb photoId={pid} className="h-20 w-20" />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-8 text-center text-sm text-[#6E6A65]">
          Belum ada trip tercatat. Klik tombol <strong>+ Tambah Trip</strong> untuk mulai!
        </div>
      )}

      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTripId ? 'Edit Destinasi Liburan' : 'Tambah Destinasi Liburan'}
      >
        <form onSubmit={saveTrip} className="space-y-3">
          <input
            type="text"
            required
            autoFocus
            value={dest}
            onChange={(e) => setDest(e.target.value)}
            placeholder="Nama destinasi (mis. Yogyakarta / Bali)"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Tanggal Mulai</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-sm"
              >
                {TRIP_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Bujet</label>
              <RupiahInput value={budget} onChange={setBudget} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Realisasi Awal</label>
              <RupiahInput value={spent} onChange={setSpent} />
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
          >
            Simpan Trip
          </button>
        </form>
      </FormModal>
    </div>
  );
}
