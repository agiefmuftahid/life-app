'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, BookOpen, Star } from 'lucide-react';
import { Doughnut } from 'react-chartjs-2';
import '@/lib/chartSetup';
import { DOUGHNUT_CHART_OPTIONS } from '@/lib/chartSetup';
import { useApp } from '@/context/AppContext';
import { generateId } from '@/lib/formatters';
import SearchBar from '@/components/common/SearchBar';
import PhotoUploader, { PhotoThumb } from '@/components/common/PhotoUploader';
import FormModal from '@/components/common/FormModal';
import ChartCard from '@/components/common/ChartCard';
import InsightsAndChartRow from '@/components/common/InsightsAndChartRow';
import TagInput, { TagBadges, normalizeTags } from '@/components/common/TagInput';

const BOOK_STATUSES = ['Ingin Dibaca', 'Sedang Dibaca', 'Selesai'];

function StarRating({ value = 0, onChange, size = 'h-4 w-4' }) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= (Number(value) || 0);
        return (
          <button
            key={n}
            type="button"
            onClick={() => onChange && onChange(value === n ? 0 : n)}
            title={`${n} bintang`}
            className={`transition ${onChange ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
          >
            <Star
              className={`${size} ${
                filled ? 'text-[#D99B26] fill-[#D99B26]' : 'text-[#D8D3CA]'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

export default function BooksModule() {
  const { data, updateData, confirmDelete, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [tags, setTags] = useState([]);
  const [rating, setRating] = useState(0);
  const [status, setStatus] = useState('Sedang Dibaca');
  const [totalPages, setTotalPages] = useState(250);
  const [currentPage, setCurrentPage] = useState(0);
  const [quote, setQuote] = useState('');
  const [photoId, setPhotoId] = useState(null);

  const books = useMemo(() => data.books || [], [data.books]);

  const openAdd = () => {
    setEditingId(null);
    setTitle('');
    setAuthor('');
    setTags([]);
    setRating(0);
    setStatus('Sedang Dibaca');
    setTotalPages(250);
    setCurrentPage(0);
    setQuote('');
    setPhotoId(null);
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditingId(b.id);
    setTitle(b.title || '');
    setAuthor(b.author || '');
    setTags(normalizeTags(b));
    setRating(Number(b.rating) || 0);
    setStatus(b.status || 'Sedang Dibaca');
    setTotalPages(Number(b.totalPages) || 100);
    setCurrentPage(Number(b.currentPage) || 0);
    setQuote(b.quote || '');
    setPhotoId(b.photoId || null);
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const total = Math.max(1, Number(totalPages) || 100);
    const cur = status === 'Selesai' ? total : Math.min(total, Math.max(0, Number(currentPage) || 0));
    const payload = {
      title: title.trim(),
      author: author.trim(),
      tags,
      tag: tags[0] || '',
      rating: Number(rating) || 0,
      status,
      totalPages: total,
      currentPage: cur,
      quote: quote.trim(),
      photoId,
    };
    updateData((prev) => ({
      ...prev,
      books: editingId
        ? prev.books.map((b) => (b.id === editingId ? { ...b, ...payload } : b))
        : [{ id: generateId('bk'), ...payload }, ...(prev.books || [])],
    }));
    setEditingId(null);
    setModalOpen(false);
  };

  const updateRating = (id, nextRating) => {
    updateData((prev) => ({
      ...prev,
      books: prev.books.map((b) => (b.id === id ? { ...b, rating: nextRating } : b)),
    }));
  };

  const addTenPages = (id) => {
    updateData((prev) => ({
      ...prev,
      books: prev.books.map((b) => {
        if (b.id !== id) return b;
        const nextPage = Math.min(b.totalPages || 9999, (Number(b.currentPage) || 0) + 10);
        const done = nextPage >= (b.totalPages || 0);
        return { ...b, currentPage: nextPage, status: done ? 'Selesai' : 'Sedang Dibaca' };
      }),
    }));
  };

  const updateStatus = (id, nextStatus) => {
    updateData((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === id
          ? { ...b, status: nextStatus, currentPage: nextStatus === 'Selesai' ? b.totalPages : b.currentPage }
          : b
      ),
    }));
  };

  const deleteBook = (id) => {
    confirmDelete({
      title: 'Hapus Buku?',
      message: 'Yakin ingin menghapus buku ini dari daftar bacaan?',
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          books: prev.books.filter((b) => b.id !== id),
        }));
        showToast('Buku dihapus', 'info');
      },
    });
  };

  const filtered = useMemo(
    () =>
      books.filter(
        (b) =>
          !search ||
          `${b.title} ${b.author} ${normalizeTags(b).join(' ')} ${b.quote || ''}`.toLowerCase().includes(search.toLowerCase())
      ),
    [books, search]
  );

  const chartData = useMemo(
    () => ({
      labels: BOOK_STATUSES,
      datasets: [
        {
          data: BOOK_STATUSES.map((s) => books.filter((b) => b.status === s).length),
          backgroundColor: ['#D99B26', '#D96B43', '#4E7A65'],
          borderWidth: 0,
        },
      ],
    }),
    [books]
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Cari judul, penulis, tag..." />
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white font-semibold text-xs sm:text-sm py-2 px-3.5 shadow-sm transition"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Buku</span>
        </button>
      </div>

      <InsightsAndChartRow moduleKey="books" moduleName="Books">
        <ChartCard title="Status Bacaan" subtitle="Ingin dibaca, sedang dibaca & selesai" heightClass="h-40">
          <div className="h-full flex items-center justify-center">
            <Doughnut data={chartData} options={DOUGHNUT_CHART_OPTIONS} />
          </div>
        </ChartCard>
      </InsightsAndChartRow>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((b) => {
          const pct = b.totalPages > 0 ? Math.min(100, Math.round(((b.currentPage || 0) / b.totalPages) * 100)) : 0;
          return (
            <div key={b.id} className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 flex gap-3 justify-between">
              <PhotoThumb photoId={b.photoId} className="h-20 w-14" />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#2B2A29] truncate">{b.title}</h4>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      {b.author && <span className="text-xs text-[#6E6A65]">{b.author}</span>}
                      <TagBadges item={b} />
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <select
                      value={b.status}
                      onChange={(e) => updateStatus(b.id, e.target.value)}
                      className="rounded-lg border border-[#E8E5DF] bg-[#FAF9F6] px-2 py-1 text-[11px] font-semibold"
                    >
                      {BOOK_STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                    <button
                      type="button"
                      onClick={() => openEdit(b)}
                      className="p-1 text-[#6E6A65] hover:text-[#4E7A65]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBook(b.id)}
                      className="p-1 text-[#6E6A65] hover:text-[#C84B31]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Rating Bintang */}
                <div className="flex items-center gap-2">
                  <StarRating value={b.rating || 0} onChange={(r) => updateRating(b.id, r)} />
                  {b.rating > 0 && <span className="text-[11px] font-semibold text-[#6E6A65]">{b.rating}/5</span>}
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-[#6E6A65]">
                    <span>{b.currentPage || 0} / {b.totalPages} hal ({pct}%)</span>
                    <button
                      type="button"
                      onClick={() => addTenPages(b.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#4E7A65] hover:bg-[#3F6553] text-white text-[11px] font-semibold px-2.5 py-0.5"
                    >
                      <BookOpen className="h-3 w-3" /> +10 Hal
                    </button>
                  </div>
                  <div className="h-2 rounded-full bg-[#FAF9F6] border border-[#E8E5DF] overflow-hidden">
                    <div className="h-full bg-[#4E7A65] rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                {b.quote && (
                  <p className="text-xs italic text-[#6E6A65] border-l-2 border-[#4E7A65] pl-2.5">
                    &ldquo;{b.quote}&rdquo;
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Buku' : 'Tambah Buku Baru'}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <input
            type="text"
            required
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul Buku"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Penulis"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <TagInput value={tags} onChange={setTags} placeholder="Tag opsional (ketik lalu tekan Enter)..." />

          <div className="flex items-center justify-between rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] px-3 py-2">
            <span className="text-xs font-medium text-[#6E6A65]">Rating Bintang</span>
            <StarRating value={rating} onChange={setRating} size="h-5 w-5" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2 py-2 text-sm"
              >
                {BOOK_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Halaman Saat Ini</label>
              <input
                type="number"
                min={0}
                value={currentPage}
                onChange={(e) => setCurrentPage(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Total Halaman</label>
              <input
                type="number"
                min={1}
                value={totalPages}
                onChange={(e) => setTotalPages(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] px-2.5 py-2 text-sm"
              />
            </div>
          </div>
          <textarea
            rows={2}
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            placeholder="Kutipan favorit / ulasan singkat..."
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <PhotoUploader photoId={photoId} onChange={setPhotoId} label="Upload Cover Buku" />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
          >
            {editingId ? 'Simpan Perubahan' : 'Simpan Buku'}
          </button>
        </form>
      </FormModal>
    </div>
  );
}
