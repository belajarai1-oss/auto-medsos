// Upload resmi ke YouTube (Shorts & Video Panjang) lewat YouTube Data API v3 (100% gratis).
// Mendukung penjadwalan tayang otomatis (publishAt jam 17:00 WIB).
import fs from 'node:fs';

async function tukarAccessToken() {
  const clientId = process.env.YOUTUBE_CLIENT_ID;
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
  const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }

  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
  });

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error(`YouTube OAuth gagal: ${data.error_description || data.error || res.status}`);
  }
  return data.access_token;
}

export async function uploadYouTube({fileVideo, fileCover = null, judul, deskripsi, mode = 'jadwal', jadwalISO = null}) {
  const accessToken = await tukarAccessToken();
  if (!accessToken) {
    return {status: 'BELUM_DIATUR', pesan: 'Secret YOUTUBE_CLIENT_ID / SECRET / REFRESH_TOKEN belum diisi.'};
  }

  const stat = fs.statSync(fileVideo);
  const metadata = {
    snippet: {
      title: judul.slice(0, 100),
      description: deskripsi.slice(0, 5000),
      categoryId: '27', // Education
      defaultLanguage: 'id',
      defaultAudioLanguage: 'id',
    },
    status: {
      selfDeclaredMadeForKids: false,
      privacyStatus: mode === 'jadwal' && jadwalISO ? 'private' : 'public',
      ...(mode === 'jadwal' && jadwalISO ? {publishAt: jadwalISO} : {}),
    },
  };

  // Langkah 1: Mulai sesi Resumable Upload
  const initRes = await fetch(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Length': String(stat.size),
        'X-Upload-Content-Type': 'video/mp4',
      },
      body: JSON.stringify(metadata),
    },
  );

  if (!initRes.ok) {
    const errText = await initRes.text().catch(() => '');
    throw new Error(`YouTube init upload gagal (${initRes.status}): ${errText.slice(0, 300)}`);
  }

  const uploadUrl = initRes.headers.get('location');
  if (!uploadUrl) throw new Error('YouTube tidak mengembalikan header location.');

  // Langkah 2: Kirim file MP4
  const videoBuffer = fs.readFileSync(fileVideo);
  const putRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Length': String(videoBuffer.length),
    },
    body: videoBuffer,
  });

  const hasil = await putRes.json().catch(() => ({}));
  if (!putRes.ok || !hasil.id) {
    throw new Error(`YouTube upload MP4 gagal (${putRes.status}): ${JSON.stringify(hasil).slice(0, 300)}`);
  }

  // Langkah 3 (Opsional): Pasang Custom Thumbnail otomatis (JPEG/PNG)
  let catatanThumb = '';
  if (fileCover && fs.existsSync(fileCover)) {
    try {
      const thumbBuf = fs.readFileSync(fileCover);
      const mime = fileCover.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
      const thumbRes = await fetch(
        `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(hasil.id)}&uploadType=media`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': mime,
            'Content-Length': String(thumbBuf.length),
          },
          body: thumbBuf,
        },
      );
      if (thumbRes.ok) {
        catatanThumb = ' + Thumbnail terpasang';
      } else {
        catatanThumb = ' (Thumbnail dilewati: pastikan verifikasi nomor HP aktif di YouTube Studio)';
      }
    } catch {
      catatanThumb = ' (Thumbnail dilewati)';
    }
  }

  return {
    status: 'BERHASIL',
    id: hasil.id,
    url: `https://youtu.be/${hasil.id}`,
    pesan: `${mode === 'jadwal' && jadwalISO ? `Dijadwalkan tayang ${jadwalISO}` : 'Langsung tayang publik'}${catatanThumb}`,
  };
}
