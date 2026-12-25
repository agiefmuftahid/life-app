import { NextResponse } from 'next/server';
import { downloadServerPhoto, getServerDriveConfig, verifyPasscode } from '@/lib/serverDrive';

export async function GET(request, context) {
  const { configured } = getServerDriveConfig();
  if (!configured) {
    return NextResponse.json({ error: 'Server Drive belum dikonfigurasi.' }, { status: 400 });
  }
  if (!verifyPasscode(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const params = await context.params;
    const fileId = params?.id;
    if (!fileId) {
      return NextResponse.json({ error: 'ID foto kosong.' }, { status: 400 });
    }
    const { buffer, contentType } = await downloadServerPhoto(fileId);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'private, max-age=31536000, immutable',
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Gagal mengambil foto.' },
      { status: 500 }
    );
  }
}
