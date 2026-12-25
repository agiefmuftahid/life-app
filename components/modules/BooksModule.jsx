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
  const [detailBook, setDetailBook] = useState(null);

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
      <InsightsAndChartRow moduleKey="books" moduleName="Books">
        <ChartCard title="Status Bacaan" subtitle="Ingin dibaca, sedang dibaca & selesai" heightClass="h-40">
          <div className="h-full flex items-center justify-center">
            <Doughnut data={chartData} options={DOUGHNUT_CHART_OPTIONS} />
          </div>
        </ChartCard>
      </InsightsAndChartRow>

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

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {filtered.map((b) => {
          const pct = b.totalPages > 0 ? Math.min(100, Math.round(((b.currentPage || 0) / b.totalPages) * 100)) : 0;
          return (
            <div
              key={b.id}
              onClick={() => setDetailBook(b)}
              className="group cursor-pointer rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] shadow-sm hover:border-[#4E7A65]/50 transition overflow-hidden flex flex-col"
            >
              <div className="relative w-full aspect-[4/3] bg-[#FAF9F6] border-b border-[#E8E5DF] overflow-hidden flex items-center justify-center">
                {b.photoId ? (
                  <PhotoThumb photoId={b.photoId} className="w-full h-full rounded-none border-0" />
                ) : (
                  <BookOpen className="h-7 w-7 text-[#4E7A65]/35" />
                )}
                <div
                  className="absolute top-1.5 right-1.5 flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => openEdit(b)}
                    className="p-1.5 rounded-lg bg-white/90 border border-[#E8E5DF] text-[#6E6A65] hover:text-[#4E7A65] shadow-sm"
                    title="Edit buku"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteBook(b.id)}
                    className="p-1.5 rounded-lg bg-white/90 border border-[#E8E5DF] text-[#6E6A65] hover:text-[#C84B31] shadow-sm"
                    title="Hapus buku"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
                <span className="absolute bottom-1.5 left-1.5 rounded-md bg-white/90 border border-[#E8E5DF] px-1.5 py-0.5 text-[10px] font-semibold text-[#2B2A29]">
                  {b.status}
                </span>
              </div>

              <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <h4 className="text-xs sm:text-sm font-bold text-[#2B2A29] line-clamp-2 leading-snug">
                    {b.title}
                  </h4>
                  {b.author && <p className="text-[11px] text-[#6E6A65] truncate">{b.author}</p>}
                  <div className="flex flex-wrap items-center gap-1">
                    <TagBadges item={b} />
                  </div>
                  <div onClick={(e) => e.stopPropagation()} className="pt-0.5">
                    <StarRating value={b.rating || 0} onChange={(r) => updateRating(b.id, r)} size="h-3.5 w-3.5" />
                  </div>
                </div>

                <div className="space-y-1.5 pt-1" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between text-[10px] text-[#6E6A65]">
                    <span>{b.currentPage || 0}/{b.totalPages} hal</span>
                    <button
                      type="button"
                      onClick={() => addTenPages(b.id)}
                      className="rounded-md bg-[#4E7A65] hover:bg-[#3F6553] text-white text-[10px] font-semibold px-2 py-0.5"
                    >
                      +10 Hal
                    </button>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#FAF9F6] border border-[#E8E5DF] overflow-hidden">
                    <div className="h-full bg-[#4E7A65] rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Detail Buku */}
      <FormModal
        open={Boolean(detailBook)}
        onClose={() => setDetailBook(null)}
        title={detailBook?.title || 'Detail Buku'}
        maxWidth="max-w-md"
      >
        {detailBook && (
          <div className="space-y-4">
            {detailBook.photoId && (
              <PhotoThumb photoId={detailBook.photoId} className="w-full h-52 rounded-2xl" />
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                {detailBook.author && <p className="text-xs font-medium text-[#6E6A65]">{detailBook.author}</p>}
                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                  <TagBadges item={detailBook} />
                </div>
              </div>
              <select
                value={detailBook.status}
                onChange={(e) => {
                  const next = e.target.value;
                  updateStatus(detailBook.id, next);
                  setDetailBook((prev) => (prev ? { ...prev, status: next } : null));
                }}
                className="rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-semibold"
              >
                {BOOK_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#FAF9F6] border border-[#E8E5DF] px-3 py-2">
              <span className="text-xs font-medium text-[#6E6A65]">Rating</span>
              <StarRating
                value={detailBook.rating || 0}
                onChange={(r) => {
                  updateRating(detailBook.id, r);
                  setDetailBook((prev) => (prev ? { ...prev, rating: r } : null));
                }}
                size="h-5 w-5"
              />
            </div>
            <p className="text-xs text-[#6E6A65]">
              Progres baca: <strong className="text-[#2B2A29]">{detailBook.currentPage || 0} / {detailBook.totalPages} halaman</strong>
            </p>
            {detailBook.quote && (
              <p className="text-sm italic text-[#2B2A29] border-l-2 border-[#4E7A65] pl-3 leading-relaxed">
                &ldquo;{detailBook.quote}&rdquo;
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                const target = detailBook;
                setDetailBook(null);
                openEdit(target);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
            >
              <Pencil className="h-4 w-4" />
              <span>Edit Buku</span>
            </button>
          </div>
        )}
      </FormModal>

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
