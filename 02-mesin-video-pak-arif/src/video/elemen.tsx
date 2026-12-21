// Elemen depan (HTML/SVG) yang dipakai ulang di video Meja Guru:
// label hari, judul hook, kunci + surat tugas, baris slot ISI KELAS,
// baris MURID DIKENAL, kartu seri, HP pengikut, ajakan, kartu penutup, transisi.
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {WARNA} from '../warna';
import {FREDOKA, NUNITO} from '../huruf';

const jepit = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const naik = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], {...jepit, easing: Easing.out(Easing.back(1.5))});
export const halus = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], {...jepit, easing: Easing.inOut(Easing.cubic)});

// ---------- Label kiri atas ----------
export const LabelHari: React.FC<{teks: string}> = ({teks}) => (
  <div
    style={{
      position: 'absolute',
      top: 70,
      left: 0,
      backgroundColor: WARNA.hijauPapan,
      color: WARNA.kremKertas,
      fontFamily: FREDOKA,
      fontWeight: 600,
      fontSize: 32,
      letterSpacing: 2,
      padding: '12px 34px 12px 60px',
      borderRadius: '0 40px 40px 0',
    }}
  >
    MEJA GURU · <span style={{color: WARNA.kuningPensil}}>{teks}</span>
  </div>
);

// ---------- Judul hook (pita hijau) ----------
export const JudulHook: React.FC<{t: number; dari: number; sampai: number; baris1: string; baris2: string; stabilo: string}> = ({
  t,
  dari,
  sampai,
  baris1,
  baris2,
  stabilo,
}) => {
  const m = naik(t, dari, dari + 0.45) * (1 - halus(t, sampai - 0.25, sampai));
  if (m <= 0) return null;
  return (
    <div style={{position: 'absolute', top: 180, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          backgroundColor: WARNA.hijauPapan,
          color: WARNA.kremKertas,
          fontFamily: FREDOKA,
          fontWeight: 600,
          fontSize: 82,
          lineHeight: 1.12,
          textAlign: 'center',
          padding: '24px 46px 30px',
          borderRadius: 18,
          transform: `scale(${m}) rotate(-1.5deg)`,
          boxShadow: '0 10px 24px rgba(20, 40, 30, 0.2)',
        }}
      >
        {baris1}
        <br />
        <span style={{backgroundColor: WARNA.kuningPensil, color: WARNA.hijauPapan, padding: '0 14px', borderRadius: 10}}>{stabilo}</span>
        {baris2}
      </div>
    </div>
  );
};

// ---------- Kunci + surat tugas + stempel DITERIMA ----------
const Kunci: React.FC = () => (
  <svg width="300" height="420" viewBox="0 0 300 420">
    {/* tali + label */}
    <path d="M150 20 Q 90 60 120 120" stroke={WARNA.coklatMeja} strokeWidth="6" fill="none" />
    <rect x="40" y="0" width="150" height="80" rx="12" fill={WARNA.kremKertas} stroke={WARNA.kuningPensil} strokeWidth="6" transform="rotate(-12 115 40)" />
    <text x="115" y="54" textAnchor="middle" fontFamily={FREDOKA} fontWeight="600" fontSize="34" fill={WARNA.hijauPapan} transform="rotate(-12 115 40)">
      KELAS 3
    </text>
    {/* cincin + kepala kunci */}
    <circle cx="150" cy="170" r="58" fill={WARNA.kuningPensil} stroke="#C98E1E" strokeWidth="8" />
    <circle cx="150" cy="170" r="22" fill={WARNA.kremKertas} />
    {/* batang + gigi kunci */}
    <rect x="138" y="222" width="24" height="170" rx="6" fill={WARNA.kuningPensil} stroke="#C98E1E" strokeWidth="6" />
    <rect x="160" y="330" width="36" height="20" fill={WARNA.kuningPensil} stroke="#C98E1E" strokeWidth="5" />
    <rect x="160" y="364" width="26" height="20" fill={WARNA.kuningPensil} stroke="#C98E1E" strokeWidth="5" />
  </svg>
);

