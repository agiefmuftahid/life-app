import { getTodayISO, addDaysISO } from './formatters';

export const DEFAULT_CATEGORIES = [
  { id: 'cat_dapur', name: 'Belanja Dapur', icon: 'utensils', color: 'emerald', limit: 2500000 },
  { id: 'cat_jajan', name: 'Makan & Jajan', icon: 'coffee', color: 'amber', limit: 1200000 },
  { id: 'cat_tagihan', name: 'Tagihan & Listrik', icon: 'zap', color: 'sky', limit: 1500000 },
  { id: 'cat_anak', name: 'Kebutuhan Anak', icon: 'baby', color: 'rose', limit: 1500000 },
  { id: 'cat_transport', name: 'Transportasi', icon: 'car', color: 'indigo', limit: 800000 },
  { id: 'cat_kesehatan', name: 'Kesehatan', icon: 'heart-pulse', color: 'teal', limit: 750000 },
];

export const DEFAULT_WALLETS = [
  { id: 'w1', name: 'BCA Utama', balance: 8450000, icon: 'landmark', color: 'sky' },
  { id: 'w2', name: 'Dompet Tunai', balance: 650000, icon: 'wallet', color: 'emerald' },
  { id: 'w3', name: 'GoPay / QRIS', balance: 420000, icon: 'smartphone', color: 'indigo' },
];

