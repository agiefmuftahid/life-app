'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, Trash2, Loader2, Maximize2, ImageOff } from 'lucide-react';
import { compressImage } from '@/lib/imageCompressor';
import { useApp } from '@/context/AppContext';

export default function PhotoUploader({ photoId, onChange, label = 'Upload Foto' }) {
  const { uploadPhoto, resolvePhotoUrl, setLightboxSrc, photoUrls } = useApp();
  const inputRef = useRef(null);
  const [stage, setStage] = useState(''); // '' | 'compressing' | 'uploading'
  const [resolvedUrl, setResolvedUrl] = useState(null);
  const [error, setError] = useState('');
  const loading = Boolean(stage);

  const cachedUrl = photoId ? photoUrls[photoId] : null;
  const previewUrl = photoId ? cachedUrl || resolvedUrl : null;

  useEffect(() => {
    let active = true;
    if (!photoId || cachedUrl) return;
    resolvePhotoUrl(photoId).then((url) => {
      if (active && url) setResolvedUrl(url);
    });
    return () => {
      active = false;
    };
  }, [photoId, cachedUrl, resolvePhotoUrl]);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setStage('compressing');
    try {
      const compressed = await compressImage(file, 1080, 0.75);
      setStage('uploading');
      const newId = await uploadPhoto(compressed);
      setResolvedUrl(compressed.dataUrl);
      onChange(newId);
    } catch (err) {
      setError(err.message || 'Gagal memproses foto');
    } finally {
      setStage('');
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />

      {previewUrl ? (
        <div className="relative inline-block group">
          <img
            src={previewUrl}
            alt="Lampiran foto"
            onClick={() => setLightboxSrc(previewUrl)}
            className="h-24 w-24 object-cover rounded-xl border border-[#E8E5DF] cursor-pointer hover:opacity-95 transition"
          />
          <button
            type="button"
            onClick={() => setLightboxSrc(previewUrl)}
            title="Perbesar"
            className="absolute bottom-1.5 left-1.5 p-1 rounded-lg bg-black/55 text-white opacity-0 group-hover:opacity-100 transition"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => {
              setResolvedUrl(null);
              onChange(null);
            }}
            title="Hapus foto"
            className="absolute -top-2 -right-2 p-1 rounded-full bg-[#C84B31] text-white shadow hover:opacity-90"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={loading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#E8E5DF] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#6E6A65] hover:border-[#4E7A65] hover:text-[#4E7A65] transition disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
          <span>
            {stage === 'compressing' ? 'Mengompres...' : stage === 'uploading' ? 'Mengunggah...' : label}
          </span>
        </button>
      )}

      {error && <p className="text-xs text-[#C84B31]">{error}</p>}
    </div>
  );
}

export function PhotoThumb({ photoId, className = 'h-14 w-14' }) {
  const { resolvePhotoUrl, setLightboxSrc, photoUrls } = useApp();
  const [resolvedSrc, setResolvedSrc] = useState(null);
  const [failedId, setFailedId] = useState(null);

  const cachedSrc = photoId ? photoUrls[photoId] : null;
  const src = photoId ? cachedSrc || resolvedSrc : null;
  const isFailed = Boolean(photoId && failedId === photoId && !cachedSrc);

  useEffect(() => {
    let active = true;
    if (!photoId || cachedSrc) return;
    resolvePhotoUrl(photoId).then((url) => {
      if (!active) return;
      if (url) {
        setResolvedSrc(url);
      } else {
        setFailedId(photoId);
      }
    });
    return () => {
      active = false;
    };
  }, [photoId, cachedSrc, resolvePhotoUrl]);

  if (!photoId) return null;

  if (isFailed) {
    return (
      <div
        className={`${className} rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] flex items-center justify-center text-[#6E6A65]/50 shrink-0`}
        title="Foto tidak dapat dimuat"
      >
        <ImageOff className="h-5 w-5" />
      </div>
    );
  }

  if (!src) {
    return (
      <div
        className={`${className} rounded-xl border border-[#E8E5DF] bg-[#EFECE6] animate-pulse shrink-0`}
        aria-label="Memuat foto..."
      />
    );
  }

  return (
    <img
      src={src}
      alt="Foto"
      loading="lazy"
      decoding="async"
      onClick={() => setLightboxSrc(src)}
      onError={() => setFailedId(photoId)}
      className={`${className} object-cover rounded-xl border border-[#E8E5DF] cursor-pointer hover:opacity-90 transition shrink-0`}
    />
  );
}