export const KunciSuratTugas: React.FC<{t: number; sampai: number}> = ({t, sampai}) => {
  const kunci = naik(t, 0.15, 0.7);
  const surat = naik(t, 0.9, 1.4);
  const stempel = interpolate(t, [2.1, 2.3, 2.42], [2.2, 0.92, 1], jepit);
  const keluar = halus(t, sampai - 0.3, sampai);
  if (keluar >= 1) return null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - keluar}}>
      {/* surat tugas */}
      <div
        style={{
          position: 'absolute',
          left: 40,
          top: 700,
          width: 500,
          height: 500,
          backgroundColor: WARNA.kremKertas,
          borderRadius: 10,
          boxShadow: '0 14px 30px rgba(60, 40, 20, 0.25)',
          transform: `translateY(${(1 - surat) * 900}px) rotate(-4deg)`,
          padding: '48px 54px',
          boxSizing: 'border-box',
          backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0px, transparent 58px, #E6D9BE 58px, #E6D9BE 61px)',
          backgroundPositionY: 130,
        }}
      >
        <div style={{fontFamily: FREDOKA, fontWeight: 600, fontSize: 50, color: WARNA.hijauPapan}}>SURAT TUGAS</div>
        <div style={{fontFamily: NUNITO, fontWeight: 700, fontSize: 34, color: WARNA.coklatMeja, marginTop: 22, lineHeight: 1.6}}>
          Nama: Pak Arif
          <br />
          Tugas: <b style={{color: WARNA.hijauPapan}}>Wali Kelas 3</b>
          <br />
          Mulai: hari ini
          <br />
          Syarat: sabar
        </div>
        {/* stempel */}
        {t >= 2.1 && (
          <div
            style={{
              position: 'absolute',
              right: 24,
              bottom: 40,
              border: `8px solid ${WARNA.merahKoreksi}`,
              color: WARNA.merahKoreksi,
              fontFamily: FREDOKA,
              fontWeight: 600,
              fontSize: 62,
              padding: '6px 26px',
              borderRadius: 14,
              transform: `rotate(-14deg) scale(${stempel})`,
              opacity: 0.88,
            }}
          >
            DITERIMA
          </div>
        )}
      </div>
      {/* kunci */}
      <div style={{position: 'absolute', left: 380, top: 560, transform: `translateX(${(1 - kunci) * 500}px) rotate(${14 + Math.sin(t * 3) * 3}deg)`}}>
        <div style={{transform: 'scale(0.8)'}}>
          <Kunci />
        </div>
      </div>
    </div>
  );
};

