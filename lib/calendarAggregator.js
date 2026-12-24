/**
 * Menggabungkan jadwal/tanggal dari 6 modul untuk Kalender Beranda:
 * 1. To-Do List (todos)
 * 2. Kids / Parenting (kids)
 * 3. Travel (travel)
 * 4. Projects (projects)
 * 5. Exercise (exercise.logs)
 * 6. Obat & Kesehatan (health.illnesses & health.meds expiryDate)
 */

export const MODULE_COLORS = {
  todos: { label: 'To-Do', dot: 'bg-[#D96B43]', badge: 'bg-[#D96B43]/10 text-[#C25A34]' },
  kids: { label: 'Kids', dot: 'bg-rose-500', badge: 'bg-rose-50 text-rose-700' },
  travel: { label: 'Travel', dot: 'bg-sky-500', badge: 'bg-sky-50 text-sky-700' },
  projects: { label: 'Projects', dot: 'bg-indigo-500', badge: 'bg-indigo-50 text-indigo-700' },
  exercise: { label: 'Exercise', dot: 'bg-[#4E7A65]', badge: 'bg-[#4E7A65]/10 text-[#3F6553]' },
  health: { label: 'Kesehatan', dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-800' },
};

export function aggregateCalendarEvents(data) {
  const events = [];
  if (!data) return events;

  // 1. To-Do List
  (data.todos || []).forEach((t) => {
    if (t.date) {
      events.push({
        id: `todo_${t.id}`,
        date: t.date,
        module: 'todos',
        title: t.title,
        subtitle: `${t.done ? 'Selesai' : 'Belum'} • Prioritas ${t.priority}`,
      });
    }
  });

  // 2. Kids / Parenting
  (data.kids || []).forEach((k) => {
    if (k.date) {
      events.push({
        id: `kids_${k.id}`,
        date: k.date,
        module: 'kids',
        title: k.title,
        subtitle: k.category || 'Parenting',
      });
    }
  });

  // 3. Travel
  (data.travel || []).forEach((tr) => {
    if (tr.startDate) {
      events.push({
        id: `travel_${tr.id}`,
        date: tr.startDate,
        module: 'travel',
        title: `Trip: ${tr.destination}`,
        subtitle: `Status: ${tr.status}`,
      });
    }
  });

  // 4. Projects
  (data.projects || []).forEach((p) => {
    if (p.deadline) {
      events.push({
        id: `proj_${p.id}`,
        date: p.deadline,
        module: 'projects',
        title: `Deadline: ${p.title}`,
        subtitle: `Status: ${p.status}`,
      });
    }
  });

  // 5. Exercise
  (data.exercise?.logs || []).forEach((ex) => {
    if (ex.date) {
      events.push({
        id: `ex_${ex.id}`,
        date: ex.date,
        module: 'exercise',
        title: ex.type,
        subtitle: `${ex.duration} menit`,
      });
    }
  });

  // 6. Obat & Kesehatan
  (data.health?.illnesses || []).forEach((ill) => {
    if (ill.date) {
      events.push({
        id: `ill_${ill.id}`,
        date: ill.date,
        module: 'health',
        title: `Riwayat: ${ill.diagnosis} (${ill.who})`,
        subtitle: ill.doctor || 'Kesehatan',
      });
    }
  });

  (data.health?.meds || []).forEach((med) => {
    if (med.expiryDate) {
      events.push({
        id: `med_${med.id}`,
        date: med.expiryDate,
        module: 'health',
        title: `Kadaluarsa Obat: ${med.name}`,
        subtitle: `Untuk ${med.forWho}`,
      });
    }
  });

  return events;
}
