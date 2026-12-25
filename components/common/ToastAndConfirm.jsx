'use client';

import { CheckCircle2, AlertCircle, Info, Trash2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import FormModal from './FormModal';

export default function ToastAndConfirm() {
  const { toast, confirmState, closeConfirm } = useApp();

  const handleConfirm = () => {
    const fn = confirmState?.onConfirm;
    closeConfirm();
    if (typeof fn === 'function') fn();
  };

  return (
    <>
      {/* Subtle Floating Toast */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[95] pointer-events-none px-4 w-full max-w-sm flex justify-center">
          <div
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold shadow-xl border backdrop-blur ${
              toast.type === 'error'
                ? 'bg-[#C84B31] text-white border-[#C84B31]'
                : toast.type === 'info'
                ? 'bg-[#2B2A29] text-[#FAF9F6] border-[#2B2A29]'
                : 'bg-[#4E7A65] text-white border-[#4E7A65]'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : toast.type === 'info' ? (
              <Info className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Safe Delete Confirmation Modal */}
      <FormModal
        open={Boolean(confirmState)}
        onClose={closeConfirm}
        title={confirmState?.title || 'Konfirmasi Hapus'}
        maxWidth="max-w-xs"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#6E6A65] leading-relaxed">
            {confirmState?.message || 'Yakin ingin menghapus item ini?'}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={closeConfirm}
              className="rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] hover:bg-[#FAF9F6] py-2.5 text-xs font-semibold text-[#2B2A29] transition"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C84B31] hover:bg-[#a93c26] py-2.5 text-xs font-semibold text-white transition"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Hapus</span>
            </button>
          </div>
        </div>
      </FormModal>
    </>
  );
}