// ---------- Ikon isi kelas (SVG sederhana, tanpa emoji) ----------
export type JenisIkon = 'papan' | 'meja' | 'bangku' | 'jam' | 'rak' | 'tanaman' | 'poster' | 'buku';
export const Ikon: React.FC<{jenis: JenisIkon; ukuran?: number}> = ({jenis, ukuran = 70}) => {
  const c = WARNA;
  return (
    <svg width={ukuran} height={ukuran} viewBox="0 0 64 64">
      {jenis === 'papan' && (
        <>
          <rect x="6" y="12" width="52" height="34" rx="3" fill={c.coklatMeja} />
          <rect x="10" y="16" width="44" height="26" fill={c.hijauPapan} />
          <rect x="18" y="46" width="4" height="12" fill={c.coklatMeja} />
          <rect x="42" y="46" width="4" height="12" fill={c.coklatMeja} />
        </>
      )}
      {jenis === 'meja' && (
        <>
          <rect x="6" y="22" width="52" height="8" rx="2" fill={c.coklatMeja} />
          <rect x="10" y="30" width="5" height="24" fill="#6E4630" />
          <rect x="49" y="30" width="5" height="24" fill="#6E4630" />
          <rect x="16" y="30" width="32" height="10" fill="#B07C52" />
        </>
      )}
      {jenis === 'bangku' && (
        <>
          <rect x="18" y="10" width="28" height="22" rx="3" fill="#B07C52" />
          <rect x="14" y="32" width="36" height="7" rx="2" fill={c.coklatMeja} />
          <rect x="17" y="39" width="4" height="18" fill="#5E625F" />
          <rect x="43" y="39" width="4" height="18" fill="#5E625F" />
        </>
      )}
      {jenis === 'jam' && (
        <>
          <circle cx="32" cy="32" r="24" fill={c.kremKertas} stroke={c.hijauPapan} strokeWidth="5" />
          <rect x="30" y="16" width="4" height="17" fill={c.hitam} />
          <rect x="30" y="30" width="14" height="4" fill={c.hitam} />
        </>
      )}
      {jenis === 'rak' && (
        <>
          <rect x="10" y="6" width="44" height="52" rx="2" fill={c.coklatMeja} />
          <rect x="14" y="10" width="36" height="12" fill="#F3E8D0" />
          <rect x="14" y="26" width="36" height="12" fill="#F3E8D0" />
          <rect x="14" y="42" width="36" height="12" fill="#F3E8D0" />
          <rect x="16" y="11" width="5" height="11" fill={c.merahKoreksi} />
          <rect x="22" y="13" width="5" height="9" fill={c.kuningPensil} />
          <rect x="16" y="27" width="5" height="11" fill={c.teal} />
        </>
      )}
      {jenis === 'tanaman' && (
        <>
          <path d="M32 36 C 18 30 14 18 20 10 C 30 14 32 24 32 36" fill="#5E9E6E" />
          <path d="M32 36 C 46 30 50 18 44 10 C 34 14 32 24 32 36" fill="#7DB88A" />
          <path d="M20 36 H44 L40 58 H24 Z" fill={c.coklatMeja} />
        </>
      )}
      {jenis === 'poster' && (
        <>
          <rect x="12" y="6" width="40" height="52" rx="2" fill={c.kremKertas} stroke={c.hijauPapan} strokeWidth="3" />
          <rect x="18" y="14" width="28" height="6" fill={c.kuningPensil} />
          <rect x="18" y="26" width="28" height="3" fill={c.teal} />
          <rect x="18" y="33" width="22" height="3" fill={c.teal} />
          <rect x="18" y="40" width="26" height="3" fill={c.teal} />
        </>
      )}
      {jenis === 'buku' && (
        <>
          <rect x="10" y="16" width="44" height="12" rx="2" fill={c.merahKoreksi} />
          <rect x="14" y="28" width="40" height="12" rx="2" fill={c.teal} />
          <rect x="10" y="40" width="44" height="12" rx="2" fill={c.kuningPensil} />
        </>
      )}
    </svg>
  );
};

// ---------- Baris slot ISI KELAS ----------
const ISI_AWAL: JenisIkon[] = ['papan', 'meja', 'bangku', 'jam', 'rak', 'tanaman', 'poster', 'buku'];
const TERSISA = 3;

/**
 * mode "dibawa": 8 slot penuh lalu 5 isinya terbang (isi kelas ikut dibawa).
 * mode "isi": 3/8, slot kosong pertama berkedip kuning (ajakan komen).
 */
