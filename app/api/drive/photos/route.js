import { NextResponse } from 'next/server';
import { getServerDriveConfig, uploadServerPhoto, verifyPasscode } from '@/lib/serverDrive';

export async function POST(request) {
  const { configured } = getServerDriveConfig();
  if (!configured) {
    return NextResponse.json({ error: 'Server Drive belum dikonfigurasi.' }, { status: 400 });
  }
  if (!verifyPasscode(request)) {
    return NextResponse.json({ error: 'PIN keluarga salah.' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!file || typeof file.arrayBuffer !== 'function') {
      return NextResponse.json({ error: 'File tidak ditemukan.' }, { status: 400 });
    }
    const arrayBuffer = await file.arrayBuffer();
    const uploaded = await uploadServerPhoto({
      buffer: Buffer.from(arrayBuffer),
      fileName: file.name || `photo_${Date.now()}.jpg`,
      mimeType: file.type || 'image/jpeg',
    });
    return NextResponse.json({ id: uploaded.id, name: uploaded.name });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Gagal mengunggah foto ke Drive.' },
      { status: 500 }
    );
  }
}
