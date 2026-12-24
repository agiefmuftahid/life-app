'use client';

import { useState } from 'react';
import { Tag, X, Plus } from 'lucide-react';

export function normalizeTags(item) {
  if (!item) return [];
  if (Array.isArray(item.tags)) {
    return item.tags.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof item.tag === 'string' && item.tag.trim()) {
    return item.tag
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
}

export function TagBadges({ tags, item }) {
  const list = Array.isArray(tags) ? tags : normalizeTags(item);
  if (list.length === 0) return null;
  return (
    <>
      {list.map((t) => (
        <span
          key={t}
          className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#4E7A65]/10 text-[#3F6553] shrink-0"
        >
          <Tag className="h-2.5 w-2.5" /> {t}
        </span>
      ))}
    </>
  );
}

export default function TagInput({
  value = [],
  onChange,
  placeholder = 'Ketik tag lalu tekan Enter...',
  label,
}) {
  const [draft, setDraft] = useState('');
  const tags = Array.isArray(value) ? value : [];

  const commitDraft = (raw) => {
    const cleaned = String(raw || draft)
      .replace(/^#+/, '')
      .trim();
    if (!cleaned) return;
    const exists = tags.some((t) => t.toLowerCase() === cleaned.toLowerCase());
    if (!exists) {
      onChange([...tags, cleaned]);
    }
    setDraft('');
  };

  const removeTag = (target) => {
    onChange(tags.filter((t) => t !== target));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commitDraft(draft);
    } else if (e.key === 'Backspace' && !draft && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  };

  return (
    <div className="space-y-1">
      {label && <label className="block text-xs font-medium text-[#6E6A65]">{label}</label>}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-2.5 py-1.5 focus-within:border-[#4E7A65] transition">
        {tags.map((t) => (
          <span
            key={t}
            className="inline-flex items-center gap-1 rounded-lg bg-[#4E7A65]/10 text-[#3F6553] text-xs font-medium px-2 py-0.5"
          >
            <span>#{t}</span>
            <button
              type="button"
              onClick={() => removeTag(t)}
              aria-label={`Hapus tag ${t}`}
              className="hover:text-[#C84B31] transition"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <div className="flex items-center gap-1 flex-1 min-w-[120px]">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (draft.trim()) commitDraft(draft);
            }}
            placeholder={tags.length === 0 ? placeholder : 'Tambah tag lagi...'}
            className="w-full bg-transparent py-0.5 text-sm text-[#2B2A29] placeholder:text-[#6E6A65]/60 focus:outline-none"
          />
          {draft.trim() && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                commitDraft(draft);
              }}
              className="p-1 rounded-md bg-[#4E7A65] text-white shrink-0"
              title="Tambah tag"
            >
              <Plus className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