export const BarisIsiKelas: React.FC<{t: number; dari: number; sampai: number; mode: 'dibawa' | 'isi'}> = ({t, dari, sampai, mode}) => {
  const m = naik(t, dari, dari + 0.4) * (1 - halus(t, sampai - 0.3, sampai));
  if (m <= 0) return null;
  const terbangMulai = dari + 0.7;
  let jumlah = mode === 'isi' ? TERSISA : 8;
  const slot = ISI_AWAL.map((jenis, i) => {
    if (i < TERSISA) return {jenis, terbang: 0, kosong: false};
    if (mode === 'isi') return {jenis, terbang: 1, kosong: true};
    const p = halus(t, terbangMulai + (i - TERSISA) * 0.14, terbangMulai + (i - TERSISA) * 0.14 + 0.5);
    if (p >= 0.5) jumlah -= 1;
    return {jenis, terbang: p, kosong: p >= 1};
  });
  const kedip = (Math.sin(t * 8) + 1) / 2;
  return (
    <div style={{position: 'absolute', top: 180, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${m})`}}>
      <div style={{backgroundColor: WARNA.kremKertas, borderRadius: 24, padding: '20px 26px 24px', boxShadow: '0 10px 24px rgba(60, 40, 20, 0.2)'}}>
        <div style={{fontFamily: FREDOKA, fontWeight: 600, fontSize: 40, color: WARNA.hijauPapan, marginBottom: 14, textAlign: 'center'}}>
          ISI KELAS <span style={{color: WARNA.coklatMeja}}>{jumlah}/8</span>
        </div>
        <div style={{display: 'flex', gap: 12}}>
          {slot.map((s, i) => {
            const sorot = mode === 'isi' && i === TERSISA;
            return (
              <div
                key={i}
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 16,
                  border: s.kosong || s.terbang > 0 ? `4px dashed ${sorot ? WARNA.kuningPensil : '#CDBFA3'}` : `4px solid ${WARNA.teal}`,
                  backgroundColor: sorot ? `rgba(242, 179, 61, ${0.25 + 0.45 * kedip})` : '#F3E8D0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  transform: sorot ? `scale(${1 + 0.06 * kedip})` : undefined,
                }}
              >
                {s.terbang < 1 && (
                  <div style={{transform: `translate(${s.terbang * 60}px, ${-s.terbang * 260}px) rotate(${s.terbang * 40}deg)`, opacity: 1 - s.terbang}}>
                    <Ikon jenis={s.jenis} />
                  </div>
                )}
                {s.terbang >= 0.6 && (
                  <span style={{position: 'absolute', fontFamily: FREDOKA, fontWeight: 600, fontSize: 52, color: sorot ? WARNA.hijauPapan : '#B9AD95'}}>?</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ---------- Baris MURID DIKENAL ----------
export type MuridDikenal = {nama: string; sifat: string; mulai: number};
export const BarisMurid: React.FC<{t: number; dari: number; sampai: number; murid: MuridDikenal[]}> = ({t, dari, sampai, murid}) => {
  const m = naik(t, dari, dari + 0.4) * (1 - halus(t, sampai - 0.3, sampai));
  if (m <= 0) return null;
  const dikenal = murid.filter((x) => t >= x.mulai);
  const terbaru = dikenal[dikenal.length - 1];
  return (
    <div style={{position: 'absolute', top: 180, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${m})`}}>
      <div style={{backgroundColor: WARNA.kremKertas, borderRadius: 24, padding: '20px 30px 26px', boxShadow: '0 10px 24px rgba(60, 40, 20, 0.2)'}}>
        <div style={{fontFamily: FREDOKA, fontWeight: 600, fontSize: 40, color: WARNA.hijauPapan, marginBottom: 14, textAlign: 'center'}}>
          MURID DIKENAL <span style={{color: WARNA.coklatMeja}}>{dikenal.length}/20</span>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(10, 64px)', gap: 12}}>
          {Array.from({length: 20}).map((_, i) => {
            const x = murid[i];
            const nyala = x && t >= x.mulai;
            const pop = nyala ? naik(t, x.mulai, x.mulai + 0.3) : 1;
            return (
              <div
                key={i}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 32,
                  backgroundColor: nyala ? WARNA.kuningPensil : '#E6DCC8',
                  border: nyala ? `4px solid ${WARNA.hijauPapan}` : '4px dashed #CDBFA3',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FREDOKA,
                  fontWeight: 600,
                  fontSize: 30,
                  color: nyala ? WARNA.hijauPapan : '#B9AD95',
                  transform: `scale(${pop})`,
                  boxSizing: 'border-box',
                }}
              >
                {nyala ? x.nama[0] : '?'}
              </div>
            );
          })}
        </div>
      </div>
      {terbaru && (
        <div
          key={terbaru.nama}
          style={{
            marginTop: 26,
            backgroundColor: WARNA.hijauPapan,
            borderRadius: 40,
            padding: '14px 36px',
            transform: `scale(${naik(t, terbaru.mulai, terbaru.mulai + 0.3)}) rotate(-2deg)`,
            fontFamily: NUNITO,
            fontWeight: 800,
            fontSize: 44,
            color: WARNA.kremKertas,
          }}
        >
          <span style={{color: WARNA.kuningPensil}}>{terbaru.nama}</span> · {terbaru.sifat}
        </div>
      )}
    </div>
  );
};

