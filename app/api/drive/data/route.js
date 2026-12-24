import { NextResponse } from 'next/server';
import {
  getServerDriveConfig,
  readServerDataFile,
  verifyPasscode,
  writeServerDataFile,
} from '@/lib/serverDrive';

export async function GET(request) {
  const { configured, passcode } = getServerDriveConfig();
  if (!configured) {
    return NextResponse.json({ configured: false, passcodeRequired: Boolean(passcode) });
  }

  if (!verifyPasscode(request)) {
    return NextResponse.json(
      { configured: true, locked: true, error: 'PIN keluarga diperlukan.' },
      { status: 401 }
    );
  }

  try {
    const result = await readServerDataFile();
    return NextResponse.json({
      configured: true,
      locked: false,
      exists: result.exists,
      data: result.data,
      modifiedTime: result.modifiedTime,
    });
  } catch (err) {
    return NextResponse.json(
      { configured: true, error: err.message || 'Gagal membaca data Google Drive.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const { configured } = getServerDriveConfig();
  if (!configured) {
    return NextResponse.json({ configured: false, error: 'Server Drive belum dikonfigurasi.' }, { status: 400 });
  }

  if (!verifyPasscode(request)) {
    return NextResponse.json({ locked: true, error: 'PIN keluarga salah.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Payload tidak valid.' }, { status: 400 });
    }
    const saved = await writeServerDataFile(body);
    return NextResponse.json({ ok: true, id: saved.id, modifiedTime: saved.modifiedTime });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Gagal menyimpan data ke Google Drive.' },
      { status: 500 }
    );
  }
}
