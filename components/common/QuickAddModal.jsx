'use client';

import { useState } from 'react';
import { X, Plus, Wallet, CheckSquare, StickyNote, Dumbbell } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { generateId, getTodayISO } from '@/lib/formatters';
import RupiahInput from './RupiahInput';
import TagInput from './TagInput';

export default function QuickAddModal() {
  const { quickAddOpen, setQuickAddOpen, data, updateData } = useApp();
  const [tab, setTab] = useState('expense'); // 'expense' | 'todo' | 'note' | 'exercise'

  // Expense state
  const [txTitle, setTxTitle] = useState('');
  const [txAmount, setTxAmount] = useState(0);
  const [txCat, setTxCat] = useState(data?.finance?.categories?.[0]?.id || 'cat_dapur');
  const [txWallet, setTxWallet] = useState(data?.finance?.wallets?.[0]?.id || 'w1');

  // Todo state
  const [todoTitle, setTodoTitle] = useState('');
  const [todoDate, setTodoDate] = useState(getTodayISO());
  const [todoPriority, setTodoPriority] = useState('Sedang');

  // Note state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteTags, setNoteTags] = useState(['Harian']);
  const [noteContent, setNoteContent] = useState('');

  // Exercise state
  const [exType, setExType] = useState('');
  const [exDuration, setExDuration] = useState(30);

  if (!quickAddOpen) return null;

  const categories = data?.finance?.categories || [];
  const wallets = data?.finance?.wallets || [];

  const handleSave = (e) => {
    e.preventDefault();
    const today = getTodayISO();

    if (tab === 'expense') {
      if (!txTitle.trim() || txAmount <= 0) return;
      const catId = categories.some((c) => c.id === txCat) ? txCat : categories[0]?.id;
      const walId = wallets.some((w) => w.id === txWallet) ? txWallet : wallets[0]?.id;
      updateData((prev) => ({
        ...prev,
        finance: {
          ...prev.finance,
          wallets: prev.finance.wallets.map((w) =>
            w.id === walId ? { ...w, balance: (Number(w.balance) || 0) - txAmount } : w
          ),
          transactions: [
            {
              id: generateId('tx'),
              date: today,
              type: 'expense',
              title: txTitle.trim(),
              amount: txAmount,
              categoryId: catId,
              walletId: walId,
              note: '',
              photoId: null,
            },
            ...prev.finance.transactions,
          ],
        },
      }));
      setTxTitle('');
      setTxAmount(0);
    } else if (tab === 'todo') {
      if (!todoTitle.trim()) return;
      updateData((prev) => ({
        ...prev,
        todos: [
          {
            id: generateId('t'),
            date: todoDate || today,
            title: todoTitle.trim(),
            priority: todoPriority,
            recurring: 'Tidak',
            done: false,
          },
          ...(prev.todos || []),
        ],
      }));
      setTodoTitle('');
    } else if (tab === 'note') {
      if (!noteTitle.trim() && !noteContent.trim()) return;
      const finalTags = noteTags.length > 0 ? noteTags : ['Harian'];
      updateData((prev) => ({
        ...prev,
        notes: [
          {
            id: generateId('n'),
            tags: finalTags,
            tag: finalTags[0],
            title: noteTitle.trim() || 'Catatan Cepat',
            content: noteContent.trim(),
            createdAt: today,
            photoId: null,
          },
          ...(prev.notes || []),
        ],
      }));
      setNoteTitle('');
      setNoteTags(['Harian']);
      setNoteContent('');
    } else if (tab === 'exercise') {
      if (!exType.trim()) return;
      updateData((prev) => ({
        ...prev,
        exercise: {
          ...prev.exercise,
          logs: [
            {
              id: generateId('ex'),
              date: today,
              type: exType.trim(),
              duration: Number(exDuration) || 15,
              note: '',
              photoId: null,
            },
            ...(prev.exercise?.logs || []),
          ],
        },
      }));
      setExType('');
    }

    setQuickAddOpen(false);
  };

  const tabs = [
    { key: 'expense', label: 'Pengeluaran', icon: Wallet },
    { key: 'todo', label: 'To-Do', icon: CheckSquare },
    { key: 'note', label: 'Catatan', icon: StickyNote },
    { key: 'exercise', label: 'Olahraga', icon: Dumbbell },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-[1px] p-0 sm:p-4">
      <div className="w-full sm:max-w-md bg-[#FFFFFF] rounded-t-3xl sm:rounded-2xl border border-[#E8E5DF] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8E5DF]">
          <div className="flex items-center gap-2">
            <span className="h-7 w-7 rounded-lg bg-[#D96B43] text-white flex items-center justify-center">
              <Plus className="h-4 w-4 stroke-[2.75]" />
            </span>
            <h2 className="text-base font-bold text-[#2B2A29]">Catat Cepat</h2>
          </div>
          <button
            type="button"
            onClick={() => setQuickAddOpen(false)}
            className="p-1.5 rounded-lg text-[#6E6A65] hover:bg-[#FAF9F6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab selector */}
        <div className="grid grid-cols-4 gap-1 p-2 bg-[#FAF9F6] border-b border-[#E8E5DF]">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl text-[11px] font-medium transition ${
                  active
                    ? 'bg-[#FFFFFF] text-[#D96B43] shadow-sm border border-[#E8E5DF] font-semibold'
                    : 'text-[#6E6A65] hover:text-[#2B2A29]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-3.5">
          {tab === 'expense' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Nama Pengeluaran</label>
                <input
                  type="text"
                  required
                  value={txTitle}
                  onChange={(e) => setTxTitle(e.target.value)}
                  placeholder="Contoh: Beli buah & sayur"
                  className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Nominal</label>
                <RupiahInput value={txAmount} onChange={setTxAmount} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#6E6A65] mb-1">Pos Anggaran</label>
                  <select
                    value={txCat}
                    onChange={(e) => setTxCat(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6E6A65] mb-1">Dompet</label>
                  <select
                    value={txWallet}
                    onChange={(e) => setTxWallet(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
                  >
                    {wallets.map((w) => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {tab === 'todo' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Tugas</label>
                <input
                  type="text"
                  required
                  value={todoTitle}
                  onChange={(e) => setTodoTitle(e.target.value)}
                  placeholder="Contoh: Bayar tagihan air"
                  className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#6E6A65] mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={todoDate}
                    onChange={(e) => setTodoDate(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6E6A65] mb-1">Prioritas</label>
                  <select
                    value={todoPriority}
                    onChange={(e) => setTodoPriority(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
                  >
                    <option value="Tinggi">Tinggi</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Rendah">Rendah</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {tab === 'note' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Judul</label>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Judul catatan"
                  className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
                />
              </div>
              <TagInput label="Tag" value={noteTags} onChange={setNoteTags} placeholder="Ketik tag lalu Enter..." />
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Isi Catatan</label>
                <textarea
                  rows={3}
                  required
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Tulis catatan cepat di sini..."
                  className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
                />
              </div>
            </>
          )}

          {tab === 'exercise' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Jenis Olahraga</label>
                <input
                  type="text"
                  required
                  value={exType}
                  onChange={(e) => setExType(e.target.value)}
                  placeholder="Contoh: Jogging / Yoga / Sepeda"
                  className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Durasi (menit)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={exDuration}
                  onChange={(e) => setExDuration(e.target.value)}
                  className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#D96B43] hover:bg-[#C25A34] text-white font-semibold text-sm py-2.5 transition"
          >
            Simpan Sekarang
          </button>
        </form>
      </div>
    </div>
  );
}