// ---------- Kartu seri ----------
export const KartuSeri: React.FC<{t: number; dari: number; sampai: number; nomor: number; judul: string; miring: number; geserY: number}> = ({
  t,
  dari,
  sampai,
  nomor,
  judul,
  miring,
  geserY,
}) => {
  const m = halus(t, dari, dari + 0.45);
  const k = halus(t, sampai - 0.3, sampai);
  if (m <= 0 || k >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 120,
        right: 120,
        top: 190 + geserY,
        transform: `translateX(${(1 - m) * -1100 + k * 1100}px) rotate(${miring}deg)`,
        backgroundColor: WARNA.kremKertas,
        borderRadius: 14,
        padding: '22px 36px 28px',
        boxShadow: '0 14px 30px rgba(60, 40, 20, 0.25)',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          backgroundColor: WARNA.kuningPensil,
          color: WARNA.hijauPapan,
          fontFamily: FREDOKA,
          fontWeight: 600,
          fontSize: 38,
          padding: '6px 22px',
          borderRadius: 10,
        }}
      >
        SERI {nomor}
      </div>
      <div style={{fontFamily: FREDOKA, fontWeight: 600, fontSize: 54, color: WARNA.hijauPapan, marginTop: 10, lineHeight: 1.15}}>{judul}</div>
    </div>
  );
};

