import { daysUntil, formatRupiah, getTodayISO } from './formatters';

/**
 * Rule-based smart suggestions untuk 11 modul.
 * Mengembalikan [] jika tidak ada saran/aksi yang perlu ditampilkan
 * sehingga panel Quick Suggestions otomatis disembunyikan dan Chart melebar.
 */
export function getModuleInsights(moduleKey, data) {
  if (!data) return [];
  const today = getTodayISO();

  switch (moduleKey) {
    case 'finance': {
      const txs = data.finance?.transactions || [];
      const cats = data.finance?.categories || [];
      const currentMonth = today.slice(0, 7);
      const monthlyExpenses = txs.filter((t) => t.type === 'expense' && t.date?.startsWith(currentMonth));
      const insights = [];

      cats.forEach((cat) => {
        const spent = monthlyExpenses
          .filter((t) => t.categoryId === cat.id)
          .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
        if (cat.limit > 0 && spent >= cat.limit * 0.85) {
          const pct = Math.round((spent / cat.limit) * 100);
          insights.push(
            `Pos "${cat.name}" sudah terpakai ${pct}% (${formatRupiah(spent)} dari batas ${formatRupiah(cat.limit)}).`
          );
        }
      });
      return insights;
    }

    case 'todos': {
      const todos = data.todos || [];
      const overdue = todos.filter((t) => !t.done && t.date && t.date < today);
      const high = todos.filter((t) => !t.done && t.priority === 'Tinggi');
      const insights = [];
      if (overdue.length > 0) {
        insights.push(`Ada ${overdue.length} tugas lewat tenggat. Pertimbangkan menjadwalkan ulang ke hari ini.`);
      }
      if (high.length > 0) {
        insights.push(`Prioritaskan ${high.length} tugas bertanda Tinggi terlebih dahulu.`);
      }
      return insights;
    }

    case 'food': {
      const groceries = data.food?.groceries || [];
      const unchecked = groceries.filter((g) => !g.checked);
      const insights = [];
      if (unchecked.length > 0) {
        insights.push(`Masih ada ${unchecked.length} item di daftar belanja yang belum tercentang.`);
      }
      return insights;
    }

    case 'exercise': {
      const targets = data.exercise?.targets || [];
      const insights = [];
      targets.forEach((t) => {
        if (t.current < t.goal) {
          insights.push(`Target "${t.name}": kurang ${t.goal - t.current} ${t.unit} lagi untuk tercapai.`);
        }
      });
      return insights;
    }

    case 'health': {
      const meds = data.health?.meds || [];
      const allergies = data.health?.allergies || [];
      const insights = [];
      meds.forEach((m) => {
        const diff = daysUntil(m.expiryDate);
        if (diff !== null && diff <= 30) {
          insights.push(
            diff < 0
              ? `Peringatan: Obat "${m.name}" sudah melewati tanggal kadaluarsa!`
              : `Obat "${m.name}" akan kadaluarsa dalam ${diff} hari.`
          );
        }
      });
      if (allergies.some((a) => a.severity === 'Berat')) {
        insights.push('Ada alergi tingkat Berat tercatat. Pastikan anggota keluarga tahu penanganan daruratnya.');
      }
      return insights;
    }

    case 'homeUpgrade': {
      const items = data.homeUpgrade || [];
      const saving = items.filter((i) => i.status === 'Nabung' && (i.estimate || 0) > (i.saved || 0));
      if (saving.length === 0) return [];
      const next = saving[0];
      const sisa = Math.max(0, (next.estimate || 0) - (next.saved || 0));
      return [`"${next.title}" butuh ${formatRupiah(sisa)} lagi untuk mencapai estimasi biaya.`];
    }

    case 'kids': {
      const items = data.kids || [];
      const upcoming = items.filter((k) => k.date && daysUntil(k.date) >= 0 && daysUntil(k.date) <= 14);
      if (upcoming.length === 0) return [];
      return [`Ada ${upcoming.length} jadwal anak dalam 14 hari ke depan: "${upcoming[0].title}".`];
    }

    case 'travel': {
      const trips = data.travel || [];
      const active = trips.find((t) => t.status === 'Akan Datang') || trips[0];
      if (!active) return [];
      const insights = [];
      const unpacked = (active.packing || []).filter((p) => !p.packed).length;
      if (active.budget > 0 && active.spent > active.budget * 0.85) {
        const pct = Math.round(((active.spent || 0) / active.budget) * 100);
        insights.push(`Trip "${active.destination}": realisasi bujet sudah ${pct}% (${formatRupiah(active.spent)}).`);
      }
      if (unpacked > 0) {
        insights.push(`Trip "${active.destination}": masih ada ${unpacked} barang di Packing Checklist yang belum dikemas.`);
      }
      return insights;
    }

    case 'books': {
      const books = data.books || [];
      const reading = books.filter((b) => b.status === 'Sedang Dibaca');
      if (reading.length === 0) return [];
      const b = reading[0];
      const sisa = Math.max(0, (b.totalPages || 0) - (b.currentPage || 0));
      return sisa > 0 ? [`"${b.title}" tinggal ${sisa} halaman lagi. Targetkan 10–15 halaman hari ini!`] : [];
    }

    case 'projects': {
      const projects = data.projects || [];
      const active = projects.filter((p) => p.status !== 'Selesai');
      if (active.length === 0) return [];
      const p = active[0];
      const total = p.subtasks?.length || 0;
      const done = (p.subtasks || []).filter((s) => s.done).length;
      return total > 0 ? [`Proyek "${p.title}": ${done}/${total} sub-task selesai.`] : [];
    }

    case 'notes': {
      return [];
    }

    default:
      return [];
  }
}

export async function askGeminiInsight({ apiKey, moduleName, summaryText }) {
  if (!apiKey) throw new Error('Gemini API Key belum diisi di Pengaturan.');
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Kamu adalah asisten rumah tangga & Life OS yang hangat, praktis, dan ringkas (maksimal 3 kalimat bahasa Indonesia). Berikan saran konkret untuk modul ${moduleName} berdasarkan ringkasan data berikut:\n${summaryText}`,
              },
            ],
          },
        ],
      }),
    }
  );
  if (!res.ok) {
    throw new Error('Gagal memanggil Gemini API. Periksa API Key Anda.');
  }
  const json = await res.json();
  return json.candidates?.[0]?.content?.parts?.[0]?.text || 'Belum ada saran tambahan saat ini.';
}
