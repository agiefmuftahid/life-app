'use client';

import { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Pencil,
  Receipt,
  Utensils,
  Coffee,
  Zap,
  Baby,
  Car,
  HeartPulse,
  ShoppingBag,
  Home,
  Wifi,
  Gift,
  BookOpen,
  Plane,
  Shirt,
  Sparkles,
  Wrench,
  Smartphone,
  Music,
  Film,
  PawPrint,
  GraduationCap,
  Landmark,
  Wallet,
  CreditCard,
  Coins,
  PieChart,
  Layers,
  ArrowLeftRight,
  Repeat,
} from 'lucide-react';
import { Bar, Line } from 'react-chartjs-2';
import '@/lib/chartSetup';
import { RUPIAH_CHART_OPTIONS } from '@/lib/chartSetup';
import { useApp } from '@/context/AppContext';
import { addDaysISO, formatDateID, formatRupiah, generateId, getTodayISO } from '@/lib/formatters';
import RupiahInput from '@/components/common/RupiahInput';
import SearchBar from '@/components/common/SearchBar';
import AICard from '@/components/common/AICard';
import PhotoUploader, { PhotoThumb } from '@/components/common/PhotoUploader';
import FormModal from '@/components/common/FormModal';
import IconTabs from '@/components/common/IconTabs';

const ICON_MAP = {
  utensils: Utensils,
  coffee: Coffee,
  zap: Zap,
  baby: Baby,
  car: Car,
  'heart-pulse': HeartPulse,
  'shopping-bag': ShoppingBag,
  home: Home,
  wifi: Wifi,
  gift: Gift,
  'book-open': BookOpen,
  plane: Plane,
  shirt: Shirt,
  sparkles: Sparkles,
  wrench: Wrench,
  smartphone: Smartphone,
  music: Music,
  film: Film,
  'paw-print': PawPrint,
  'graduation-cap': GraduationCap,
  landmark: Landmark,
  wallet: Wallet,
  'credit-card': CreditCard,
  coins: Coins,
};

const ICON_KEYS = Object.keys(ICON_MAP); // 24 icons

const COLOR_OPTIONS = {
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', bar: 'bg-emerald-500', dot: 'bg-emerald-500' },
  amber: { bg: 'bg-amber-50', text: 'text-amber-700', bar: 'bg-amber-500', dot: 'bg-amber-500' },
  sky: { bg: 'bg-sky-50', text: 'text-sky-700', bar: 'bg-sky-500', dot: 'bg-sky-500' },
  rose: { bg: 'bg-rose-50', text: 'text-rose-700', bar: 'bg-rose-500', dot: 'bg-rose-500' },
  indigo: { bg: 'bg-indigo-50', text: 'text-indigo-700', bar: 'bg-indigo-500', dot: 'bg-indigo-500' },
  teal: { bg: 'bg-teal-50', text: 'text-teal-700', bar: 'bg-teal-500', dot: 'bg-teal-500' },
  orange: { bg: 'bg-orange-50', text: 'text-orange-700', bar: 'bg-orange-500', dot: 'bg-orange-500' },
  slate: { bg: 'bg-slate-100', text: 'text-slate-700', bar: 'bg-slate-500', dot: 'bg-slate-500' },
};

const COLOR_KEYS = Object.keys(COLOR_OPTIONS); // 8 accent colors

function DynamicIcon({ name, className = 'h-4 w-4' }) {
  const Comp = ICON_MAP[name] || Wallet;
  return <Comp className={className} />;
}