export function createDefaultData() {
  const today = getTodayISO();
  const tomorrow = addDaysISO(today, 1);
  const nextWeek = addDaysISO(today, 5);

  return {
    version: '1.0.0',
    updatedAt: new Date().toISOString(),
    settings: {
      userName: 'Keluarga',
      geminiApiKey: '',
    },
    finance: {
      wallets: DEFAULT_WALLETS,
      categories: DEFAULT_CATEGORIES,
      transactions: [
        {
          id: 'tx1',
          date: today,
          type: 'expense',
          title: 'Belanja Sayur & Lauk',
          amount: 115000,
          categoryId: 'cat_dapur',
          walletId: 'w2',
          note: 'Pasar pagi',
          photoId: null,
        },
        {
          id: 'tx2',
          date: addDaysISO(today, -1),
          type: 'expense',
          title: 'Token Listrik PLN',
          amount: 202500,
          categoryId: 'cat_tagihan',
          walletId: 'w1',
          note: '',
          photoId: null,
        },
        {
          id: 'tx3',
          date: addDaysISO(today, -2),
          type: 'income',
          title: 'Gaji / Pemasukan Bulanan',
          amount: 9500000,
          categoryId: 'cat_dapur',
          walletId: 'w1',
          note: 'Pemasukan rutin',
          photoId: null,
        },
      ],
    },
    todos: [
      {
        id: 't1',
        date: today,
        title: 'Belanja sayur & buah mingguan',
        priority: 'Tinggi',
        recurring: 'Mingguan',
        done: false,
      },
      {
        id: 't2',
        date: today,
        title: 'Cek stok vitamin & obat anak',
        priority: 'Sedang',
        recurring: 'Tidak',
        done: true,
      },
      {
        id: 't3',
        date: tomorrow,
        title: 'Bayar iuran lingkungan RT',
        priority: 'Rendah',
        recurring: 'Bulanan',
        done: false,
      },
    ],
    food: {
      planner: [
        { id: 'fp1', day: 'Senin', meal: 'Sarapan', menu: 'Oatmeal Pisang & Madu' },
        { id: 'fp2', day: 'Senin', meal: 'Siang', menu: 'Soto Ayam Bening & Tempe' },
        { id: 'fp3', day: 'Selasa', meal: 'Malam', menu: 'Tumis Brokoli Udang' },
      ],
      recipes: [
        {
          id: 'rec1',
          title: 'Soto Ayam Bening Praktis',
          category: 'Masakan Harian',
          ingredients: 'Ayam kampung, serai, daun jeruk, kunyit, bawang putih',
          steps: 'Rebus ayam hingga empuk, tumis bumbu halus, masukkan ke kuah kaldu.',
          photoId: null,
        },
      ],
      groceries: [
        { id: 'gr1', name: 'Telur Ayam 1 kg', checked: false },
        { id: 'gr2', name: 'Beras Pandan Wangi 5 kg', checked: true },
        { id: 'gr3', name: 'Brokoli & Wortel', checked: false },
      ],
    },
    exercise: {
      streak: 3,
      targets: [
        { id: 'et1', name: 'Sesi Olahraga Mingguan', current: 2, goal: 4, unit: 'sesi' },
        { id: 'et2', name: 'Jalan Santai / Lari', current: 65, goal: 120, unit: 'menit' },
      ],
      logs: [
        {
          id: 'ex1',
          date: today,
          type: 'Jalan Pagi',
          duration: 35,
          note: 'Keliling komplek pagi hari',
          photoId: null,
        },
      ],
    },
    health: {
      meds: [
        {
          id: 'med1',
          name: 'Paracetamol 500mg',
          purpose: 'Penurun demam & pereda nyeri',
          dosage: '3x1 tablet sesudah makan',
          forWho: 'Dewasa',
          expiryDate: addDaysISO(today, 180),
          photoId: null,
        },
      ],
      allergies: [
        {
          id: 'alg1',
          trigger: 'Udang / Seafood',
          forWho: 'Ayah',
          severity: 'Sedang',
          reaction: 'Gatal kulit & bentol ringan',
          handling: 'Hindari pemicu, siapkan Cetirizine',
        },
      ],
      illnesses: [
        {
          id: 'ill1',
          date: addDaysISO(today, -10),
          who: 'Anak',
          diagnosis: 'Batuk Pilek Ringan',
          medsTaken: 'Sirup herbal & banyak air hangat',
          doctor: 'Klinik Keluarga Sehat',
          photoId: null,
        },
      ],
    },
    homeUpgrade: [
      {
        id: 'hu1',
        title: 'Ganti Rak Sepatu Kayu Minimalis',
        estimate: 850000,
        saved: 400000,
        status: 'Nabung',
        note: 'Ukuran 80cm warna natural',
        photoId: null,
      },
    ],
    kids: [
      {
        id: 'k1',
        date: nextWeek,
        category: 'Imunisasi & Dokter',
        title: 'Kontrol Tumbuh Kembang & Vitamin A',
        note: 'Bawa buku KIA',
        photoId: null,
      },
    ],
    travel: [
      {
        id: 'tr1',
        destination: 'Bandung — Lembang',
        startDate: addDaysISO(today, 20),
        endDate: addDaysISO(today, 22),
        status: 'Akan Datang',
        budget: 3500000,
        spent: 750000,
        itinerary: [
          { id: 'it1', day: 'Hari 1', activity: 'Check-in villa & makan siang Sunda' },
          { id: 'it2', day: 'Hari 2', activity: 'Farmhouse & Kebun Begonia' },
        ],
        packing: [
          { id: 'pk1', item: 'Jaket hangat anak', packed: true },
          { id: 'pk2', item: 'Kotak P3K & Termometer', packed: false },
        ],
        photos: [],
      },
    ],
    books: [
      {
        id: 'bk1',
        title: 'Atomic Habits',
        author: 'James Clear',
        status: 'Sedang Dibaca',
        totalPages: 320,
        currentPage: 110,
        quote: 'You do not rise to the level of your goals. You fall to the level of your systems.',
        photoId: null,
      },
    ],
    projects: [
      {
        id: 'prj1',
        title: 'Rapikan Arsip Dokumen Rumah',
        deadline: nextWeek,
        status: 'Proses',
        subtasks: [
          { id: 'st1', title: 'Pisahkan akta & sertifikat', done: true },
          { id: 'st2', title: 'Scan PDF cadangan ke Drive', done: false },
        ],
        photoId: null,
      },
    ],
    notes: [
      {
        id: 'n1',
        tag: 'Rumah',
        title: 'Ukuran Gorden Ruang Tamu',
        content: 'Lebar jendela 220 cm, tinggi 240 cm. Pakai warna linen krem.',
        createdAt: today,
        photoId: null,
      },
    ],
  };
}

