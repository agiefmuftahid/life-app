'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, StickyNote } from 'lucide-react';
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

export default function NotesModule() {
  const { data, updateData, confirmDelete, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [detailNote, setDetailNote] = useState(null);

  const [title, setTitle] = useState('');
  const [tags, setTags] = useState(['Rumah']);
  const [content, setContent] = useState('');
  const [photoId, setPhotoId] = useState(null);

  const notes = useMemo(() => data.notes || [], [data.notes]);

  const openAdd = () => {
    setEditingId(null);
    setTitle('');
    setTags(['Rumah']);
    setContent('');
    setPhotoId(null);
    setModalOpen(true);
  };

  const openEdit = (n) => {
    setEditingId(n.id);
    setTitle(n.title || '');
    setTags(normalizeTags(n));
    setContent(n.content || '');
    setPhotoId(n.photoId || null);
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    const finalTags = tags.length > 0 ? tags : ['Umum'];
    const payload = {
      tags: finalTags,
      tag: finalTags[0],
      title: title.trim() || 'Catatan',
      content: content.trim(),
      photoId,
    };
    updateData((prev) => ({
      ...prev,
      notes: editingId
        ? prev.notes.map((n) => (n.id === editingId ? { ...n, ...payload } : n))
        : [{ id: generateId('n'), createdAt: getTodayISO(), ...payload }, ...(prev.notes || [])],
    }));
    setEditingId(null);
    setModalOpen(false);
  };

  const deleteNote = (id) => {
    confirmDelete({
      title: 'Hapus Catatan?',
      message: 'Yakin ingin menghapus catatan ini?',
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          notes: prev.notes.filter((n) => n.id !== id),
        }));
        showToast('Catatan dihapus', 'info');
      },
    });
  };

  const uniqueTags = useMemo(() => {
    const set = new Set();
    notes.forEach((n) => {
      const list = normalizeTags(n);
      if (list.length === 0) set.add('Umum');
      else list.forEach((t) => set.add(t));
    });
    return [...set];
  }, [notes]);

  const filtered = useMemo(
    () =>
      notes.filter((n) => {
        const list = normalizeTags(n);
        const effective = list.length > 0 ? list : ['Umum'];
        if (tagFilter !== 'all' && !effective.includes(tagFilter)) return false;
        if (search && !`${n.title} ${n.content} ${effective.join(' ')}`.toLowerCase().includes(search.toLowerCase())) {
          return false;
        }
        return true;
      }),
    [notes, tagFilter, search]
  );

  const chartData = useMemo(
    () => ({
      labels: uniqueTags,
      datasets: [
        {
          label: 'Jumlah Catatan',
          data: uniqueTags.map((t) =>
            notes.filter((n) => {
              const list = normalizeTags(n);
              return (list.length > 0 ? list : ['Umum']).includes(t);
            }).length
          ),
          backgroundColor: '#4E7A65',
          borderRadius: 8,
        },
      ],
    }),
    [notes, uniqueTags]
  );

  return (
    <div className="space-y-5">
      <InsightsAndChartRow moduleKey="notes" moduleName="Notes">
        <ChartCard title="Catatan per Tag" subtitle="Distribusi topik catatan" heightClass="h-40">
          <Bar data={chartData} options={BASE_CHART_OPTIONS} />
        </ChartCard>
      </InsightsAndChartRow>

      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTagFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
              tagFilter === 'all' ? 'bg-[#4E7A65] text-white border-[#4E7A65]' : 'bg-[#FFFFFF] text-[#6E6A65] border-[#E8E5DF]'
            }`}
          >
            Semua Tag
          </button>
          {uniqueTags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTagFilter(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                tagFilter === t ? 'bg-[#4E7A65] text-white border-[#4E7A65]' : 'bg-[#FFFFFF] text-[#6E6A65] border-[#E8E5DF]'
              }`}
            >
              #{t}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 flex-1">
          <div className="flex-1">
            <SearchBar value={search} onChange={setSearch} placeholder="Cari catatan instan..." />
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white font-semibold text-xs sm:text-sm py-2 px-3.5 shadow-sm transition"
          >
            <Plus className="h-4 w-4" />
            <span>Tulis Catatan</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {filtered.map((n) => (
          <div
            key={n.id}
            onClick={() => setDetailNote(n)}
            className="group cursor-pointer rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] shadow-sm hover:border-[#4E7A65]/50 transition overflow-hidden flex flex-col"
          >
            <div className="relative w-full aspect-[4/3] bg-[#FAF9F6] border-b border-[#E8E5DF] overflow-hidden flex items-center justify-center">
              {n.photoId ? (
                <PhotoThumb photoId={n.photoId} className="w-full h-full rounded-none border-0" />
              ) : (
                <StickyNote className="h-7 w-7 text-[#4E7A65]/35" />
              )}
              <div
                className="absolute top-1.5 right-1.5 flex items-center gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => openEdit(n)}
                  className="p-1.5 rounded-lg bg-white/90 border border-[#E8E5DF] text-[#6E6A65] hover:text-[#4E7A65] shadow-sm"
                  title="Edit catatan"
                >
                  <Pencil className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteNote(n.id)}
                  className="p-1.5 rounded-lg bg-white/90 border border-[#E8E5DF] text-[#6E6A65] hover:text-[#C84B31] shadow-sm"
                  title="Hapus catatan"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
              <span className="absolute bottom-1.5 left-1.5 rounded-md bg-white/90 border border-[#E8E5DF] px-1.5 py-0.5 text-[10px] font-medium text-[#6E6A65]">
                {formatDateID(n.createdAt)}
              </span>
            </div>

            <div className="p-3 space-y-1.5 flex-1 flex flex-col justify-between">
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-[#2B2A29] line-clamp-2 leading-snug">
                  {n.title}
                </h4>
                <p className="text-[11px] text-[#6E6A65] whitespace-pre-line line-clamp-3 leading-relaxed">
                  {n.content}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1 pt-1">
                <TagBadges item={n} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Detail Catatan */}
      <FormModal
        open={Boolean(detailNote)}
        onClose={() => setDetailNote(null)}
        title={detailNote?.title || 'Detail Catatan'}
        maxWidth="max-w-md"
      >
        {detailNote && (
          <div className="space-y-4">
            {detailNote.photoId && (
              <PhotoThumb photoId={detailNote.photoId} className="w-full h-52 rounded-2xl" />
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <TagBadges item={detailNote} />
              </div>
              <span className="text-xs text-[#6E6A65]">{formatDateID(detailNote.createdAt, { fullMonth: true })}</span>
            </div>
            <p className="text-xs sm:text-sm text-[#2B2A29] whitespace-pre-line leading-relaxed">
              {detailNote.content}
            </p>
            <div className="flex items-center gap-2 pt-2 border-t border-[#E8E5DF]">
              <button
                type="button"
                onClick={() => {
                  const target = detailNote;
                  setDetailNote(null);
                  openEdit(target);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] hover:bg-[#F3F0EA] text-xs font-semibold text-[#2B2A29] py-2"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit Catatan</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = detailNote.id;
                  setDetailNote(null);
                  deleteNote(id);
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Catatan' : 'Tulis Catatan Cepat'}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <input
            type="text"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul Catatan"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <TagInput value={tags} onChange={setTags} placeholder="Tag (ketik lalu tekan Enter)..." />
          <textarea
            rows={4}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tulis isi catatan di sini..."
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <PhotoUploader photoId={photoId} onChange={setPhotoId} label="Upload Foto" />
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
