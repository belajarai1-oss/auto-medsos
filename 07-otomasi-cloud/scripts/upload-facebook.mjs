// Upload resmi ke Facebook Page (Reels untuk Short & Video untuk Video Panjang)
// lewat Meta Graph API v21.0 (100% gratis). Mendukung jadwal tayang jam 17:00 WIB.
import fs from 'node:fs';
import path from 'node:path';

const GRAPH_VER = 'v21.0';

export async function uploadFacebook({fileVideo, judul, deskripsi, jenis = 'short', mode = 'jadwal', unixJadwal = null}) {
  const token = process.env.META_PAGE_ACCESS_TOKEN;
  const pageId = process.env.FACEBOOK_PAGE_ID;
  if (!token || !pageId) {
    return {status: 'BELUM_DIATUR', pesan: 'Secret META_PAGE_ACCESS_TOKEN / FACEBOOK_PAGE_ID belum diisi.'};
  }

  const videoBuf = fs.readFileSync(fileVideo);

  // Mode Short -> Facebook Reels API (3 tahap)
  if (jenis === 'short') {
    const startParams = new URLSearchParams({upload_phase: 'start', access_token: token});
    const startRes = await fetch(`https://graph.facebook.com/${GRAPH_VER}/${pageId}/video_reels?${startParams}`, {
      method: 'POST',
    });
    const startData = await startRes.json().catch(() => ({}));
    if (!startRes.ok || !startData.video_id) {
      throw new Error(`FB Reels start gagal: ${startData?.error?.message || startRes.status}`);
    }

    const uploadRes = await fetch(startData.upload_url, {
      method: 'POST',
      headers: {
        Authorization: `OAuth ${token}`,
        offset: '0',
        file_size: String(videoBuf.length),
        'Content-Type': 'application/octet-stream',
      },
      body: videoBuf,
    });
    const uploadData = await uploadRes.json().catch(() => ({}));
    if (!uploadRes.ok || uploadData.success === false) {
      throw new Error(`FB Reels transfer gagal: ${JSON.stringify(uploadData).slice(0, 250)}`);
    }

    const finishParams = new URLSearchParams({
      upload_phase: 'finish',
      video_id: startData.video_id,
      description: deskripsi.slice(0, 2200),
      video_state: mode === 'jadwal' && unixJadwal ? 'SCHEDULED' : 'PUBLISHED',
      access_token: token,
    });
    if (mode === 'jadwal' && unixJadwal) {
      finishParams.set('scheduled_publish_time', String(unixJadwal));
    }

    const finishRes = await fetch(`https://graph.facebook.com/${GRAPH_VER}/${pageId}/video_reels?${finishParams}`, {
      method: 'POST',
    });
    const finishData = await finishRes.json().catch(() => ({}));
    if (!finishRes.ok || finishData.success === false) {
      throw new Error(`FB Reels finish gagal: ${finishData?.error?.message || finishRes.status}`);
    }

    return {
      status: 'BERHASIL',
      id: startData.video_id,
      url: `https://www.facebook.com/reel/${startData.video_id}`,
      pesan: mode === 'jadwal' ? 'FB Reels dijadwalkan' : 'FB Reels tayang publik',
    };
  }

  // Mode Video Panjang -> Facebook Page Video API
  const form = new FormData();
  form.append('access_token', token);
  form.append('title', judul.slice(0, 250));
  form.append('description', deskripsi.slice(0, 5000));
  if (mode === 'jadwal' && unixJadwal) {
    form.append('published', 'false');
    form.append('scheduled_publish_time', String(unixJadwal));
  } else {
    form.append('published', 'true');
  }
  form.append('source', new Blob([videoBuf], {type: 'video/mp4'}), path.basename(fileVideo));

  const res = await fetch(`https://graph-video.facebook.com/${GRAPH_VER}/${pageId}/videos`, {
    method: 'POST',
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.id) {
    throw new Error(`FB Video upload gagal: ${data?.error?.message || res.status}`);
  }

  return {
    status: 'BERHASIL',
    id: data.id,
    url: `https://www.facebook.com/${pageId}/videos/${data.id}`,
    pesan: mode === 'jadwal' ? 'FB Video dijadwalkan' : 'FB Video tayang publik',
  };
}
