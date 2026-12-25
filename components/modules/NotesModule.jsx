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

      <InsightsAndChartRow moduleKey="notes" moduleName="Notes">
        <ChartCard title="Catatan per Tag" subtitle="Distribusi topik catatan" heightClass="h-40">
          <Bar data={chartData} options={BASE_CHART_OPTIONS} />
        </ChartCard>
      </InsightsAndChartRow>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((n) => (
            <div key={n.id} className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <StickyNote className="h-4 w-4 text-[#4E7A65] shrink-0" />
                    <h4 className="text-sm font-bold text-[#2B2A29]">{n.title}</h4>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(n)}
                      className="text-[#6E6A65] hover:text-[#4E7A65]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNote(n.id)}
                      className="text-[#6E6A65] hover:text-[#C84B31]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[#2B2A29] whitespace-pre-line leading-relaxed">{n.content}</p>
                <PhotoThumb photoId={n.photoId} className="h-20 w-20" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E8E5DF] text-[11px] text-[#6E6A65]">
                <div className="flex flex-wrap items-center gap-1">
                  <TagBadges item={n} />
                </div>
                <span>{formatDateID(n.createdAt)}</span>
              </div>
            </div>
          ))}
      </div>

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