export function extractYearSlice(obj) {
  return {
    finance: obj.finance || { wallets: DEFAULT_WALLETS, categories: DEFAULT_CATEGORIES, transactions: [] },
    todos: obj.todos || [],
    food: obj.food || { planner: [], recipes: [], groceries: [] },
    exercise: obj.exercise || { streak: 0, targets: [], logs: [] },
    health: obj.health || { meds: [], allergies: [], illnesses: [] },
    homeUpgrade: obj.homeUpgrade || [],
    kids: obj.kids || [],
    travel: obj.travel || [],
    books: obj.books || [],
    projects: obj.projects || [],
    notes: obj.notes || [],
  };
}

export function createNewYearSlice(sourceSlice, { carryOver = true } = {}) {
  if (carryOver && sourceSlice) {
    return {
      finance: {
        wallets: (sourceSlice.finance?.wallets || DEFAULT_WALLETS).map((w) => ({ ...w })),
        categories: (sourceSlice.finance?.categories || DEFAULT_CATEGORIES).map((c) => ({ ...c })),
        transactions: [],
      },
      todos: [],
      food: { planner: [], recipes: (sourceSlice.food?.recipes || []).map((r) => ({ ...r })), groceries: [] },
      exercise: {
        streak: 0,
        targets: (sourceSlice.exercise?.targets || []).map((t) => ({ ...t, current: 0 })),
        logs: [],
      },
      health: {
        meds: (sourceSlice.health?.meds || []).map((m) => ({ ...m })),
        allergies: (sourceSlice.health?.allergies || []).map((a) => ({ ...a })),
        illnesses: [],
      },
      homeUpgrade: [],
      kids: [],
      travel: [],
      books: [],
      projects: [],
      notes: [],
    };
  }

  return {
    finance: {
      wallets: DEFAULT_WALLETS.map((w) => ({ ...w, balance: 0 })),
      categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
      transactions: [],
    },
    todos: [],
    food: { planner: [], recipes: [], groceries: [] },
    exercise: { streak: 0, targets: [], logs: [] },
    health: { meds: [], allergies: [], illnesses: [] },
    homeUpgrade: [],
    kids: [],
    travel: [],
    books: [],
    projects: [],
    notes: [],
  };
}

export function normalizeRootData(raw) {
  const currentYear = String(new Date().getFullYear());
  if (!raw || typeof raw !== 'object') {
    const def = createDefaultData();
    return {
      version: '1.1.0',
      updatedAt: def.updatedAt,
      settings: def.settings,
      activeYear: currentYear,
      years: { [currentYear]: extractYearSlice(def) },
    };
  }

  // Already multi-year v1.1.0+
  if (raw.years && typeof raw.years === 'object' && Object.keys(raw.years).length > 0) {
    const yearKeys = Object.keys(raw.years);
    const active = raw.activeYear && raw.years[String(raw.activeYear)] ? String(raw.activeYear) : yearKeys[yearKeys.length - 1];
    return {
      version: '1.1.0',
      updatedAt: raw.updatedAt || new Date().toISOString(),
      settings: raw.settings || { userName: 'Keluarga', geminiApiKey: '' },
      activeYear: active,
      years: raw.years,
    };
  }

  // Seamless migration from v1.0.0 flat format
  return {
    version: '1.1.0',
    updatedAt: raw.updatedAt || new Date().toISOString(),
    settings: raw.settings || { userName: 'Keluarga', geminiApiKey: '' },
    activeYear: currentYear,
    years: {
      [currentYear]: extractYearSlice(raw),
    },
  };
}