// ---------- HP: jumlah teman semeja ----------
export const HPTemanSemeja: React.FC<{t: number; dari: number; sampai: number; hitungDari: number; target: number}> = ({
  t,
  dari,
  sampai,
  hitungDari,
  target,
}) => {
  const m = naik(t, dari, dari + 0.5);
  const k = halus(t, sampai - 0.3, sampai);
  if (m <= 0 || k >= 1) return null;
  const angka = Math.round(interpolate(t, [hitungDari, hitungDari + 1.6], [0, target], {...jepit, easing: Easing.out(Easing.cubic)}));
  return (
    <div
      style={{
        position: 'absolute',
        right: 50,
        top: 380,
        width: 380,
        height: 690,
        borderRadius: 54,
        backgroundColor: WARNA.hitam,
        padding: 18,
        boxSizing: 'border-box',
        transform: `translateY(${(1 - m) * 1400 + k * 1400}px) rotate(5deg)`,
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
      }}
    >
      <div style={{width: '100%', height: '100%', borderRadius: 40, backgroundColor: WARNA.kremKertas, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 70, boxSizing: 'border-box'}}>
        <div
          style={{
            width: 150,
            height: 150,
            borderRadius: 75,
            backgroundColor: WARNA.hijauPapan,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FREDOKA,
            fontWeight: 600,
            fontSize: 56,
            color: WARNA.kuningPensil,
          }}
        >
          MG
        </div>
        <div style={{fontFamily: NUNITO, fontWeight: 800, fontSize: 34, color: WARNA.hijauPapan, marginTop: 20}}>dari.mejaguru</div>
        <div style={{fontFamily: FREDOKA, fontWeight: 600, fontSize: 150, color: WARNA.hijauPapan, marginTop: 40, lineHeight: 1}}>{angka}</div>
        <div style={{fontFamily: NUNITO, fontWeight: 800, fontSize: 36, color: WARNA.coklatMeja, marginTop: 10}}>teman semeja</div>
        {/* hati melayang (bentuk dari dua bulatan + persegi diputar) */}
        {Array.from({length: 5}).map((_, i) => {
          const p = ((t - hitungDari - i * 0.3) % 2.2) / 2.2;
          if (t < hitungDari + i * 0.3) return null;
          return (
            <div key={i} style={{position: 'absolute', left: 90 + i * 55, top: 620 - p * 360, opacity: 1 - p, transform: `scale(${0.7 + 0.3 * Math.sin(i)})`}}>
              <div style={{position: 'relative', width: 40, height: 40, transform: 'rotate(45deg)'}}>
                <div style={{position: 'absolute', left: 8, top: 8, width: 28, height: 28, backgroundColor: WARNA.merahKoreksi}} />
                <div style={{position: 'absolute', left: -6, top: 8, width: 28, height: 28, borderRadius: 14, backgroundColor: WARNA.merahKoreksi}} />
                <div style={{position: 'absolute', left: 8, top: -6, width: 28, height: 28, borderRadius: 14, backgroundColor: WARNA.merahKoreksi}} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- Ajakan (chip) ----------
export const ChipAjakan: React.FC<{t: number; dari: number; sampai: number; teks: string; sorot: string; top: number}> = ({t, dari, sampai, teks, sorot, top}) => {
  const m = naik(t, dari, dari + 0.35) * (1 - halus(t, sampai - 0.25, sampai));
  if (m <= 0) return null;
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          transform: `scale(${m}) rotate(-2deg)`,
          backgroundColor: WARNA.hijauPapan,
          color: WARNA.kremKertas,
          fontFamily: NUNITO,
          fontWeight: 800,
          fontSize: 50,
          padding: '16px 40px',
          borderRadius: 50,
          boxShadow: '0 10px 22px rgba(20, 40, 30, 0.2)',
        }}
      >
        <span style={{backgroundColor: WARNA.kuningPensil, color: WARNA.hijauPapan, padding: '2px 16px', borderRadius: 12, marginRight: 14}}>{sorot}</span>
        {teks}
      </div>
    </div>
  );
};

// ---------- Kartu penutup ----------
export const KartuPenutup: React.FC<{t: number; dari: number}> = ({t, dari}) => {
  const m = naik(t, dari, dari + 0.5);
  if (m <= 0) return null;
  return (
    <div style={{position: 'absolute', top: 560, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          transform: `scale(${m}) rotate(-1deg)`,
          backgroundColor: WARNA.kremKertas,
          borderRadius: 24,
          padding: '44px 56px 48px',
          textAlign: 'center',
          boxShadow: '0 16px 34px rgba(60, 40, 20, 0.25)',
          borderTop: `16px solid ${WARNA.kuningPensil}`,
        }}
      >
        {/* tagline tetap Meja Guru */}
        <div style={{fontFamily: FREDOKA, fontWeight: 600, fontSize: 60, color: WARNA.hijauPapan, lineHeight: 1.2}}>
          Setiap guru bisa jadi
          <br />
          pengajar yang
          <br />
          <span style={{backgroundColor: WARNA.kuningPensil, padding: '0 14px', borderRadius: 10}}>menyenangkan.</span>
        </div>
        <div style={{fontFamily: NUNITO, fontWeight: 800, fontSize: 38, color: WARNA.teal, marginTop: 26}}>Dari meja guru, rumahnya ide ajar yang seru.</div>
        <div style={{fontFamily: NUNITO, fontWeight: 800, fontSize: 40, color: WARNA.coklatMeja, marginTop: 26}}>@dari.mejaguru</div>
      </div>
    </div>
  );
};

// ---------- Transisi khas ----------
/** Penghapus papan tulis menyapu layar diagonal; adegan berganti tepat di detik `pada`. */
export const SapuanPenghapus: React.FC<{t: number; pada: number}> = ({t, pada}) => {
  const p = halus(t, pada - 0.3, pada + 0.3);
  if (p <= 0 || p >= 1) return null;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: -1700 + p * 3400,
          top: -400,
          width: 1500,
          height: 2800,
          transform: 'rotate(18deg)',
          backgroundColor: WARNA.hijauPapan,
          boxShadow: '0 0 0 40px rgba(251, 245, 233, 0.35)',
        }}
      >
        <div style={{position: 'absolute', right: -140, top: 1150, width: 200, height: 480, backgroundColor: WARNA.coklatMeja, borderRadius: 26}} />
        <div style={{position: 'absolute', right: -70, top: 1150, width: 70, height: 480, backgroundColor: '#5B5B5B', borderRadius: '0 18px 18px 0'}} />
      </div>
    </div>
  );
};

