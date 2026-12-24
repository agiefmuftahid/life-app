import { NextResponse } from 'next/server';
import { getServerDriveConfig } from '@/lib/serverDrive';

/**
 * Helper 1-kali untuk mendapatkan GOOGLE_REFRESH_TOKEN di lokal (localhost).
 * Buka: http://localhost:3000/api/drive/oauth
 */
export async function GET(request) {
  const url = new URL(request.url);
  const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  if (!isLocal && process.env.ALLOW_OAUTH_SETUP !== 'true') {
    return NextResponse.json(
      { error: 'Endpoint setup ini hanya aktif di localhost.' },
      { status: 403 }
    );
  }

  const { clientId, clientSecret } = getServerDriveConfig();
  if (!clientId || !clientSecret) {
    return new NextResponse(
      `<!doctype html><html><body style="font-family:sans-serif;padding:24px;max-width:600px;margin:auto;background:#FAF9F6;color:#2B2A29;">
        <h2>Belum Lengkap</h2>
        <p>Tambahkan <code>GOOGLE_CLIENT_ID</code> dan <code>GOOGLE_CLIENT_SECRET</code> di <code>.env.local</code>, lalu restart <code>npm run dev</code> dan buka halaman ini lagi.</p>
      </body></html>`,
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  const redirectUri = `${url.origin}/api/drive/oauth`;
  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');

  if (error) {
    return NextResponse.json({ error }, { status: 400 });
  }

  if (!code) {
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', clientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'https://www.googleapis.com/auth/drive.file');
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'consent');
    return NextResponse.redirect(authUrl.toString());
  }

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });
  const tokenJson = await tokenRes.json();

  if (!tokenRes.ok || !tokenJson.refresh_token) {
    return NextResponse.json(
      { error: 'Gagal mendapatkan refresh_token', details: tokenJson },
      { status: 400 }
    );
  }

  const safeToken = String(tokenJson.refresh_token).replace(/[<>&"']/g, '');
  return new NextResponse(
    `<!doctype html><html><body style="font-family:sans-serif;padding:28px;max-width:640px;margin:auto;background:#FAF9F6;color:#2B2A29;">
      <h2 style="color:#4E7A65;">Berhasil! Refresh Token Siap Dipakai</h2>
      <p>Salin baris di bawah ini ke file <code>.env.local</code> (dan ke Vercel Environment Variables nanti), lalu restart <code>npm run dev</code>:</p>
      <pre style="background:#FFFFFF;border:1px solid #E8E5DF;padding:14px;border-radius:12px;overflow-x:auto;font-size:13px;">GOOGLE_REFRESH_TOKEN=${safeToken}</pre>
      <p style="font-size:13px;color:#6E6A65;">Jangan bagikan token ini ke siapa pun dan jangan commit <code>.env.local</code> ke GitHub.</p>
      <a href="/" style="display:inline-block;margin-top:12px;background:#4E7A65;color:#fff;padding:10px 16px;border-radius:10px;text-decoration:none;font-weight:600;">Kembali ke life-app</a>
    </body></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}
