/**
 * Compress an image File/Blob in the browser using <canvas>.
 * Max width: 1080px, JPEG quality: 0.75 (per specs.md).
 * Uses URL.createObjectURL for low memory usage on mobile Safari + a 10s safety timeout.
 */
function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(',');
  const mime = header.match(/:(.*?);/)?.[1] || 'image/jpeg';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export function compressImage(file, maxWidth = 1080, quality = 0.75) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('File tidak ditemukan'));
      return;
    }

    let settled = false;
    const objectUrl = URL.createObjectURL(file);

    const cleanup = () => {
      clearTimeout(timer);
      URL.revokeObjectURL(objectUrl);
    };

    const fail = (err) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(err instanceof Error ? err : new Error(String(err)));
    };

    const succeed = (result) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(result);
    };

    const timer = setTimeout(() => {
      fail(new Error('Kompresi foto terlalu lama. Coba pilih foto lain (JPG/PNG).'));
    }, 10000);

    const img = new Image();
    img.onerror = () => fail(new Error('Format gambar tidak didukung. Gunakan JPG, PNG, atau WebP.'));
    img.onload = () => {
      try {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;
        if (!width || !height) {
          fail(new Error('Dimensi gambar tidak valid'));
          return;
        }
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          fail(new Error('Canvas tidak tersedia di browser ini'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const baseName = (file.name || 'photo').replace(/\.[^.]+$/, '');
        const fileName = `${baseName}_${Date.now()}.jpg`;

        if (typeof canvas.toBlob === 'function') {
          canvas.toBlob(
            (blob) => {
              const finalBlob = blob || dataUrlToBlob(dataUrl);
              succeed({ blob: finalBlob, dataUrl, fileName, width, height });
            },
            'image/jpeg',
            quality
          );
        } else {
          succeed({ blob: dataUrlToBlob(dataUrl), dataUrl, fileName, width, height });
        }
      } catch (err) {
        fail(err);
      }
    };
    img.src = objectUrl;
  });
}
