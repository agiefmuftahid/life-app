export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseISO, days) {
  const d = baseISO ? new Date(baseISO + 'T00:00:00') : new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatRupiah(amount) {
  const num = Number(amount) || 0;
  const abs = Math.abs(Math.round(num));
  const formatted = abs.toLocaleString('id-ID');
  return num < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function parseRupiah(str) {
  if (typeof str === 'number') return Math.round(str);
  const digits = String(str || '').replace(/[^0-9]/g, '');
  return digits ? parseInt(digits, 10) : 0;
}

const BULAN_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

const BULAN_FULL_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function formatDateID(dateStr, { fullMonth = false, relative = false } = {}) {
  if (!dateStr) return '-';
  if (relative) {
    const today = getTodayISO();
    const tomorrow = addDaysISO(today, 1);
    const yesterday = addDaysISO(today, -1);
    if (dateStr === today) return 'Hari Ini';
    if (dateStr === tomorrow) return 'Besok';
    if (dateStr === yesterday) return 'Kemarin';
  }
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return dateStr;
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const monthName = (fullMonth ? BULAN_FULL_ID : BULAN_ID)[monthIdx] || parts[1];
  return `${day} ${monthName} ${year}`;
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const today = new Date(getTodayISO() + 'T00:00:00');
  const target = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(target.getTime())) return null;
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function generateId(prefix = 'id') {
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}
