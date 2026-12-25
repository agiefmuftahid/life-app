import {
  Home,
  Wallet,
  CheckSquare,
  UtensilsCrossed,
  Dumbbell,
  Pill,
  Hammer,
  Baby,
  Plane,
  BookOpen,
  FolderKanban,
  StickyNote,
} from 'lucide-react';

export const PILLARS = [
  {
    id: 'daily',
    label: 'Daily & Wellness',
    modules: [
      { key: 'todos', label: 'To-Do List', shortLabel: 'To-Do', icon: CheckSquare, desc: 'Tugas harian & prioritas' },
      { key: 'food', label: 'Food Prep', shortLabel: 'Food', icon: UtensilsCrossed, desc: 'Meal plan, resep & belanja' },
      { key: 'exercise', label: 'Exercise', shortLabel: 'Exercise', icon: Dumbbell, desc: 'Log olahraga & target' },
      { key: 'health', label: 'Obat & Kesehatan', shortLabel: 'Obat', icon: Pill, desc: 'Obat, alergi & riwayat sakit' },
    ],
  },
  {
    id: 'family',
    label: 'Home & Family',
    modules: [
      { key: 'finance', label: 'Finance', shortLabel: 'Finance', icon: Wallet, desc: 'Pengeluaran, pos & dompet' },
      { key: 'homeUpgrade', label: 'Home Upgrade', shortLabel: 'Rumah', icon: Hammer, desc: 'Rencana renovasi & perabot' },
      { key: 'kids', label: 'Kids / Parenting', shortLabel: 'Kids', icon: Baby, desc: 'Imunisasi, milestone & kebutuhan' },
      { key: 'travel', label: 'Travel', shortLabel: 'Travel', icon: Plane, desc: 'Multi-trip, itinerary & packing' },
    ],
  },
  {
    id: 'growth',
    label: 'Mind & Growth',
    modules: [
      { key: 'books', label: 'Books', shortLabel: 'Books', icon: BookOpen, desc: 'Bacaan, halaman & kutipan' },
      { key: 'projects', label: 'Projects', shortLabel: 'Projects', icon: FolderKanban, desc: 'Proyek pribadi & sub-tasks' },
      { key: 'notes', label: 'Notes', shortLabel: 'Notes', icon: StickyNote, desc: 'Catatan cepat & tag' },
    ],
  },
];

export const ALL_MODULES = [
  { key: 'home', label: 'Beranda', shortLabel: 'Beranda', icon: Home, desc: 'Ringkasan hari ini & kalender' },
  ...PILLARS.flatMap((p) => p.modules),
];

export function getModuleMeta(key) {
  return ALL_MODULES.find((m) => m.key === key) || ALL_MODULES[0];
}