/** Selembar kertas bergaris jatuh menutupi layar lalu terangkat. */
export const KertasJatuh: React.FC<{t: number; pada: number}> = ({t, pada}) => {
  const turun = halus(t, pada - 0.35, pada);
  const angkat = halus(t, pada, pada + 0.35);
  if (turun <= 0 || angkat >= 1) return null;
  const y = angkat > 0 ? -angkat * 2100 : (turun - 1) * 2100;
  return (
    <div
      style={{
        position: 'absolute',
        left: -80,
        top: -60,
        width: 1240,
        height: 2040,
        transform: `translateY(${y}px) rotate(${(1 - turun) * 6 - angkat * 4}deg)`,
        backgroundColor: WARNA.kremKertas,
        backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0px, transparent 70px, #E6D9BE 70px, #E6D9BE 74px)',
        boxShadow: '0 20px 40px rgba(60, 40, 20, 0.25)',
        borderLeft: `14px solid ${WARNA.merahKoreksi}`,
      }}
    />
  );
};

/** Dua daun pintu hijau menutup layar lalu terbuka ke samping (masuk ke kelas). */
export const LewatPintu: React.FC<{t: number; pada: number}> = ({t, pada}) => {
  const tutup = halus(t, pada - 0.35, pada);
  const buka = halus(t, pada + 0.1, pada + 0.7);
  if (tutup <= 0 || buka >= 1) return null;
  const daun = (kiri: boolean) => {
    const masuk = (1 - tutup) * 560;
    const keluar = buka * 600;
    const x = kiri ? -masuk - keluar : masuk + keluar;
    return (
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: 540,
          left: kiri ? 0 : 540,
          transform: `translateX(${x}px)`,
          backgroundColor: WARNA.hijauPapan,
          border: `16px solid #6E4630`,
          boxSizing: 'border-box',
        }}
      >
        <div style={{position: 'absolute', top: 160, left: 60, right: 60, height: 620, border: '8px solid #2A5E53', borderRadius: 10}} />
        <div style={{position: 'absolute', top: 1000, left: 60, right: 60, height: 620, border: '8px solid #2A5E53', borderRadius: 10}} />
        <div style={{position: 'absolute', top: 900, [kiri ? 'right' : 'left']: 40, width: 30, height: 120, borderRadius: 10, backgroundColor: '#B9B3A8'}} />
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      {daun(true)}
      {daun(false)}
    </div>
  );
};

// ---------- Kartu profil Instagram (pengikut naik, lalu tombol Ikuti ditekan) ----------
export const IkonPakArif: React.FC = () => (
  <svg width="150" height="150" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="50" fill="#CFE6E0" />
    <path d="M22 100 C 24 78 36 72 50 72 C 64 72 76 78 78 100 Z" fill={WARNA.teal} />
    <circle cx="50" cy="46" r="24" fill={WARNA.kulit} />
    <path d="M26 44 C 26 22 74 22 74 44 C 66 34 40 30 26 44 Z" fill={WARNA.hitam} />
    <circle cx="40" cy="48" r="9" fill="#fff" stroke={WARNA.hitam} strokeWidth="4" />
    <circle cx="60" cy="48" r="9" fill="#fff" stroke={WARNA.hitam} strokeWidth="4" />
    <rect x="34" y="34" width="12" height="4" rx="2" fill={WARNA.hitam} />
    <rect x="54" y="34" width="12" height="4" rx="2" fill={WARNA.hitam} />
    <path d="M43 61 Q 50 66 57 61" stroke="#5A3A2E" strokeWidth="3" fill="none" strokeLinecap="round" />
  </svg>
);

const Tangan: React.FC = () => (
  <svg width="130" height="150" viewBox="0 0 130 150">
    <path
      d="M40 10 C 40 0 58 0 58 10 L 58 62 L 62 62 C 62 52 80 52 80 62 L 82 66 C 84 56 100 58 100 68 L 100 74 C 102 66 118 68 118 78 L 116 112 C 114 132 98 144 78 144 L 64 144 C 46 144 34 134 26 118 L 8 84 C 2 72 18 64 26 74 L 40 92 Z"
      fill="#FBE3D2"
      stroke="#8A6A55"
      strokeWidth="5"
      strokeLinejoin="round"
    />
  </svg>
);

