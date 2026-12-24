/**
 * Google Drive API v3 & Google Identity Services (GIS) client-side sync.
 * Scope: https://www.googleapis.com/auth/drive.file
 * Structure: life-app/data.json + life-app/photos/*.jpg
 */

const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
const FOLDER_NAME = 'life-app';
const PHOTOS_FOLDER_NAME = 'photos';
const DATA_FILE_NAME = 'data.json';

const DRIVE_API = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3';

let tokenClient = null;

export function getGoogleClientId() {
  return process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
}

export function isGoogleConfigured() {
  const id = getGoogleClientId();
  return Boolean(id && !id.includes('your_google_oauth_client_id'));
}

export function requestAccessToken({ prompt = 'consent' } = {}) {
  return new Promise((resolve, reject) => {
    const clientId = getGoogleClientId();
    if (!clientId || clientId.includes('your_google_oauth_client_id')) {
      reject(new Error('NEXT_PUBLIC_GOOGLE_CLIENT_ID belum dikonfigurasi.'));
      return;
    }
    if (typeof window === 'undefined' || !window.google?.accounts?.oauth2) {
      reject(new Error('Google Identity Services belum siap. Pastikan koneksi internet aktif.'));
      return;
    }

    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: DRIVE_SCOPE,
      callback: (response) => {
        if (response.error) {
          reject(new Error(response.error_description || response.error));
          return;
        }
        const expiresIn = Number(response.expires_in || 3600);
        resolve({
          accessToken: response.access_token,
          expiresAt: Date.now() + expiresIn * 1000 - 60000,
        });
      },
      error_callback: (err) => {
        const msg =
          err?.type === 'popup_closed'
            ? 'Popup login Google ditutup sebelum selesai.'
            : err?.type === 'popup_failed_to_open'
            ? 'Popup login diblokir browser. Izinkan pop-up untuk situs ini.'
            : err?.message || 'Gagal membuka login Google. Pastikan URL ini terdaftar di Authorized JavaScript origins.';
        reject(new Error(msg));
      },
    });

    tokenClient.requestAccessToken({ prompt });
  });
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
    const err = new Error('TOKEN_EXPIRED');
    err.code = 401;
    throw err;
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Drive API error (${res.status}): ${text}`);
  }
  return res;
}

async function findFolder(name, parentId, token) {
  const parentFilter = parentId ? `'${parentId}' in parents and ` : `'root' in parents and `;
  const q = `${parentFilter}name = '${name}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  const url = `${DRIVE_API}/files?q=${encodeURIComponent(q)}&fields=files(id,name)&spaces=drive`;
  const res = await driveFetch(url, token);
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

export async function ensureAppFolders(token) {
  let rootFolder = await findFolder(FOLDER_NAME, null, token);
  if (!rootFolder) {
    rootFolder = await createFolder(FOLDER_NAME, null, token);
  }
  let photosFolder = await findFolder(PHOTOS_FOLDER_NAME, rootFolder.id, token);
  if (!photosFolder) {
    photosFolder = await createFolder(PHOTOS_FOLDER_NAME, rootFolder.id, token);
  }
  return { rootFolderId: rootFolder.id, photosFolderId: photosFolder.id };
}

export async function findDataFile(rootFolderId, token) {
  const q = `'${rootFolderId}' in parents and name = '${DATA_FILE_NAME}' and trashed = false`;
  const url = `${DRIVE_API}/files?q=${encodeURIComponent(q)}&fields=files(id,name,modifiedTime)`;
  const res = await driveFetch(url, token);
  const data = await res.json();
  return data.files?.[0] || null;
}

export async function readDataFile(fileId, token) {
  const res = await driveFetch(`${DRIVE_API}/files/${fileId}?alt=media`, token);
  return res.json();
}

export async function writeDataFile({ fileId, rootFolderId, data, token }) {
  const jsonContent = JSON.stringify(data, null, 2);

  if (fileId) {
    const res = await driveFetch(
      `${DRIVE_UPLOAD_API}/files/${fileId}?uploadType=media&fields=id,modifiedTime`,
      token,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: jsonContent,
      }
    );
    return res.json();
  }

  const boundary = 'life_app_boundary_' + Date.now();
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
  return res.json();
}

export async function uploadPhotoToDrive({ blob, fileName, photosFolderId, token }) {
  const metadata = {
    name: fileName,
    parents: [photosFolderId],
    mimeType: 'image/jpeg',
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', blob, fileName);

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

export async function fetchPhotoObjectUrl(fileId, token) {
  const res = await driveFetch(`${DRIVE_API}/files/${fileId}?alt=media`, token);
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}
