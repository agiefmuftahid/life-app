'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, CheckSquare, Square, FolderKanban, Check, X } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import '@/lib/chartSetup';
import { BASE_CHART_OPTIONS } from '@/lib/chartSetup';
import { useApp } from '@/context/AppContext';
import { formatDateID, generateId, getTodayISO } from '@/lib/formatters';
import SearchBar from '@/components/common/SearchBar';
import PhotoUploader, { PhotoThumb } from '@/components/common/PhotoUploader';
import FormModal from '@/components/common/FormModal';
import ChartCard from '@/components/common/ChartCard';
import InsightsAndChartRow from '@/components/common/InsightsAndChartRow';

export default function ProjectsModule() {
  const { data, updateData, confirmDelete, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState(getTodayISO());
  const [status, setStatus] = useState('Proses');
  const [photoId, setPhotoId] = useState(null);
  const [subInputs, setSubInputs] = useState({});
  const [editingSub, setEditingSub] = useState(null); // { projectId, subId, title }

  const projects = useMemo(() => data.projects || [], [data.projects]);

  const openAdd = () => {
    setEditingId(null);
    setTitle('');
    setDeadline(getTodayISO());
    setStatus('Proses');
    setPhotoId(null);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setTitle(p.title || '');
    setDeadline(p.deadline || getTodayISO());
    setStatus(p.status || 'Proses');
    setPhotoId(p.photoId || null);
    setModalOpen(true);
  };

  const saveProject = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    updateData((prev) => ({
      ...prev,
      projects: editingId
        ? prev.projects.map((p) =>
            p.id === editingId ? { ...p, title: title.trim(), deadline, status, photoId } : p
          )
        : [
            {
              id: generateId('prj'),
              title: title.trim(),
              deadline,
              status,
              subtasks: [],
              photoId,
            },
            ...(prev.projects || []),
          ],
    }));
    setEditingId(null);
    setModalOpen(false);
  };

  const addSubtask = (projectId) => {
    const text = (subInputs[projectId] || '').trim();
    if (!text) return;
    updateData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? { ...p, subtasks: [...(p.subtasks || []), { id: generateId('st'), title: text, done: false }] }
          : p
      ),
    }));
    setSubInputs((prev) => ({ ...prev, [projectId]: '' }));
  };

  const toggleSubtask = (projectId, subId) => {
    updateData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const nextSubs = p.subtasks.map((s) => (s.id === subId ? { ...s, done: !s.done } : s));
        const allDone = nextSubs.length > 0 && nextSubs.every((s) => s.done);
        return { ...p, subtasks: nextSubs, status: allDone ? 'Selesai' : 'Proses' };
      }),
    }));
  };

  const saveEditSubtask = () => {
    if (!editingSub || !editingSub.title.trim()) {
      setEditingSub(null);
      return;
    }
    updateData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === editingSub.projectId
          ? {
              ...p,
              subtasks: p.subtasks.map((s) =>
                s.id === editingSub.subId ? { ...s, title: editingSub.title.trim() } : s
              ),
            }
          : p
      ),
    }));
    setEditingSub(null);
  };

  const deleteSubtask = (projectId, subId) => {
    updateData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const nextSubs = p.subtasks.filter((s) => s.id !== subId);
        const allDone = nextSubs.length > 0 && nextSubs.every((s) => s.done);
        return { ...p, subtasks: nextSubs, status: nextSubs.length === 0 ? p.status : allDone ? 'Selesai' : 'Proses' };
      }),
    }));
  };

  const deleteProject = (id) => {
    confirmDelete({
      title: 'Hapus Proyek?',
      message: 'Proyek beserta semua sub-task di dalamnya akan dihapus.',
      onConfirm: () => {
        updateData((prev) => ({
          ...prev,
          projects: prev.projects.filter((p) => p.id !== id),
        }));
        showToast('Proyek dihapus', 'info');
      },
    });
  };

  const filtered = useMemo(
    () => projects.filter((p) => !search || p.title.toLowerCase().includes(search.toLowerCase())),
    [projects, search]
  );

  const chartData = useMemo(() => {
    return {
      labels: projects.map((p) => p.title.slice(0, 14)),
      datasets: [
        {
          label: 'Progres (%)',
          data: projects.map((p) => {
            const total = p.subtasks?.length || 0;
            if (total === 0) return p.status === 'Selesai' ? 100 : 0;
            const done = p.subtasks.filter((s) => s.done).length;
            return Math.round((done / total) * 100);
          }),
          backgroundColor: '#4E7A65',
          borderRadius: 8,
        },
      ],
    };
  }, [projects]);

  return (
    <div className="space-y-5">
      <InsightsAndChartRow moduleKey="projects" moduleName="Projects">
        <ChartCard title="Progres Proyek (%)" subtitle="Berdasarkan checklist sub-task" heightClass="h-40">
          <Bar data={chartData} options={BASE_CHART_OPTIONS} />
        </ChartCard>
      </InsightsAndChartRow>

      <div className="flex items-center gap-3">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Cari proyek..." />
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white font-semibold text-xs sm:text-sm py-2 px-3.5 shadow-sm transition"
        >
          <Plus className="h-4 w-4" />
          <span>Buat Proyek</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((p) => {
            const total = p.subtasks?.length || 0;
            const done = (p.subtasks || []).filter((s) => s.done).length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;

            return (
              <div key={p.id} className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] shadow-sm overflow-hidden flex flex-col">
                {p.photoId && (
                  <div className="relative w-full h-36 bg-[#FAF9F6] border-b border-[#E8E5DF] overflow-hidden">
                    <PhotoThumb photoId={p.photoId} className="w-full h-full rounded-none border-0" />
                    <div className="absolute top-2 right-2 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="p-1.5 rounded-lg bg-white/90 border border-[#E8E5DF] text-[#6E6A65] hover:text-[#4E7A65] shadow-sm"
                        title="Edit proyek"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProject(p.id)}
                        className="p-1.5 rounded-lg bg-white/90 border border-[#E8E5DF] text-[#6E6A65] hover:text-[#C84B31] shadow-sm"
                        title="Hapus proyek"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="p-4 space-y-3 flex-1 flex flex-col">
                  <div className="flex justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <FolderKanban className="h-4 w-4 text-indigo-500 shrink-0" />
                        <h4 className="text-sm font-bold text-[#2B2A29]">{p.title}</h4>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-[#FAF9F6] border border-[#E8E5DF] text-[#6E6A65]">
                          {p.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#6E6A65]">
                        Deadline: {formatDateID(p.deadline, { fullMonth: true })} • {pct}% selesai
                      </p>
                    </div>
                    {!p.photoId && (
                      <div className="flex items-start gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="p-1 text-[#6E6A65] hover:text-[#4E7A65]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProject(p.id)}
                          className="p-1 text-[#6E6A65] hover:text-[#C84B31]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="h-2 rounded-full bg-[#FAF9F6] border border-[#E8E5DF] overflow-hidden">
                    <div className="h-full bg-[#4E7A65] rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>

                  <div className="space-y-1.5">
                    {(p.subtasks || []).map((s) => {
                      const isEditingThis = editingSub?.projectId === p.id && editingSub?.subId === s.id;
                      return (
                        <div key={s.id} className="flex items-center justify-between gap-2 py-0.5">
                          {isEditingThis ? (
                            <div className="flex items-center gap-1.5 flex-1">
                              <input
                                type="text"
                                autoFocus
                                value={editingSub.title}
                                onChange={(e) => setEditingSub((prev) => ({ ...prev, title: e.target.value }))}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    saveEditSubtask();
                                  } else if (e.key === 'Escape') {
                                    setEditingSub(null);
                                  }
                                }}
                                className="flex-1 rounded-lg border border-[#4E7A65] px-2 py-1 text-xs focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={saveEditSubtask}
                                className="p-1 rounded-lg bg-[#4E7A65] text-white"
                                title="Simpan"
                              >
                                <Check className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingSub(null)}
                                className="p-1 rounded-lg border border-[#E8E5DF] text-[#6E6A65]"
                                title="Batal"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => toggleSubtask(p.id, s.id)}
                                className="flex items-center gap-2 text-left text-xs flex-1 min-w-0"
                              >
                                {s.done ? (
                                  <CheckSquare className="h-4 w-4 text-[#4E7A65] shrink-0" />
                                ) : (
                                  <Square className="h-4 w-4 text-[#6E6A65] shrink-0" />
                                )}
                                <span className={`truncate ${s.done ? 'line-through text-[#6E6A65]' : 'text-[#2B2A29]'}`}>
                                  {s.title}
                                </span>
                              </button>
                              <div className="flex items-center gap-0.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setEditingSub({ projectId: p.id, subId: s.id, title: s.title })}
                                  title="Edit sub-task"
                                  className="p-1 text-[#6E6A65] hover:text-[#4E7A65]"
                                >
                                  <Pencil className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteSubtask(p.id, s.id)}
                                  title="Hapus sub-task"
                                  className="p-1 text-[#6E6A65] hover:text-[#C84B31]"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex gap-1.5 pt-1 mt-auto">
                    <input
                      type="text"
                      value={subInputs[p.id] || ''}
                      onChange={(e) => setSubInputs((prev) => ({ ...prev, [p.id]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSubtask(p.id);
                        }
                      }}
                      placeholder="Tambah sub-task..."
                      className="flex-1 rounded-xl border border-[#E8E5DF] px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => addSubtask(p.id)}
                      className="rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white px-3 text-xs font-semibold"
                    >
                      + Sub
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Proyek' : 'Buat Proyek Pribadi'}
      >
        <form onSubmit={saveProject} className="space-y-3">
          <input
            type="text"
            required
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nama Proyek"
            className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Deadline</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E6A65] mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-3 py-2 text-sm"
              >
                <option>Proses</option>
                <option>Tertunda</option>
                <option>Selesai</option>
              </select>
            </div>
          </div>
          <PhotoUploader photoId={photoId} onChange={setPhotoId} label="Upload Foto Progres" />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5"
          >
            {editingId ? 'Simpan Perubahan' : 'Simpan Proyek'}
          </button>
        </form>
      </FormModal>
    </div>
  );
}