export const ProfilIG: React.FC<{
  t: number;
  dari: number;
  sampai: number;
  hitungDari: number;
  target: number;
  tekan: number;
  postingan: number;
  mengikuti: number;
}> = ({t, dari, sampai, hitungDari, target, tekan, postingan, mengikuti}) => {
  const m = naik(t, dari, dari + 0.45);
  const k = halus(t, sampai - 0.3, sampai);
  if (m <= 0 || k >= 1) return null;
  const angka = Math.round(interpolate(t, [hitungDari, hitungDari + 1.8], [0, target], {...jepit, easing: Easing.out(Easing.cubic)}));
  // tangan datang ke tombol, menekan, lalu tombol berubah jadi "Mengikuti"
  const datang = halus(t, tekan - 0.7, tekan - 0.1);
  const tekanan = interpolate(t, [tekan - 0.1, tekan, tekan + 0.15], [1, 0.88, 1], jepit);
  const sudah = t >= tekan;
  const angkaStat = (n: number | string, label: string) => (
    <div style={{textAlign: 'center', width: 190}}>
      <div style={{fontFamily: FREDOKA, fontWeight: 600, fontSize: 66, color: WARNA.hitam, lineHeight: 1.1}}>{n}</div>
      <div style={{fontFamily: NUNITO, fontWeight: 700, fontSize: 30, color: '#6B625A'}}>{label}</div>
    </div>
  );
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        top: 200,
        transform: `translateY(${(1 - m) * -900 + k * -900}px) rotate(-1.5deg)`,
      }}
    >
      <div style={{backgroundColor: WARNA.kremKertas, borderRadius: 36, boxShadow: '0 18px 36px rgba(40, 30, 20, 0.28)', overflow: 'hidden'}}>
        {/* bilah atas */}
        <div style={{backgroundColor: '#F1E6D2', padding: '22px 34px', display: 'flex', alignItems: 'center'}}>
          <span style={{fontFamily: FREDOKA, fontWeight: 600, fontSize: 48, color: WARNA.hitam, width: 60}}>‹</span>
          <span style={{flex: 1, textAlign: 'center', marginRight: 60, fontFamily: FREDOKA, fontWeight: 600, fontSize: 44, color: WARNA.hitam}}>
            @dari.mejaguru
          </span>
        </div>
        <div style={{padding: '30px 40px 36px'}}>
          <div style={{display: 'flex', alignItems: 'center'}}>
            <div style={{borderRadius: 90, padding: 8, background: `conic-gradient(${WARNA.kuningPensil}, ${WARNA.merahKoreksi}, ${WARNA.kuningPensil})`}}>
              <div style={{borderRadius: 80, overflow: 'hidden', border: `6px solid ${WARNA.kremKertas}`, width: 150, height: 150}}>
                <IkonPakArif />
              </div>
            </div>
            <div style={{display: 'flex', flex: 1, justifyContent: 'space-around'}}>
              {angkaStat(postingan, 'postingan')}
              {angkaStat(angka, 'pengikut')}
              {angkaStat(mengikuti, 'mengikuti')}
            </div>
          </div>
          <div style={{fontFamily: FREDOKA, fontWeight: 600, fontSize: 42, color: WARNA.hitam, marginTop: 22}}>Meja Guru | Pendidikan Dasar</div>
          <div style={{fontFamily: NUNITO, fontWeight: 700, fontSize: 32, color: '#4F4740', marginTop: 4, lineHeight: 1.35}}>
            Pak Arif, guru baru kelas 3.
            <br />
            Bantu isi kelasku lewat komen!
          </div>
          <div style={{position: 'relative', marginTop: 26}}>
            <div
              style={{
                textAlign: 'center',
                padding: '18px 0',
                borderRadius: 18,
                fontFamily: FREDOKA,
                fontWeight: 600,
                fontSize: 42,
                backgroundColor: sudah ? '#E4DACA' : WARNA.hijauPapan,
                color: sudah ? WARNA.hitam : WARNA.kremKertas,
                transform: `scale(${tekanan})`,
              }}
            >
              {sudah ? 'Mengikuti ✓' : 'Ikuti'}
            </div>
            {/* tangan menunjuk */}
            <div
              style={{
                position: 'absolute',
                left: 560,
                top: 20,
                opacity: datang,
                transform: `translate(${(1 - datang) * 240}px, ${(1 - datang) * 300}px) scale(${tekanan})`,
              }}
            >
              <Tangan />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
