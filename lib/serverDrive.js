/**
 * Server-side Google Drive API v3 client using a fixed 1-account OAuth Refresh Token.
 * Runs exclusively on the Next.js server (Vercel serverless / Node.js) so credentials
 * are never exposed to the browser.
 */

const DRIVE_API = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3';
const FOLDER_NAME = 'life-app';
const PHOTOS_FOLDER_NAME = 'photos';
const DATA_FILE_NAME = 'data.json';

let cachedToken = { accessToken: null, expiresAt: 0, forRefreshToken: '' };
let cachedIds = { rootFolderId: null, photosFolderId: null, dataFileId: null, forRefreshToken: '' };

function resetCachedIds() {
  cachedIds = { rootFolderId: null, photosFolderId: null, dataFileId: null, forRefreshToken: '' };
}

export function getServerDriveConfig() {
  const clientId = (process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '').trim();
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || '').trim();
  const refreshToken = (process.env.GOOGLE_REFRESH_TOKEN || '').trim();
  const passcode = (process.env.APP_PASSCODE || process.env.PUBLIC_APP_PASSCODE || '').trim();
  const configured = Boolean(
    clientId &&
      clientSecret &&
      refreshToken &&
      !clientId.includes('your_google') &&
      !refreshToken.includes('your_refresh')
  );
  return { clientId, clientSecret, refreshToken, passcode, configured };
}

export function verifyPasscode(request) {
  const { passcode } = getServerDriveConfig();
  if (!passcode) return true;
  const headerCode = request.headers.get('x-app-passcode') || '';
  const url = new URL(request.url);
  const queryCode = url.searchParams.get('passcode') || '';
  return headerCode === passcode || queryCode === passcode;
}

export async function getServerAccessToken() {
  const { clientId, clientSecret, refreshToken, configured } = getServerDriveConfig();
  if (!configured) {
    throw new Error('Server Google Drive belum dikonfigurasi.');
  }

  if (
    cachedToken.accessToken &&
    cachedToken.forRefreshToken === refreshToken &&
    Date.now() < cachedToken.expiresAt
  ) {
    return cachedToken.accessToken;
  }

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });

  const json = await res.json();
  if (!res.ok || !json.access_token) {
    throw new Error(json.error_description || json.error || 'Gagal memperbarui token Google Drive.');
  }

  const expiresIn = Number(json.expires_in || 3600);
  cachedToken = {
    accessToken: json.access_token,
    expiresAt: Date.now() + expiresIn * 1000 - 120000,
    forRefreshToken: refreshToken,
  };
  return cachedToken.accessToken;
}

async function driveFetch(url, token, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  if (res.status === 401) {
    cachedToken = { accessToken: null, expiresAt: 0, forRefreshToken: '' };
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Drive API (${res.status}): ${text}`);
  }
  return res;
}

async function findFolder(name, parentId, token) {
  const parentFilter = parentId ? `'${parentId}' in parents and ` : `'root' in parents and `;
  const q = `${parentFilter}name = '${name}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  const res = await driveFetch(
    `${DRIVE_API}/files?q=${encodeURIComponent(q)}&fields=files(id,name)&spaces=drive`,
    token
  );
  const data = await res.json();
  return data.files?.[0] || null;
}

async function createFolder(name, parentId, token) {
  const metadata = {
    name,
    mimeType: 'application/vnd.google-apps.folder',
    ...(parentId ? { parents: [parentId] } : {}),
  };
  const res = await driveFetch(`${DRIVE_API}/files?fields=id,name`, token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(metadata),
  });
  return res.json();
}

export async function ensureServerFolders(token) {
  const { refreshToken } = getServerDriveConfig();
  if (
    cachedIds.rootFolderId &&
    cachedIds.photosFolderId &&
    cachedIds.forRefreshToken === refreshToken
  ) {
    return {
      rootFolderId: cachedIds.rootFolderId,
      photosFolderId: cachedIds.photosFolderId,
    };
  }

  let root = await findFolder(FOLDER_NAME, null, token);
  if (!root) root = await createFolder(FOLDER_NAME, null, token);
  let photos = await findFolder(PHOTOS_FOLDER_NAME, root.id, token);
  if (!photos) photos = await createFolder(PHOTOS_FOLDER_NAME, root.id, token);

  cachedIds = {
    ...cachedIds,
    rootFolderId: root.id,
    photosFolderId: photos.id,
    forRefreshToken: refreshToken,
  };
  return { rootFolderId: root.id, photosFolderId: photos.id };
}

