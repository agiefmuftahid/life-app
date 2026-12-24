'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function FormModal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 m-0 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidth} bg-[#FFFFFF] rounded-t-3xl sm:rounded-2xl border border-[#E8E5DF] shadow-2xl max-h-[88vh] flex flex-col overflow-hidden`}
      >
        {/* Mobile drag handle indicator */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <div className="h-1 w-10 rounded-full bg-[#E8E5DF]" />
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E8E5DF]">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-[#2B2A29] truncate">{title}</h3>
            {subtitle && <p className="text-xs text-[#6E6A65] truncate">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="p-1.5 rounded-lg text-[#6E6A65] hover:bg-[#FAF9F6] hover:text-[#2B2A29] transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 pb-safe">{children}</div>
      </div>
    </div>,
    document.body
  );
}
