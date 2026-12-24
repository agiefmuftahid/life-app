'use client';

import { X } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function PhotoLightbox() {
  const { lightboxSrc, setLightboxSrc } = useApp();
  if (!lightboxSrc) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => setLightboxSrc(null)}
    >
      <button
        type="button"
        onClick={() => setLightboxSrc(null)}
        aria-label="Tutup foto"
        className="absolute top-4 right-4 p-2.5 rounded-full bg-white/15 text-white hover:bg-white/25 transition"
      >
        <X className="h-5 w-5" />
      </button>
      <img
        src={lightboxSrc}
        alt="Tampilan penuh"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[88vh] max-w-[94vw] rounded-2xl object-contain shadow-2xl"
      />
    </div>
  );
}
