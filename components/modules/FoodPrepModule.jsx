'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, CheckSquare, Square, UtensilsCrossed, CalendarDays, ShoppingCart, Receipt, ListOrdered, AlignLeft } from 'lucide-react';
import { Doughnut } from 'react-chartjs-2';
import '@/lib/chartSetup';
import { DOUGHNUT_CHART_OPTIONS } from '@/lib/chartSetup';
import { useApp } from '@/context/AppContext';
import { generateId, getTodayISO } from '@/lib/formatters';
import SearchBar from '@/components/common/SearchBar';
import PhotoUploader, { PhotoThumb } from '@/components/common/PhotoUploader';
import FormModal from '@/components/common/FormModal';
import ChartCard from '@/components/common/ChartCard';
import IconTabs from '@/components/common/IconTabs';
import InsightsAndChartRow from '@/components/common/InsightsAndChartRow';
import RupiahInput from '@/components/common/RupiahInput';
import TagInput, { TagBadges, normalizeTags } from '@/components/common/TagInput';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const MEALS = ['Sarapan', 'Siang', 'Malam'];

export default function FoodPrepModule() {
  const { data, updateData, confirmDelete, showToast } = useApp();
  const [subTab, setSubTab] = useState('recipes');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Planner form
  const [day, setDay] = useState('Senin');
  const [meal, setMeal] = useState('Sarapan');
  const [menu, setMenu] = useState('');

  // Recipe form
  const [recTitle, setRecTitle] = useState('');
  const [recCategory, setRecCategory] = useState('Masakan Harian');
  const [recTags, setRecTags] = useState([]);
  const [recIngredients, setRecIngredients] = useState('');
  const [recStepsMode, setRecStepsMode] = useState('steps'); // 'steps' | 'paragraph'
  const [recStepsList, setRecStepsList] = useState(['']);
  const [recSteps, setRecSteps] = useState('');
  const [recPhoto, setRecPhoto] = useState(null);

  // Grocery form
  const [groceryName, setGroceryName] = useState('');
  const [groceryTags, setGroceryTags] = useState([]);

  // Catat Belanja ke Finance modal (Gabung vs Pisah per item)
  const [finModalOpen, setFinModalOpen] = useState(false);
  const [finMode, setFinMode] = useState('merge'); // 'merge' | 'split'
  const [finTitle, setFinTitle] = useState('');
  const [finAmount, setFinAmount] = useState(0);
  const [finSplitItems, setFinSplitItems] = useState([]); // [{ id, name, amount }]
  const [finCat, setFinCat] = useState(data.finance?.categories?.[0]?.id || 'cat_dapur');
  const [finWallet, setFinWallet] = useState(data.finance?.wallets?.[0]?.id || 'w1');
  const [finSavedMsg, setFinSavedMsg] = useState('');

  // Detail modal resep (untuk 2-kolom marketplace card)
  const [detailRecipe, setDetailRecipe] = useState(null);

  const food = useMemo(() => data.food || { planner: [], recipes: [], groceries: [] }, [data.food]);

  const openAdd = () => {
    setEditingId(null);
    setDay('Senin');
    setMeal('Sarapan');
    setMenu('');
    setRecTitle('');
    setRecCategory('Masakan Harian');
    setRecTags([]);
    setRecIngredients('');
    setRecStepsMode('steps');
    setRecStepsList(['']);
    setRecSteps('');
    setRecPhoto(null);
    setGroceryName('');
    setGroceryTags([]);
    setModalOpen(true);
  };

  const openEditPlan = (p) => {
    setEditingId(p.id);
    setDay(p.day || 'Senin');
    setMeal(p.meal || 'Sarapan');
    setMenu(p.menu || '');
    setModalOpen(true);
  };

  const openEditRecipe = (r) => {
    setEditingId(r.id);
    setRecTitle(r.title || '');
    setRecCategory(r.category || 'Masakan Harian');
    setRecTags(normalizeTags(r));
    setRecIngredients(r.ingredients || '');
    if (Array.isArray(r.stepsList) && r.stepsList.length > 0) {
      setRecStepsMode('steps');
      setRecStepsList(r.stepsList);
      setRecSteps(r.stepsList.join('\n'));
    } else {
      setRecStepsMode('paragraph');
      setRecSteps(r.steps || '');
      const split = (r.steps || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      setRecStepsList(split.length > 0 ? split : ['']);
    }
    setRecPhoto(r.photoId || null);
    setModalOpen(true);
  };

  const switchStepsMode = (nextMode) => {
    if (nextMode === recStepsMode) return;
    if (nextMode === 'paragraph') {
      setRecSteps(recStepsList.map((s) => s.trim()).filter(Boolean).join('\n'));
    } else {
      const split = recSteps
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      setRecStepsList(split.length > 0 ? split : ['']);
    }
    setRecStepsMode(nextMode);
  };

  const updateStepItem = (idx, value) => {
    setRecStepsList((prev) => prev.map((s, i) => (i === idx ? value : s)));
  };

  const addStepItem = () => {
    setRecStepsList((prev) => [...prev, '']);
  };

  const removeStepItem = (idx) => {
    setRecStepsList((prev) => (prev.length <= 1 ? [''] : prev.filter((_, i) => i !== idx)));
  };

  const openEditGrocery = (g) => {
    setEditingId(g.id);
    setGroceryName(g.name || '');
    setGroceryTags(normalizeTags(g));
    setModalOpen(true);
  };

  const openLogToFinance = () => {
    const checked = (food.groceries || []).filter((g) => g.checked);
    const list = checked.length > 0 ? checked : food.groceries || [];
    const summary = list.slice(0, 3).map((g) => g.name).join(', ');
    const defaultWalId = data.finance?.wallets?.[0]?.id || '';
    setFinMode('merge');
    setFinTitle(summary ? `Belanja Dapur: ${summary}${list.length > 3 ? '...' : ''}` : 'Belanja Dapur');
    setFinAmount(0);
    setFinSplitItems(list.map((g) => ({ id: g.id, name: g.name, amount: 0, walletId: defaultWalId })));
    setFinCat(data.finance?.categories?.[0]?.id || '');
    setFinWallet(defaultWalId);
    setFinModalOpen(true);
  };

  const handleSaveToFinance = (e) => {
    e.preventDefault();
    const cats = data.finance?.categories || [];
    const wals = data.finance?.wallets || [];
    const validCat = cats.some((c) => c.id === finCat) ? finCat : cats[0]?.id || '';
    const validWal = wals.some((w) => w.id === finWallet) ? finWallet : wals[0]?.id || '';

    if (finMode === 'split' && finSplitItems.length > 1) {
      const validRows = finSplitItems.filter((item) => (Number(item.amount) || 0) > 0);
      if (validRows.length === 0) return;

      const deductByWallet = {};
      const newTxs = validRows.map((item) => {
        const wId = wals.some((w) => w.id === item.walletId) ? item.walletId : validWal;
        const amt = Number(item.amount) || 0;
        deductByWallet[wId] = (deductByWallet[wId] || 0) + amt;
        return {
          id: generateId('tx'),
          date: getTodayISO(),
          type: 'expense',
          title: item.name,
          amount: amt,
          categoryId: validCat,
          walletId: wId,
          note: 'Dari Daftar Belanja Food Prep',
          photoId: null,
        };
      });
      updateData((prev) => ({
        ...prev,
        finance: {
          ...prev.finance,
          wallets: prev.finance.wallets.map((w) =>
            deductByWallet[w.id]
              ? { ...w, balance: (Number(w.balance) || 0) - deductByWallet[w.id] }
              : w
          ),
          transactions: [...newTxs, ...(prev.finance.transactions || [])],
        },
      }));
      setFinModalOpen(false);
      showToast(`${validRows.length} item belanja dicatat terpisah ke Finance`);
      return;
    }

    const cleanAmt = Number(finAmount) || 0;
    if (!finTitle.trim() || cleanAmt <= 0) return;

    updateData((prev) => ({
      ...prev,
      finance: {
        ...prev.finance,
        wallets: prev.finance.wallets.map((w) =>
          w.id === validWal ? { ...w, balance: (Number(w.balance) || 0) - cleanAmt } : w
        ),
        transactions: [
          {
            id: generateId('tx'),
            date: getTodayISO(),
            type: 'expense',
            title: finTitle.trim(),
            amount: cleanAmt,
            categoryId: validCat,
            walletId: validWal,
            note: 'Dari Daftar Belanja Food Prep',
            photoId: null,
          },
          ...(prev.finance.transactions || []),
        ],
      },
    }));
    setFinModalOpen(false);
    setFinSavedMsg('Belanja berhasil dicatat ke Finance!');
    showToast('Belanja dicatat ke Finance');
    setTimeout(() => setFinSavedMsg(''), 3500);
  };

  const savePlan = (e) => {
    e.preventDefault();
    if (!menu.trim()) return;
    updateData((prev) => ({
      ...prev,
      food: {
        ...prev.food,
        planner: editingId
          ? prev.food.planner.map((p) => (p.id === editingId ? { ...p, day, meal, menu: menu.trim() } : p))
          : [...(prev.food?.planner || []), { id: generateId('fp'), day, meal, menu: menu.trim() }],
      },
    }));
    setEditingId(null);
    setMenu('');
    setModalOpen(false);
  };

  const saveRecipe = (e) => {
    e.preventDefault();
    if (!recTitle.trim()) return;
    const cleanedStepsList =
      recStepsMode === 'steps'
        ? recStepsList.map((s) => s.trim()).filter(Boolean)
        : [];
    const payload = {
      title: recTitle.trim(),
      category: recCategory,
      tags: recTags,
      tag: recTags[0] || '',
      ingredients: recIngredients.trim(),
      steps: recStepsMode === 'paragraph' ? recSteps.trim() : cleanedStepsList.join('\n'),
      stepsList: cleanedStepsList.length > 0 ? cleanedStepsList : null,
      photoId: recPhoto,
    };
    updateData((prev) => ({
      ...prev,
      food: {
        ...prev.food,
        recipes: editingId
          ? prev.food.recipes.map((r) => (r.id === editingId ? { ...r, ...payload } : r))
          : [{ id: generateId('rec'), ...payload }, ...(prev.food?.recipes || [])],
      },
    }));
    setEditingId(null);
    setRecTitle('');
    setRecIngredients('');
    setRecSteps('');
    setRecStepsList(['']);
    setRecPhoto(null);
    setModalOpen(false);
  };

  const saveGrocery = (e) => {
    e.preventDefault();
    if (!groceryName.trim()) return;
    const payload = { name: groceryName.trim(), tags: groceryTags, tag: groceryTags[0] || '' };
    updateData((prev) => ({
      ...prev,
      food: {
        ...prev.food,
        groceries: editingId
          ? prev.food.groceries.map((g) => (g.id === editingId ? { ...g, ...payload } : g))
          : [...(prev.food?.groceries || []), { id: generateId('gr'), ...payload, checked: false }],
      },
    }));
    setEditingId(null);
    setGroceryName('');
    setGroceryTags([]);
    setModalOpen(false);
  };

  const checkedGroceryCount = useMemo(
    () => (food.groceries || []).filter((g) => g.checked).length,
    [food.groceries]
  );

  const clearCheckedGroceries = () => {
    if (checkedGroceryCount === 0) return;
    confirmDelete({
      title: 'Hapus Belanja Tercentang?',
      message: `Hapus ${checkedGroceryCount} item belanja yang sudah tercentang?`,
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          food: {
            ...prev.food,
            groceries: prev.food.groceries.filter((g) => !g.checked),
          },
        }));
        showToast(`${checkedGroceryCount} item tercentang dihapus`, 'info');
      },
    });
  };

  const toggleGrocery = (id) => {
    updateData((prev) => ({
      ...prev,
      food: {
        ...prev.food,
        groceries: prev.food.groceries.map((g) => (g.id === id ? { ...g, checked: !g.checked } : g)),
      },
    }));
  };

  const deleteItem = (key, id) => {
    confirmDelete({
      title: 'Hapus Item?',
      message: 'Yakin ingin menghapus item ini dari Food Prep?',
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          food: {
            ...prev.food,
            [key]: prev.food[key].filter((x) => x.id !== id),
          },
        }));
        showToast('Item dihapus', 'info');
      },
    });
  };

  const chartData = useMemo(() => {
    const checked = (food.groceries || []).filter((g) => g.checked).length;
    const unchecked = (food.groceries || []).length - checked;
    return {
      labels: ['Sudah Dibeli', 'Belum Dibeli'],
      datasets: [
        {
          data: [checked, unchecked],
          backgroundColor: ['#4E7A65', '#E8E5DF'],
          borderWidth: 0,
        },
      ],
    };
  }, [food.groceries]);

  const addBtnLabel =
    subTab === 'planner' ? 'Tambah Menu' : subTab === 'recipes' ? 'Tambah Resep' : 'Tambah Belanja';
  const modalTitle = editingId
    ? subTab === 'planner'
      ? 'Edit Menu'
      : subTab === 'recipes'
      ? 'Edit Resep'
      : 'Edit Item Belanja'
    : addBtnLabel;

  return (
    <div className="space-y-5">
      {/* Marketplace-style Icon Sub-Tabs */}
      <IconTabs
        activeKey={subTab}
        onChange={setSubTab}
        tabs={[
          { key: 'recipes', label: 'Bank Resep', sublabel: `${(food.recipes || []).length} resep`, icon: UtensilsCrossed, tint: 'bg-[#D96B43]/10 text-[#D96B43]' },
          { key: 'planner', label: 'Meal Plan', sublabel: 'Jadwal mingguan', icon: CalendarDays, tint: 'bg-[#4E7A65]/10 text-[#4E7A65]' },
          { key: 'groceries', label: 'Belanja', sublabel: `${(food.groceries || []).length} item`, icon: ShoppingCart, tint: 'bg-amber-50 text-amber-700' },
        ]}
      />

      <InsightsAndChartRow moduleKey="food" moduleName="Food Prep">
        <ChartCard title="Status Daftar Belanja" subtitle="Sudah dibeli vs belum" heightClass="h-40">
          <div className="h-full flex items-center justify-center">
            <Doughnut data={chartData} options={DOUGHNUT_CHART_OPTIONS} />
          </div>
        </ChartCard>
      </InsightsAndChartRow>

      <div className="flex items-center gap-3">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Cari menu, resep, belanja..." />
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

      <div className="space-y-4">
          {subTab === 'planner' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DAYS.map((d) => {
                const items = (food.planner || []).filter(
                  (p) => p.day === d && (!search || p.menu.toLowerCase().includes(search.toLowerCase()))
                );
                if (search && items.length === 0) return null;
                return (
                  <div key={d} className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 space-y-2">
                    <h4 className="text-sm font-bold text-[#2B2A29] border-b border-[#E8E5DF] pb-1.5">{d}</h4>
                    {items.length === 0 ? (
                      <p className="text-xs text-[#6E6A65]">Belum ada menu.</p>
                    ) : (
                      items.map((p) => (
                        <div key={p.id} className="flex items-center justify-between text-sm gap-2">
                          <div className="min-w-0">
                            <span className="text-[11px] font-semibold text-[#4E7A65] mr-1.5">{p.meal}:</span>
                            <span className="text-[#2B2A29]">{p.menu}</span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditPlan(p)}
                              className="p-1 text-[#6E6A65] hover:text-[#4E7A65]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteItem('planner', p.id)}
                              className="p-1 text-[#6E6A65] hover:text-[#C84B31]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {subTab === 'recipes' && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {(food.recipes || [])
                .filter((r) => !search || `${r.title} ${r.category || ''} ${normalizeTags(r).join(' ')}`.toLowerCase().includes(search.toLowerCase()))
                .map((r) => (
                  <div
                    key={r.id}
                    onClick={() => setDetailRecipe(r)}
                    className="group cursor-pointer rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] shadow-sm hover:border-[#4E7A65]/50 transition overflow-hidden flex flex-col"
                  >
                    {/* Cover Image / Placeholder ala Marketplace */}
                    <div className="relative w-full aspect-[4/3] bg-[#FAF9F6] border-b border-[#E8E5DF] overflow-hidden flex items-center justify-center">
                      {r.photoId ? (
                        <PhotoThumb photoId={r.photoId} className="w-full h-full rounded-none border-0" />
                      ) : (
                        <UtensilsCrossed className="h-7 w-7 text-[#4E7A65]/35" />
                      )}
                      <div
                        className="absolute top-1.5 right-1.5 flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => openEditRecipe(r)}
                          className="p-1.5 rounded-lg bg-white/90 backdrop-blur border border-[#E8E5DF] text-[#6E6A65] hover:text-[#4E7A65] shadow-sm"
                          title="Edit resep"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteItem('recipes', r.id)}
                          className="p-1.5 rounded-lg bg-white/90 backdrop-blur border border-[#E8E5DF] text-[#6E6A65] hover:text-[#C84B31] shadow-sm"
                          title="Hapus resep"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    {/* Info Kartu Ringkas */}
                    <div className="p-3 space-y-1.5 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <h4 className="font-bold text-xs sm:text-sm text-[#2B2A29] line-clamp-2 leading-snug">
                          {r.title}
                        </h4>
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#FAF9F6] border border-[#E8E5DF] text-[#6E6A65] truncate max-w-full">
                            {r.category}
                          </span>
                          <TagBadges item={r} />
                        </div>
                      </div>
                      {r.ingredients && (
                        <p className="text-[11px] text-[#6E6A65] line-clamp-2 leading-relaxed pt-0.5">
                          {r.ingredients}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {subTab === 'groceries' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] px-4 py-3">
                <p className="text-xs text-[#6E6A65]">
                  Selesai belanja? Catat total belanjanya langsung ke modul <strong>Finance</strong>.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {checkedGroceryCount > 0 && (
                    <button
                      type="button"
                      onClick={clearCheckedGroceries}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] hover:border-[#C84B31]/40 hover:text-[#C84B31] text-[#6E6A65] text-xs font-semibold px-3 py-1.5 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus Tercentang ({checkedGroceryCount})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={openLogToFinance}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#D96B43] hover:bg-[#C25A34] text-white text-xs font-semibold px-3 py-1.5 shadow-sm transition"
                  >
                    <Receipt className="h-3.5 w-3.5" />
                    <span>Catat ke Finance</span>
                  </button>
                </div>
              </div>
              {finSavedMsg && <p className="text-xs font-semibold text-[#4E7A65] px-1">{finSavedMsg}</p>}

              <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] divide-y divide-[#E8E5DF]">
                {(food.groceries || [])
                  .filter((g) => !search || `${g.name} ${normalizeTags(g).join(' ')}`.toLowerCase().includes(search.toLowerCase()))
                  .map((g) => (
                    <div key={g.id} className="px-4 py-3 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => toggleGrocery(g.id)}
                        className="flex flex-wrap items-center gap-2 text-left flex-1 min-w-0"
                      >
                        {g.checked ? (
                          <CheckSquare className="h-5 w-5 text-[#4E7A65] shrink-0" />
                        ) : (
                          <Square className="h-5 w-5 text-[#6E6A65] shrink-0" />
                        )}
                        <span className={`text-sm truncate ${g.checked ? 'line-through text-[#6E6A65]' : 'text-[#2B2A29]'}`}>
                          {g.name}
                        </span>
                        <TagBadges item={g} />
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditGrocery(g)}
                          className="p-1 text-[#6E6A65] hover:text-[#4E7A65]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteItem('groceries', g.id)}
                          className="p-1 text-[#6E6A65] hover:text-[#C84B31]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>

      <FormModal open={modalOpen} onClose={() => setModalOpen(false)} title={modalTitle}>
        {subTab === 'planner' && (
          <form onSubmit={savePlan} className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Hari</label>
                <select
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                  className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-sm"
                >
                  {DAYS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Waktu</label>
                <select
                  value={meal}
                  onChange={(e) => setMeal(e.target.value)}
                  className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-sm"
                >
                  {MEALS.map((m) => <option key={m}>{m}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Menu</label>
              <input
                type="text"
                required
                autoFocus
                value={menu}
                onChange={(e) => setMenu(e.target.value)}
                placeholder="Contoh: Nasi Goreng Kampung"
                className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
            >
              {editingId ? 'Simpan Perubahan' : 'Simpan Menu'}
            </button>
          </form>
        )}

        {subTab === 'recipes' && (
          <form onSubmit={saveRecipe} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                autoFocus
                value={recTitle}
                onChange={(e) => setRecTitle(e.target.value)}
                placeholder="Nama Resep"
                className="sm:col-span-2 rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={recCategory}
                onChange={(e) => setRecCategory(e.target.value)}
                placeholder="Kategori"
                className="rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
              />
            </div>
            <TagInput value={recTags} onChange={setRecTags} placeholder="Tag opsional (ketik lalu tekan Enter)..." />
            <textarea
              rows={2}
              value={recIngredients}
              onChange={(e) => setRecIngredients(e.target.value)}
              placeholder="Bahan-bahan utama..."
              className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
            />
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-[#6E6A65]">Langkah-Langkah Memasak</label>
                <div className="inline-flex rounded-lg border border-[#E8E5DF] bg-[#FAF9F6] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => switchStepsMode('steps')}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-semibold transition ${
                      recStepsMode === 'steps' ? 'bg-[#FFFFFF] text-[#4E7A65] shadow-sm' : 'text-[#6E6A65]'
                    }`}
                  >
                    <ListOrdered className="h-3 w-3" />
                    <span>Step-by-Step</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchStepsMode('paragraph')}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-semibold transition ${
                      recStepsMode === 'paragraph' ? 'bg-[#FFFFFF] text-[#4E7A65] shadow-sm' : 'text-[#6E6A65]'
                    }`}
                  >
                    <AlignLeft className="h-3 w-3" />
                    <span>Paragraf</span>
                  </button>
                </div>
              </div>

              {recStepsMode === 'steps' ? (
                <div className="space-y-2">
                  {recStepsList.map((st, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="h-6 w-6 rounded-full bg-[#4E7A65]/10 text-[#3F6553] text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={st}
                        onChange={(e) => updateStepItem(idx, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addStepItem();
                          }
                        }}
                        placeholder={`Langkah ${idx + 1}...`}
                        className="flex-1 rounded-xl border border-[#E8E5DF] px-3 py-1.5 text-sm focus:border-[#4E7A65] focus:outline-none"
                      />
                      {recStepsList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeStepItem(idx)}
                          className="p-1 text-[#6E6A65] hover:text-[#C84B31]"
                          title="Hapus langkah"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addStepItem}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#4E7A65] hover:text-[#3F6553] pt-0.5"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Tambah Langkah</span>
                  </button>
                </div>
              ) : (
                <textarea
                  rows={4}
                  value={recSteps}
                  onChange={(e) => setRecSteps(e.target.value)}
                  placeholder="Tulis cara membuat dalam bentuk paragraf..."
                  className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm focus:border-[#4E7A65] focus:outline-none"
                />
              )}
            </div>
            <PhotoUploader photoId={recPhoto} onChange={setRecPhoto} label="Upload Foto Masakan" />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
            >
              {editingId ? 'Simpan Perubahan' : 'Simpan Resep'}
            </button>
          </form>
        )}

        {subTab === 'groceries' && (
          <form onSubmit={saveGrocery} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Nama Item Belanja</label>
              <input
                type="text"
                required
                autoFocus
                value={groceryName}
                onChange={(e) => setGroceryName(e.target.value)}
                placeholder="Contoh: Minyak Goreng 2L"
                className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
              />
            </div>
            <TagInput
              label="Tag (Opsional)"
              value={groceryTags}
              onChange={setGroceryTags}
              placeholder="Contoh: Pasar, Supermarket (Enter)..."
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
            >
              {editingId ? 'Simpan Perubahan' : 'Tambah ke Daftar Belanja'}
            </button>
          </form>
        )}
      </FormModal>

      {/* Modal Detail Resep (saat kartu resep diklik) */}
      <FormModal
        open={Boolean(detailRecipe)}
        onClose={() => setDetailRecipe(null)}
        title={detailRecipe?.title || 'Detail Resep'}
        maxWidth="max-w-md"
      >
        {detailRecipe && (
          <div className="space-y-4">
            {detailRecipe.photoId && (
              <PhotoThumb photoId={detailRecipe.photoId} className="w-full h-52 rounded-2xl" />
            )}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#FAF9F6] border border-[#E8E5DF] text-[#6E6A65]">
                {detailRecipe.category}
              </span>
              <TagBadges item={detailRecipe} />
            </div>
            {detailRecipe.ingredients && (
              <div className="rounded-2xl bg-[#FAF9F6] border border-[#E8E5DF] p-3.5 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6E6A65]">Bahan-Bahan</p>
                <p className="text-sm text-[#2B2A29] leading-relaxed">{detailRecipe.ingredients}</p>
              </div>
            )}
            {(Array.isArray(detailRecipe.stepsList) && detailRecipe.stepsList.length > 0) || detailRecipe.steps ? (
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6E6A65]">Cara Memasak</p>
                {Array.isArray(detailRecipe.stepsList) && detailRecipe.stepsList.length > 0 ? (
                  <ol className="space-y-2">
                    {detailRecipe.stepsList.map((st, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#2B2A29]">
                        <span className="h-6 w-6 rounded-full bg-[#4E7A65]/10 text-[#3F6553] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{st}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-sm text-[#2B2A29] whitespace-pre-line leading-relaxed">{detailRecipe.steps}</p>
                )}
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => {
                const target = detailRecipe;
                setDetailRecipe(null);
                openEditRecipe(target);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5 transition"
            >
              <Pencil className="h-4 w-4" />
              <span>Edit Resep</span>
            </button>
          </div>
        )}
      </FormModal>

      <FormModal
        open={finModalOpen}
        onClose={() => setFinModalOpen(false)}
        title="Catat Belanja ke Finance"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveToFinance} className="space-y-3.5">
          {finSplitItems.length > 1 && (
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#FAF9F6] border border-[#E8E5DF] p-1">
              <button
                type="button"
                onClick={() => setFinMode('merge')}
                className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                  finMode === 'merge' ? 'bg-[#FFFFFF] text-[#4E7A65] shadow-sm' : 'text-[#6E6A65]'
                }`}
              >
                Gabung 1 Transaksi
              </button>
              <button
                type="button"
                onClick={() => setFinMode('split')}
                className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                  finMode === 'split' ? 'bg-[#FFFFFF] text-[#4E7A65] shadow-sm' : 'text-[#6E6A65]'
                }`}
              >
                Pisah Per Item ({finSplitItems.length})
              </button>
            </div>
          )}

          {finMode === 'split' && finSplitItems.length > 1 ? (
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {finSplitItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] p-2.5 space-y-2"
                >
                  <p className="text-xs font-bold text-[#2B2A29] truncate" title={item.name}>
                    {item.name}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <RupiahInput
                      value={item.amount}
                      onChange={(val) =>
                        setFinSplitItems((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, amount: val } : x))
                        )
                      }
                      placeholder="Rp 0"
                    />
                    <select
                      value={item.walletId}
                      onChange={(e) =>
                        setFinSplitItems((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, walletId: e.target.value } : x))
                        )
                      }
                      className="rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-xs"
                    >
                      {(data.finance?.wallets || []).map((w) => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
              <p className="text-[11px] text-[#6E6A65]">
                Item dengan nominal Rp 0 akan dilewati.
              </p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Keterangan Belanja</label>
                <input
                  type="text"
                  required
                  value={finTitle}
                  onChange={(e) => setFinTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Total Nominal</label>
                <RupiahInput value={finAmount} onChange={setFinAmount} required />
              </div>
            </>
          )}

          <div className={`grid ${finMode === 'split' && finSplitItems.length > 1 ? 'grid-cols-1' : 'grid-cols-2'} gap-2.5`}>
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Pos Anggaran</label>
              <select
                value={finCat}
                onChange={(e) => setFinCat(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-sm"
              >
                {(data.finance?.categories || []).map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            {!(finMode === 'split' && finSplitItems.length > 1) && (
              <div>
                <label className="block text-xs font-medium text-[#6E6A65] mb-1">Dompet</label>
                <select
                  value={finWallet}
                  onChange={(e) => setFinWallet(e.target.value)}
                  className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-2 text-sm"
                >
                  {(data.finance?.wallets || []).map((w) => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-[#D96B43] hover:bg-[#C25A34] text-white text-sm font-semibold py-2.5"
          >
            {finMode === 'split' && finSplitItems.length > 1
              ? 'Simpan Per Item ke Finance'
              : 'Simpan ke Finance'}
          </button>
        </form>
      </FormModal>
    </div>
  );
}