export default function FinanceModule() {
  const { data, updateData, confirmDelete, showToast } = useApp();
  const today = getTodayISO();
  const [subTab, setSubTab] = useState('summary'); // 'summary' | 'categories' | 'wallets'
  const [trendMode, setTrendMode] = useState('7d'); // '7d' | '6m'
  const [selectedMonth, setSelectedMonth] = useState(today.slice(0, 7));

  const finance = useMemo(() => data.finance || { wallets: [], categories: [], transactions: [], recurring: [] }, [data.finance]);
  const wallets = useMemo(() => finance.wallets || [], [finance.wallets]);
  const categories = useMemo(() => finance.categories || [], [finance.categories]);
  const transactions = useMemo(() => finance.transactions || [], [finance.transactions]);
  const recurringTemplates = useMemo(() => finance.recurring || [], [finance.recurring]);

  // Inline daily expense bar
  const [inlineTitle, setInlineTitle] = useState('');
  const [inlineAmount, setInlineAmount] = useState(0);
  const [inlineCat, setInlineCat] = useState(categories[0]?.id || '');
  const [inlineWallet, setInlineWallet] = useState(wallets[0]?.id || '');
  const [dailyDateFilter, setDailyDateFilter] = useState(today);

  // Detail & Struk Modal (Add + Edit)
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [txEditing, setTxEditing] = useState(null);
  const [modalType, setModalType] = useState('expense');
  const [modalDate, setModalDate] = useState(today);
  const [modalTitle, setModalTitle] = useState('');
  const [modalAmount, setModalAmount] = useState(0);
  const [modalCat, setModalCat] = useState(categories[0]?.id || '');
  const [modalWallet, setModalWallet] = useState(wallets[0]?.id || '');
  const [modalNote, setModalNote] = useState('');
  const [modalPhoto, setModalPhoto] = useState(null);

  // Category editor
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catEditingId, setCatEditingId] = useState(null);
  const [catName, setCatName] = useState('');
  const [catIcon, setCatIcon] = useState('utensils');
  const [catColor, setCatColor] = useState('emerald');
  const [catLimit, setCatLimit] = useState(1000000);

  // Wallet editor
  const [walModalOpen, setWalModalOpen] = useState(false);
  const [walEditingId, setWalEditingId] = useState(null);
  const [walName, setWalName] = useState('');
  const [walBalance, setWalBalance] = useState(0);
  const [walIcon, setWalIcon] = useState('landmark');
  const [walColor, setWalColor] = useState('sky');

  // Transfer modal
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [tfFrom, setTfFrom] = useState(wallets[0]?.id || '');
  const [tfTo, setTfTo] = useState(wallets[1]?.id || wallets[0]?.id || '');
  const [tfAmount, setTfAmount] = useState(0);
  const [tfNote, setTfNote] = useState('');

  // Recurring templates modal
  const [recModalOpen, setRecModalOpen] = useState(false);
  const [recType, setRecType] = useState('expense');
  const [recTitle, setRecTitle] = useState('');
  const [recAmount, setRecAmount] = useState(0);
  const [recCat, setRecCat] = useState(categories[0]?.id || '');
  const [recWallet, setRecWallet] = useState(wallets[0]?.id || '');

  // History filters
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterCat, setFilterCat] = useState('all');
  const [filterWallet, setFilterWallet] = useState('all');

  const currentMonth = selectedMonth || today.slice(0, 7);

  const monthlySummary = useMemo(() => {
    const monthly = transactions.filter((t) => t.date?.startsWith(currentMonth));
    const income = monthly
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
    const expense = monthly
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

    const [yStr, mStr] = currentMonth.split('-');
    const prevDate = new Date(Number(yStr), Number(mStr) - 2, 1);
    const prevKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
    const prevExpense = transactions
      .filter((t) => t.type === 'expense' && t.date?.startsWith(prevKey))
      .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

    const diffPct =
      prevExpense > 0 ? Math.round(((expense - prevExpense) / prevExpense) * 100) : null;

    return { income, expense, net: income - expense, prevExpense, diffPct };
  }, [transactions, currentMonth]);

  // Charts data
  const incomeVsExpenseData = useMemo(() => {
    return {
      labels: ['Pemasukan', 'Pengeluaran'],
      datasets: [
        {
          label: 'Bulan Ini (Rp)',
          data: [monthlySummary.income, monthlySummary.expense],
          backgroundColor: ['#4E7A65', '#D96B43'],
          borderRadius: 8,
        },
      ],
    };
  }, [monthlySummary]);

  const trendChartData = useMemo(() => {
    if (trendMode === '7d') {
      const days = [];
      for (let i = 6; i >= 0; i--) {
        days.push(addDaysISO(today, -i));
      }
      const values = days.map((d) =>
        transactions
          .filter((t) => t.type === 'expense' && t.date === d)
          .reduce((acc, t) => acc + (Number(t.amount) || 0), 0)
      );
      return {
        labels: days.map((d) => d.slice(8, 10) + '/' + d.slice(5, 7)),
        datasets: [
          {
            label: 'Pengeluaran 7 Hari',
            data: values,
            borderColor: '#D96B43',
            backgroundColor: 'rgba(217, 107, 67, 0.12)',
            fill: true,
            tension: 0.35,
          },
        ],
      };
    }

    // 6 months
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const label = dt.toLocaleDateString('id-ID', { month: 'short' });
      months.push({ key, label });
    }
    const values = months.map((m) =>
      transactions
        .filter((t) => t.type === 'expense' && t.date?.startsWith(m.key))
        .reduce((acc, t) => acc + (Number(t.amount) || 0), 0)
    );
    return {
      labels: months.map((m) => m.label),
      datasets: [
        {
          label: 'Pengeluaran Per Bulan',
          data: values,
          borderColor: '#4E7A65',
          backgroundColor: 'rgba(78, 122, 101, 0.14)',
          fill: true,
          tension: 0.35,
        },
      ],
    };
  }, [transactions, trendMode, today]);

  // Helper add/delete transaction (auto-updates wallet balance)
  const addTransaction = ({ date, type, title, amount, categoryId, walletId, note = '', photoId = null }) => {
    const cleanAmt = Number(amount) || 0;
    if (!title.trim() || cleanAmt <= 0) return;
    const validCat = categories.some((c) => c.id === categoryId) ? categoryId : categories[0]?.id || '';
    const validWal = wallets.some((w) => w.id === walletId) ? walletId : wallets[0]?.id || '';
    const delta = type === 'income' ? cleanAmt : -cleanAmt;

    updateData((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        wallets: prev.finance.wallets.map((w) =>
          w.id === validWal ? { ...w, balance: (Number(w.balance) || 0) + delta } : w
        ),
        transactions: [
          {
            id: generateId('tx'),
            date: date || today,
            type,
            title: title.trim(),
            amount: cleanAmt,
            categoryId: validCat,
            walletId: validWal,
            note: note.trim(),
            photoId,
          },
          ...(prev.finance.transactions || []),
        ],
      },
    }));
  };

  const deleteTransaction = (tx) => {
    confirmDelete({
      title: 'Hapus Transaksi?',
      message: `Hapus "${tx.title}" (${formatRupiah(tx.amount)})? Saldo dompet akan otomatis dikembalikan.`,
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          finance: {
            ...prev.finance,
            wallets: prev.finance.wallets.map((w) => {
              let bal = Number(w.balance) || 0;
              if (tx.type === 'transfer') {
                if (w.id === tx.walletId) bal += Number(tx.amount || 0);
                if (w.id === tx.toWalletId) bal -= Number(tx.amount || 0);
              } else if (w.id === tx.walletId) {
                const reverseDelta = tx.type === 'income' ? -Number(tx.amount || 0) : Number(tx.amount || 0);
                bal += reverseDelta;
              }
              return { ...w, balance: bal };
            }),
            transactions: prev.finance.transactions.filter((t) => t.id !== tx.id),
          },
        }));
        showToast('Transaksi dihapus', 'info');
      },
    });
  };

  const handleTransferSubmit = (e) => {
    e.preventDefault();
    const cleanAmt = Number(tfAmount) || 0;
    const fromId = wallets.some((w) => w.id === tfFrom) ? tfFrom : wallets[0]?.id;
    const toId = wallets.some((w) => w.id === tfTo) ? tfTo : wallets[1]?.id || wallets[0]?.id;
    if (!fromId || !toId || fromId === toId || cleanAmt <= 0) return;

    const fromName = wallets.find((w) => w.id === fromId)?.name || 'Dompet';
    const toName = wallets.find((w) => w.id === toId)?.name || 'Dompet';

    updateData((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        wallets: prev.finance.wallets.map((w) => {
          if (w.id === fromId) return { ...w, balance: (Number(w.balance) || 0) - cleanAmt };
          if (w.id === toId) return { ...w, balance: (Number(w.balance) || 0) + cleanAmt };
          return w;
        }),
        transactions: [
          {
            id: generateId('tx'),
            date: today,
            type: 'transfer',
            title: `Transfer: ${fromName} → ${toName}`,
            amount: cleanAmt,
            categoryId: '',
            walletId: fromId,
            toWalletId: toId,
            note: tfNote.trim(),
            photoId: null,
          },
          ...(prev.finance.transactions || []),
        ],
      },
    }));
    setTfAmount(0);
    setTfNote('');
    setTransferModalOpen(false);
    showToast(`Transfer ${formatRupiah(cleanAmt)} berhasil`);
  };

  // Recurring template CRUD + 1-click log
  const addRecurringTemplate = (e) => {
    e.preventDefault();
    const cleanAmt = Number(recAmount) || 0;
    if (!recTitle.trim() || cleanAmt <= 0) return;
    const validCat = categories.some((c) => c.id === recCat) ? recCat : categories[0]?.id || '';
    const validWal = wallets.some((w) => w.id === recWallet) ? recWallet : wallets[0]?.id || '';
    updateData((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        recurring: [
          ...(prev.finance.recurring || []),
          {
            id: generateId('rec'),
            type: recType,
            title: recTitle.trim(),
            amount: cleanAmt,
            categoryId: validCat,
            walletId: validWal,
          },
        ],
      },
    }));
    setRecTitle('');
    setRecAmount(0);
    showToast('Template rutin disimpan');
  };

  const deleteRecurringTemplate = (id) => {
    updateData((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        recurring: (prev.finance.recurring || []).filter((r) => r.id !== id),
      },
    }));
  };

  const applyRecurringOne = (tpl) => {
    addTransaction({
      date: today,
      type: tpl.type,
      title: tpl.title,
      amount: tpl.amount,
      categoryId: tpl.categoryId,
      walletId: tpl.walletId,
      note: 'Transaksi rutin bulanan',
    });
    showToast(`"${tpl.title}" dicatat ke hari ini`);
  };

  const applyAllRecurring = () => {
    if (recurringTemplates.length === 0) return;
    updateData((prev) => {
      let nextWallets = [...(prev.finance.wallets || [])];
      const newTxs = recurringTemplates.map((tpl) => {
        const cleanAmt = Number(tpl.amount) || 0;
        const delta = tpl.type === 'income' ? cleanAmt : -cleanAmt;
        nextWallets = nextWallets.map((w) =>
          w.id === tpl.walletId ? { ...w, balance: (Number(w.balance) || 0) + delta } : w
        );
        return {
          id: generateId('tx'),
          date: today,
          type: tpl.type,
          title: tpl.title,
          amount: cleanAmt,
          categoryId: tpl.categoryId,
          walletId: tpl.walletId,
          note: 'Transaksi rutin bulanan',
          photoId: null,
        };
      });
      return {
        ...prev,
        finance: {
          ...prev.finance,
          wallets: nextWallets,
          transactions: [...newTxs, ...(prev.finance.transactions || [])],
        },
      };
    });
    setRecModalOpen(false);
    showToast(`${recurringTemplates.length} transaksi rutin dicatat`);
  };

  const handleInlineSubmit = (e) => {
    e.preventDefault();
    addTransaction({
      date: dailyDateFilter || today,
      type: 'expense',
      title: inlineTitle,
      amount: inlineAmount,
      categoryId: inlineCat || categories[0]?.id,
      walletId: inlineWallet || wallets[0]?.id,
    });
    setInlineTitle('');
    setInlineAmount(0);
    showToast('Pengeluaran dicatat');
  };

  const openEditTransaction = (tx) => {
    setTxEditing(tx);
    setModalType(tx.type);
    setModalDate(tx.date || today);
    setModalTitle(tx.title || '');
    setModalAmount(Number(tx.amount) || 0);
    setModalCat(tx.categoryId || categories[0]?.id || '');
    setModalWallet(tx.walletId || wallets[0]?.id || '');
    setModalNote(tx.note || '');
    setModalPhoto(tx.photoId || null);
    setDetailModalOpen(true);
  };

  const handleDetailSubmit = (e) => {
    e.preventDefault();
    const cleanAmt = Number(modalAmount) || 0;
    if (!modalTitle.trim() || cleanAmt <= 0) return;
    const validCat = categories.some((c) => c.id === modalCat) ? modalCat : categories[0]?.id || '';
    const validWal = wallets.some((w) => w.id === modalWallet) ? modalWallet : wallets[0]?.id || '';

    if (txEditing) {
      const oldReverse = txEditing.type === 'income' ? -Number(txEditing.amount || 0) : Number(txEditing.amount || 0);
      const newDelta = modalType === 'income' ? cleanAmt : -cleanAmt;
      updateData((prev) => ({
        ...prev,
        finance: {
          ...prev.finance,
          wallets: prev.finance.wallets.map((w) => {
            let bal = Number(w.balance) || 0;
            if (w.id === txEditing.walletId) bal += oldReverse;
            if (w.id === validWal) bal += newDelta;
            return { ...w, balance: bal };
          }),
          transactions: prev.finance.transactions.map((t) =>
            t.id === txEditing.id
              ? {
                  ...t,
                  date: modalDate || today,
                  type: modalType,
                  title: modalTitle.trim(),
                  amount: cleanAmt,
                  categoryId: validCat,
                  walletId: validWal,
                  note: modalNote.trim(),
                  photoId: modalPhoto,
                }
              : t
          ),
        },
      }));
    } else {
      addTransaction({
        date: modalDate,
        type: modalType,
        title: modalTitle,
        amount: cleanAmt,
        categoryId: validCat,
        walletId: validWal,
        note: modalNote,
        photoId: modalPhoto,
      });
    }
    setTxEditing(null);
    setModalTitle('');
    setModalAmount(0);
    setModalNote('');
    setModalPhoto(null);
    setDetailModalOpen(false);
  };

  // Category CRUD
  const saveCategory = (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    if (catEditingId) {
      updateData((prev) => ({
        ...prev,
        finance: {
          ...prev.finance,
          categories: prev.finance.categories.map((c) =>
            c.id === catEditingId
              ? { ...c, name: catName.trim(), icon: catIcon, color: catColor, limit: Number(catLimit) || 0 }
              : c
          ),
        },
      }));
    } else {
      updateData((prev) => ({
        ...prev,
        finance: {
          ...prev.finance,
          categories: [
            ...prev.finance.categories,
            {
              id: generateId('cat'),
              name: catName.trim(),
              icon: catIcon,
              color: catColor,
              limit: Number(catLimit) || 0,
            },
          ],
        },
      }));
    }
    setCatEditingId(null);
    setCatName('');
    setCatLimit(1000000);
    setCatModalOpen(false);
  };

  const deleteCategory = (id) => {
    if (categories.length <= 1) return;
    const cat = categories.find((c) => c.id === id);
    confirmDelete({
      title: 'Hapus Pos Anggaran?',
      message: `Hapus pos "${cat?.name || ''}"?`,
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          finance: {
            ...prev.finance,
            categories: prev.finance.categories.filter((c) => c.id !== id),
          },
        }));
        showToast('Pos anggaran dihapus', 'info');
      },
    });
  };

  // Wallet CRUD (min 1 wallet)
  const saveWallet = (e) => {
    e.preventDefault();
    if (!walName.trim()) return;
    if (walEditingId) {
      updateData((prev) => ({
        ...prev,
        finance: {
          ...prev.finance,
          wallets: prev.finance.wallets.map((w) =>
            w.id === walEditingId
              ? { ...w, name: walName.trim(), balance: Number(walBalance) || 0, icon: walIcon, color: walColor }
              : w
          ),
        },
      }));
    } else {
      updateData((prev) => ({
        ...prev,
        finance: {
          ...prev.finance,
          wallets: [
            ...prev.finance.wallets,
            {
              id: generateId('w'),
              name: walName.trim(),
              balance: Number(walBalance) || 0,
              icon: walIcon,
              color: walColor,
            },
          ],
        },
      }));
    }
    setWalEditingId(null);
    setWalName('');
    setWalBalance(0);
    setWalModalOpen(false);
  };

  const deleteWallet = (id) => {
    if (wallets.length <= 1) return;
    const w = wallets.find((x) => x.id === id);
    confirmDelete({
      title: 'Hapus Dompet?',
      message: `Hapus dompet "${w?.name || ''}"?`,
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          finance: {
            ...prev.finance,
            wallets: prev.finance.wallets.filter((x) => x.id !== id),
          },
        }));
        showToast('Dompet dihapus', 'info');
      },
    });
  };

  const catMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);
  const walMap = useMemo(() => Object.fromEntries(wallets.map((w) => [w.id, w])), [wallets]);

  const dailyTransactions = useMemo(
    () => transactions.filter((t) => (!dailyDateFilter ? true : t.date === dailyDateFilter)),
    [transactions, dailyDateFilter]
  );

  const filteredHistory = useMemo(() => {
    return transactions.filter((t) => {
      if (filterType !== 'all' && t.type !== filterType) return false;
      if (filterCat !== 'all' && t.categoryId !== filterCat) return false;
      if (filterWallet !== 'all' && t.walletId !== filterWallet) return false;
      if (search && !`${t.title} ${t.note || ''}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [transactions, filterType, filterCat, filterWallet, search]);

  return (
    <div className="space-y-5">
      {/* 3 Sub-Tabs (Marketplace Icon Style) */}
      <IconTabs
        activeKey={subTab}
        onChange={setSubTab}
        tabs={[
          { key: 'summary', label: 'Ringkasan', sublabel: 'Grafik & harian', icon: PieChart, tint: 'bg-[#D96B43]/10 text-[#D96B43]' },
          { key: 'categories', label: 'Pos Anggaran', sublabel: `${categories.length} pos aktif`, icon: Layers, tint: 'bg-[#4E7A65]/10 text-[#4E7A65]' },
          { key: 'wallets', label: 'Dompet', sublabel: `${wallets.length} rekening`, icon: Wallet, tint: 'bg-sky-50 text-sky-600' },
        ]}
      />

      {/* SUB-TAB 1: Ringkasan & Harian */}
      {subTab === 'summary' && (
        <div className="space-y-5">
          <AICard moduleKey="finance" moduleName="Finance" />

          {/* Ringkasan Bulanan & Perbandingan Bulan Lalu */}
          <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[#2B2A29]">Ringkasan Bulanan</h3>
                {monthlySummary.diffPct !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                      monthlySummary.diffPct <= 0
                        ? 'bg-[#4E7A65]/10 text-[#3F6553]'
                        : 'bg-[#C84B31]/10 text-[#C84B31]'
                    }`}
                  >
                    {monthlySummary.diffPct <= 0
                      ? `↓ ${Math.abs(monthlySummary.diffPct)}% lebih hemat`
                      : `↑ ${monthlySummary.diffPct}% vs bln lalu`}
                  </span>
                )}
              </div>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="rounded-lg border border-[#E8E5DF] bg-[#FAF9F6] px-2 py-1 text-[11px] font-semibold text-[#2B2A29]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-[#FAF9F6] border border-[#E8E5DF] p-2.5">
                <p className="text-[10px] font-medium text-[#6E6A65]">Pemasukan</p>
                <p className="text-xs sm:text-sm font-bold text-[#4E7A65] truncate mt-0.5">
                  {formatRupiah(monthlySummary.income)}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF9F6] border border-[#E8E5DF] p-2.5">
                <p className="text-[10px] font-medium text-[#6E6A65]">Pengeluaran</p>
                <p className="text-xs sm:text-sm font-bold text-[#D96B43] truncate mt-0.5">
                  {formatRupiah(monthlySummary.expense)}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF9F6] border border-[#E8E5DF] p-2.5">
                <p className="text-[10px] font-medium text-[#6E6A65]">Sisa (Nett)</p>
                <p
                  className={`text-xs sm:text-sm font-bold truncate mt-0.5 ${
                    monthlySummary.net >= 0 ? 'text-[#2B2A29]' : 'text-[#C84B31]'
                  }`}
                >
                  {monthlySummary.net < 0 ? '-' : ''}
                  {formatRupiah(Math.abs(monthlySummary.net))}
                </p>
              </div>
            </div>
          </div>

          {/* 2 Grafik Ringkas */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-bold text-[#2B2A29]">Pemasukan vs Pengeluaran</h3>
              </div>
              <div className="h-52">
                <Bar data={incomeVsExpenseData} options={RUPIAH_CHART_OPTIONS} />
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-bold text-[#2B2A29]">Tren Pengeluaran</h3>
                <div className="inline-flex rounded-lg border border-[#E8E5DF] bg-[#FAF9F6] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setTrendMode('7d')}
                    className={`px-2.5 py-1 rounded-md font-semibold transition ${
                      trendMode === '7d' ? 'bg-[#FFFFFF] text-[#4E7A65] shadow-sm' : 'text-[#6E6A65]'
                    }`}
                  >
                    7 Hari
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrendMode('6m')}
                    className={`px-2.5 py-1 rounded-md font-semibold transition ${
                      trendMode === '6m' ? 'bg-[#FFFFFF] text-[#4E7A65] shadow-sm' : 'text-[#6E6A65]'
                    }`}
                  >
                    Per Bulan (6 Bln)
                  </button>
                </div>
              </div>
              <div className="h-52">
                <Line data={trendChartData} options={RUPIAH_CHART_OPTIONS} />
              </div>
            </div>
          </div>

          {/* Inline Daily Expense Bar */}
          <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 space-y-3">
            <div className="space-y-2.5 sm:space-y-0 sm:flex sm:items-center sm:justify-between sm:gap-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#2B2A29] whitespace-nowrap">Catat Pengeluaran Harian</h3>
                <input
                  type="date"
                  value={dailyDateFilter}
                  onChange={(e) => setDailyDateFilter(e.target.value)}
                  className="sm:hidden rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] px-2.5 py-1.5 text-xs shrink-0"
                />
              </div>
              <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
                <input
                  type="date"
                  value={dailyDateFilter}
                  onChange={(e) => setDailyDateFilter(e.target.value)}
                  className="hidden sm:block rounded-xl border border-[#E8E5DF] px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setRecModalOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] hover:border-[#4E7A65] text-[#2B2A29] px-3 py-1.5 text-xs font-semibold transition"
                >
                  <Repeat className="h-3.5 w-3.5 text-[#4E7A65] shrink-0" />
                  <span>Rutin Bulanan</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTxEditing(null);
                    setModalType('expense');
                    setModalDate(dailyDateFilter || today);
                    setModalTitle('');
                    setModalAmount(0);
                    setModalNote('');
                    setModalPhoto(null);
                    setDetailModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#4E7A65] text-[#4E7A65] hover:bg-[#4E7A65]/10 px-3 py-1.5 text-xs font-semibold transition"
                >
                  <Receipt className="h-3.5 w-3.5 shrink-0" />
                  <span>+ Detail & Struk</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleInlineSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
              <input
                type="text"
                required
                value={inlineTitle}
                onChange={(e) => setInlineTitle(e.target.value)}
                placeholder="Nama belanja (contoh: Beli sayur)"
                className="sm:col-span-4 rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
              />
              <div className="sm:col-span-3">
                <RupiahInput value={inlineAmount} onChange={setInlineAmount} placeholder="Rp 50.000" required />
              </div>
              <select
                value={inlineCat || categories[0]?.id || ''}
                onChange={(e) => setInlineCat(e.target.value)}
                className="sm:col-span-2 rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select
                value={inlineWallet || wallets[0]?.id || ''}
                onChange={(e) => setInlineWallet(e.target.value)}
                className="sm:col-span-2 rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-sm"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
              <button
                type="submit"
                className="sm:col-span-1 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white font-semibold text-sm py-2 px-3 transition"
              >
                Catat
              </button>
            </form>

            {/* Transaksi Tanggal Terpilih */}
            <div className="pt-2 border-t border-[#E8E5DF] divide-y divide-[#E8E5DF]">
              {dailyTransactions.length === 0 ? (
                <p className="text-xs text-[#6E6A65] py-4 text-center">
                  Belum ada transaksi di tanggal {formatDateID(dailyDateFilter, { relative: true })}.
                </p>
              ) : (
                dailyTransactions.map((tx) => {
                  const cat = catMap[tx.categoryId];
                  const wal = walMap[tx.walletId];
                  const col = COLOR_OPTIONS[cat?.color] || COLOR_OPTIONS.emerald;
                  return (
                    <div key={tx.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${col.bg} ${col.text}`}>
                          <DynamicIcon name={cat?.icon || 'wallet'} className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#2B2A29] truncate">{tx.title}</p>
                          <p className="text-[11px] text-[#6E6A65] truncate">
                            {cat?.name || 'Umum'} • {wal?.name || '-'}
                            {tx.note ? ` • ${tx.note}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <PhotoThumb photoId={tx.photoId} className="h-9 w-9" />
                        <span
                          className={`text-sm font-bold ${
                            tx.type === 'income' ? 'text-[#4E7A65]' : 'text-[#C84B31]'
                          }`}
                        >
                          {tx.type === 'income' ? '+' : '-'}
                          {formatRupiah(tx.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => openEditTransaction(tx)}
                          title="Edit transaksi"
                          className="p-1 text-[#6E6A65] hover:text-[#4E7A65]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTransaction(tx)}
                          className="p-1 text-[#6E6A65] hover:text-[#C84B31]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: Pos Anggaran */}
      {subTab === 'categories' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#2B2A29]"
            />
            <button
              type="button"
              onClick={() => {
                setCatEditingId(null);
                setCatName('');
                setCatIcon('utensils');
                setCatColor('emerald');
                setCatLimit(1000000);
                setCatModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-xs sm:text-sm font-semibold px-3.5 py-2 shadow-sm transition"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Pos</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map((cat) => {
              const spent = transactions
                .filter((t) => t.type === 'expense' && t.categoryId === cat.id && t.date?.startsWith(currentMonth))
                .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
              const pct = cat.limit > 0 ? Math.min(100, Math.round((spent / cat.limit) * 100)) : 0;
              const over = cat.limit > 0 && spent > cat.limit;
              const col = COLOR_OPTIONS[cat.color] || COLOR_OPTIONS.emerald;

              return (
                <div key={cat.id} className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${col.bg} ${col.text}`}>
                        <DynamicIcon name={cat.icon} className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#2B2A29]">{cat.name}</p>
                        <p className="text-[11px] text-[#6E6A65]">Batas: {formatRupiah(cat.limit)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setCatEditingId(cat.id);
                          setCatName(cat.name);
                          setCatIcon(cat.icon);
                          setCatColor(cat.color);
                          setCatLimit(cat.limit);
                          setCatModalOpen(true);
                        }}
                        className="p-1.5 text-[#6E6A65] hover:text-[#4E7A65]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {categories.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteCategory(cat.id)}
                          className="p-1.5 text-[#6E6A65] hover:text-[#C84B31]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className={over ? 'text-[#C84B31] font-semibold' : 'text-[#2B2A29] font-medium'}>
                        Terpakai {formatRupiah(spent)}
                      </span>
                      <span className="text-[#6E6A65]">{pct}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#FAF9F6] overflow-hidden border border-[#E8E5DF]">
                      <div
                        className={`h-full rounded-full transition-all ${over ? 'bg-[#C84B31]' : col.bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <FormModal
            open={catModalOpen}
            onClose={() => setCatModalOpen(false)}
            title={catEditingId ? 'Edit Pos Anggaran' : 'Tambah Pos Anggaran'}
          >
            <form onSubmit={saveCategory} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Nama Pos</label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Contoh: Belanja Dapur"
                  className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Batas Anggaran Bulanan</label>
                <RupiahInput value={catLimit} onChange={setCatLimit} required />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1.5">Warna Aksen (8)</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_KEYS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCatColor(c)}
                      className={`h-7 w-7 rounded-full ${COLOR_OPTIONS[c].dot} ${
                        catColor === c ? 'ring-2 ring-offset-2 ring-[#2B2A29]' : 'opacity-70 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1.5">Pilih Ikon (24)</label>
                <div className="grid grid-cols-6 gap-1.5">
                  {ICON_KEYS.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setCatIcon(k)}
                      className={`p-2 rounded-xl border flex items-center justify-center transition ${
                        catIcon === k
                          ? 'border-[#4E7A65] bg-[#4E7A65]/10 text-[#4E7A65]'
                          : 'border-[#E8E5DF] text-[#6E6A65] hover:bg-[#FAF9F6]'
                      }`}
                    >
                      <DynamicIcon name={k} className="h-4 w-4" />
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5 transition"
              >
                {catEditingId ? 'Simpan Perubahan' : 'Simpan Pos'}
              </button>
            </form>
          </FormModal>
        </div>
      )}

      {/* SUB-TAB 3: Dompet & Riwayat */}
      {subTab === 'wallets' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[#6E6A65]">{wallets.length} dompet / rekening</p>
            <div className="flex items-center gap-2">
              {wallets.length >= 2 && (
                <button
                  type="button"
                  onClick={() => {
                    setTfFrom(wallets[0]?.id || '');
                    setTfTo(wallets[1]?.id || wallets[0]?.id || '');
                    setTfAmount(0);
                    setTfNote('');
                    setTransferModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#4E7A65] text-[#4E7A65] hover:bg-[#4E7A65]/10 text-xs sm:text-sm font-semibold px-3 py-2 transition"
                >
                  <ArrowLeftRight className="h-4 w-4 shrink-0" />
                  <span>Transfer</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setWalEditingId(null);
                  setWalName('');
                  setWalBalance(0);
                  setWalIcon('landmark');
                  setWalColor('sky');
                  setWalModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-xs sm:text-sm font-semibold px-3.5 py-2 shadow-sm transition"
              >
                <Plus className="h-4 w-4 shrink-0" />
                <span>Tambah Dompet</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {wallets.map((w) => {
              const col = COLOR_OPTIONS[w.color] || COLOR_OPTIONS.sky;
              return (
                <div key={w.id} className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${col.bg} ${col.text}`}>
                      <DynamicIcon name={w.icon || 'wallet'} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#2B2A29] truncate">{w.name}</p>
                      <p className="text-base font-bold text-[#4E7A65]">{formatRupiah(w.balance)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setWalEditingId(w.id);
                        setWalName(w.name);
                        setWalBalance(w.balance);
                        setWalIcon(w.icon || 'wallet');
                        setWalColor(w.color || 'sky');
                        setWalModalOpen(true);
                      }}
                      className="p-1.5 text-[#6E6A65] hover:text-[#4E7A65]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    {wallets.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteWallet(w.id)}
                        className="p-1.5 text-[#6E6A65] hover:text-[#C84B31]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <FormModal
            open={walModalOpen}
            onClose={() => setWalModalOpen(false)}
            title={walEditingId ? 'Edit Dompet' : 'Tambah Dompet / Rekening'}
          >
            <form onSubmit={saveWallet} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Nama Dompet / Rekening</label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={walName}
                  onChange={(e) => setWalName(e.target.value)}
                  placeholder="Contoh: Mandiri / Tunai / GoPay"
                  className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Saldo</label>
                <RupiahInput value={walBalance} onChange={setWalBalance} placeholder="Saldo awal" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1.5">Warna</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_KEYS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setWalColor(c)}
                      className={`h-7 w-7 rounded-full ${COLOR_OPTIONS[c].dot} ${
                        walColor === c ? 'ring-2 ring-offset-2 ring-[#2B2A29]' : 'opacity-70'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
              >
                {walEditingId ? 'Simpan Perubahan' : 'Simpan Dompet'}
              </button>
            </form>
          </FormModal>

          {/* Riwayat Transaksi Lengkap */}
          <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 space-y-4">
            <div className="flex flex-col md:flex-row gap-2.5 md:items-center justify-between">
              <h3 className="text-sm font-bold text-[#2B2A29]">Riwayat Transaksi Lengkap</h3>
              <div className="flex flex-wrap gap-2">
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-1.5 text-xs"
                >
                  <option value="all">Semua Tipe</option>
                  <option value="expense">Pengeluaran</option>
                  <option value="income">Pemasukan</option>
                  <option value="transfer">Transfer</option>
                </select>
                <select
                  value={filterCat}
                  onChange={(e) => setFilterCat(e.target.value)}
                  className="rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-1.5 text-xs"
                >
                  <option value="all">Semua Pos</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select
                  value={filterWallet}
                  onChange={(e) => setFilterWallet(e.target.value)}
                  className="rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-1.5 text-xs"
                >
                  <option value="all">Semua Dompet</option>
                  {wallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
                <div className="w-full sm:w-48">
                  <SearchBar value={search} onChange={setSearch} placeholder="Cari transaksi..." />
                </div>
              </div>
            </div>

            <div className="divide-y divide-[#E8E5DF]">
              {filteredHistory.length === 0 ? (
                <p className="text-xs text-[#6E6A65] py-6 text-center">Tidak ada transaksi ditemukan.</p>
              ) : (
                filteredHistory.map((tx) => {
                  const cat = catMap[tx.categoryId];
                  const wal = walMap[tx.walletId];
                  return (
                    <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#2B2A29] truncate">{tx.title}</p>
                        <p className="text-[11px] text-[#6E6A65]">
                          {formatDateID(tx.date, { relative: true })} • {cat?.name || '-'} • {wal?.name || '-'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <PhotoThumb photoId={tx.photoId} className="h-9 w-9" />
                        <span
                          className={`text-sm font-bold ${
                            tx.type === 'transfer'
                              ? 'text-sky-600'
                              : tx.type === 'income'
                              ? 'text-[#4E7A65]'
                              : 'text-[#C84B31]'
                          }`}
                        >
                          {tx.type === 'transfer' ? '⇄ ' : tx.type === 'income' ? '+' : '-'}
                          {formatRupiah(tx.amount)}
                        </span>
                        {tx.type !== 'transfer' && (
                          <button
                            type="button"
                            onClick={() => openEditTransaction(tx)}
                            title="Edit transaksi"
                            className="p-1 text-[#6E6A65] hover:text-[#4E7A65]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteTransaction(tx)}
                          className="p-1 text-[#6E6A65] hover:text-[#C84B31]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal + Detail & Struk */}
      <FormModal
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title={txEditing ? 'Edit Transaksi' : 'Catat Transaksi + Struk'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleDetailSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setModalType('expense')}
              className={`py-2 rounded-xl text-xs font-semibold border ${
                modalType === 'expense' ? 'bg-[#D96B43] text-white border-[#D96B43]' : 'border-[#E8E5DF] text-[#6E6A65]'
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => setModalType('income')}
              className={`py-2 rounded-xl text-xs font-semibold border ${
                modalType === 'income' ? 'bg-[#4E7A65] text-white border-[#4E7A65]' : 'border-[#E8E5DF] text-[#6E6A65]'
              }`}
            >
              Pemasukan
            </button>
          </div>
          <input
            type="date"
            value={modalDate}
            onChange={(e) => setModalDate(e.target.value)}
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            value={modalTitle}
            onChange={(e) => setModalTitle(e.target.value)}
            placeholder="Judul transaksi"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <RupiahInput value={modalAmount} onChange={setModalAmount} required />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={modalCat || categories[0]?.id || ''}
              onChange={(e) => setModalCat(e.target.value)}
              className="rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-sm"
            >
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select
              value={modalWallet || wallets[0]?.id || ''}
              onChange={(e) => setModalWallet(e.target.value)}
              className="rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-sm"
            >
              {wallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          <input
            type="text"
            value={modalNote}
            onChange={(e) => setModalNote(e.target.value)}
            placeholder="Catatan tambahan (opsional)"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <PhotoUploader photoId={modalPhoto} onChange={setModalPhoto} label="Upload Foto Struk" />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white font-semibold text-sm py-2.5"
          >
            {txEditing ? 'Simpan Perubahan' : 'Simpan Transaksi'}
          </button>
        </form>
      </FormModal>

      {/* Modal Transfer Antar Dompet */}
      <FormModal
        open={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        title="Transfer Antar Dompet"
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleTransferSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Dari Dompet</label>
              <select
                value={tfFrom}
                onChange={(e) => setTfFrom(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-sm"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Ke Dompet</label>
              <select
                value={tfTo}
                onChange={(e) => setTfTo(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-sm"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6E6A65] mb-1">Nominal Transfer</label>
            <RupiahInput value={tfAmount} onChange={setTfAmount} required />
          </div>
          <input
            type="text"
            value={tfNote}
            onChange={(e) => setTfNote(e.target.value)}
            placeholder="Catatan (opsional, mis. Tarik tunai ATM)"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          {tfFrom === tfTo && (
            <p className="text-xs text-[#C84B31]">Pilih dompet asal dan tujuan yang berbeda.</p>
          )}
          <button
            type="submit"
            disabled={tfFrom === tfTo}
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white font-semibold text-sm py-2.5 disabled:opacity-50"
          >
            Transfer Sekarang
          </button>
        </form>
      </FormModal>

      {/* Modal Transaksi Rutin Bulanan */}
      <FormModal
        open={recModalOpen}
        onClose={() => setRecModalOpen(false)}
        title="Transaksi Rutin Bulanan"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          {recurringTemplates.length > 0 ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6E6A65]">
                  {recurringTemplates.length} template tersimpan
                </span>
                {recurringTemplates.length >= 2 && (
                  <button
                    type="button"
                    onClick={applyAllRecurring}
                    className="rounded-lg bg-[#4E7A65] hover:bg-[#3F6553] text-white text-[11px] font-semibold px-2.5 py-1 transition"
                  >
                    Catat Semua Sekarang
                  </button>
                )}
              </div>
              <div className="divide-y divide-[#E8E5DF] rounded-2xl border border-[#E8E5DF] overflow-hidden">
                {recurringTemplates.map((tpl) => (
                  <div key={tpl.id} className="px-3 py-2.5 bg-[#FFFFFF] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#2B2A29] truncate">{tpl.title}</p>
                      <p className="text-[11px] text-[#6E6A65]">
                        <span className={tpl.type === 'income' ? 'text-[#4E7A65] font-semibold' : 'text-[#C84B31] font-semibold'}>
                          {tpl.type === 'income' ? '+' : '-'}{formatRupiah(tpl.amount)}
                        </span>
                        {' • '}{walMap[tpl.walletId]?.name || '-'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => applyRecurringOne(tpl)}
                        className="rounded-lg bg-[#4E7A65]/10 hover:bg-[#4E7A65] text-[#3F6553] hover:text-white text-[11px] font-semibold px-2.5 py-1 transition"
                      >
                        Catat
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteRecurringTemplate(tpl.id)}
                        className="p-1 text-[#6E6A65] hover:text-[#C84B31]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#6E6A65] text-center py-2">
              Simpan tagihan atau pemasukan tetap bulanan (Gaji, Listrik, Internet) agar bisa dicatat 1 klik tiap bulan.
            </p>
          )}

          <form onSubmit={addRecurringTemplate} className="space-y-2.5 pt-3 border-t border-[#E8E5DF]">
            <p className="text-xs font-bold text-[#2B2A29]">Tambah Template Baru</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRecType('expense')}
                className={`py-1.5 rounded-xl text-xs font-semibold border ${
                  recType === 'expense' ? 'bg-[#D96B43] text-white border-[#D96B43]' : 'border-[#E8E5DF] text-[#6E6A65]'
                }`}
              >
                Pengeluaran
              </button>
              <button
                type="button"
                onClick={() => setRecType('income')}
                className={`py-1.5 rounded-xl text-xs font-semibold border ${
                  recType === 'income' ? 'bg-[#4E7A65] text-white border-[#4E7A65]' : 'border-[#E8E5DF] text-[#6E6A65]'
                }`}
              >
                Pemasukan
              </button>
            </div>
            <input
              type="text"
              required
              value={recTitle}
              onChange={(e) => setRecTitle(e.target.value)}
              placeholder="Nama rutin (mis. Internet WiFi / Gaji)"
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
            />
            <RupiahInput value={recAmount} onChange={setRecAmount} required />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={recCat || categories[0]?.id || ''}
                onChange={(e) => setRecCat(e.target.value)}
                className="rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-xs"
              >
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select
                value={recWallet || wallets[0]?.id || ''}
                onChange={(e) => setRecWallet(e.target.value)}
                className="rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-xs"
              >
                {wallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-xs font-semibold py-2.5"
            >
              + Simpan Template Rutin
            </button>
          </form>
        </div>
      </FormModal>
    </div>
  );
}