export async function findServerDataFile(rootFolderId, token) {
  const q = `'${rootFolderId}' in parents and name = '${DATA_FILE_NAME}' and trashed = false`;
  const res = await driveFetch(
    `${DRIVE_API}/files?q=${encodeURIComponent(q)}&fields=files(id,name,modifiedTime)`,
    token
  );
  const data = await res.json();
  const file = data.files?.[0] || null;
  if (file?.id) {
    cachedIds.dataFileId = file.id;
  }
  return file;
}

export async function readServerDataFile() {
  const token = await getServerAccessToken();
  const { refreshToken } = getServerDriveConfig();

  // Fast path: if we already know dataFileId, fetch media directly in 1 request
  if (cachedIds.dataFileId && cachedIds.forRefreshToken === refreshToken) {
    try {
      const res = await driveFetch(`${DRIVE_API}/files/${cachedIds.dataFileId}?alt=media`, token);
      const json = await res.json();
      return { exists: true, data: json, modifiedTime: json?.updatedAt || null };
    } catch {
      resetCachedIds();
    }
  }

  const { rootFolderId } = await ensureServerFolders(token);
  const existing = await findServerDataFile(rootFolderId, token);
  if (!existing) {
    return { exists: false, data: null, modifiedTime: null };
  }
  const res = await driveFetch(`${DRIVE_API}/files/${existing.id}?alt=media`, token);
  const json = await res.json();
  return { exists: true, data: json, modifiedTime: existing.modifiedTime };
}

export async function writeServerDataFile(payload) {
  const token = await getServerAccessToken();
  const { refreshToken } = getServerDriveConfig();
  const jsonContent = JSON.stringify(payload);

  // Fast path: if dataFileId is cached, PATCH directly in 1 request
  if (cachedIds.dataFileId && cachedIds.forRefreshToken === refreshToken) {
    try {
      const res = await driveFetch(
        `${DRIVE_UPLOAD_API}/files/${cachedIds.dataFileId}?uploadType=media&fields=id,modifiedTime`,
        token,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: jsonContent,
        }
      );
      return res.json();
    } catch {
      resetCachedIds();
    }
  }

  const { rootFolderId } = await ensureServerFolders(token);
  const existing = await findServerDataFile(rootFolderId, token);

  if (existing) {
    const res = await driveFetch(
      `${DRIVE_UPLOAD_API}/files/${existing.id}?uploadType=media&fields=id,modifiedTime`,
      token,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: jsonContent,
      }
    );
    return res.json();
  }

  const boundary = 'life_app_srv_' + Date.now();
  const metadata = {
    name: DATA_FILE_NAME,
    parents: [rootFolderId],
    mimeType: 'application/json',
  };
  const body =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: application/json\r\n\r\n` +
    `${jsonContent}\r\n` +
    `--${boundary}--`;

  const res = await driveFetch(
    `${DRIVE_UPLOAD_API}/files?uploadType=multipart&fields=id,modifiedTime`,
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
      body,
    }
  );
  const created = await res.json();
  if (created?.id) {
    cachedIds.dataFileId = created.id;
  }
  return created;
}

export async function uploadServerPhoto({ buffer, fileName, mimeType = 'image/jpeg' }) {
  const token = await getServerAccessToken();
  const { photosFolderId } = await ensureServerFolders(token);

  const metadata = {
    name: fileName || `photo_${Date.now()}.jpg`,
    parents: [photosFolderId],
    mimeType,
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', new Blob([buffer], { type: mimeType }), metadata.name);

  const res = await driveFetch(
    `${DRIVE_UPLOAD_API}/files?uploadType=multipart&fields=id,name`,
    token,
    {
      method: 'POST',
      body: form,
    }
  );
  return res.json();
}

export async function downloadServerPhoto(fileId) {
  const token = await getServerAccessToken();
  const res = await driveFetch(`${DRIVE_API}/files/${encodeURIComponent(fileId)}?alt=media`, token);
  const arrayBuffer = await res.arrayBuffer();
  const contentType = res.headers.get('content-type') || 'image/jpeg';
  return { buffer: Buffer.from(arrayBuffer), contentType };
}
