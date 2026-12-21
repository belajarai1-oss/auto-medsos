import {Composition, Folder, Still} from 'remotion';
import {YT, YoutubeCampuran, contohYoutube, hitungMetadataYT} from './video/YoutubeCampuran';
import {AdeganUji} from './AdeganUji';
import {FotoProfil, FotoProfilProps} from './FotoProfil';
import {LatarUji} from './LatarUji';
import {PakArifModel} from './PakArifModel';
import {PakArifEkspresi} from './PakArifEkspresi';
import {MuridModel} from './MuridModel';
import {KelasPenuh} from './KelasPenuh';
import {DURASI_DETIK as DURASI_PERKENALAN, Perkenalan} from './video/Perkenalan';
import {PerkenalanTes} from './video/PerkenalanTes';
import {DURASI_SISIPAN, SisipanTikTok} from './video/SisipanTikTok';
import {ShortsPaket, contohShorts, hitungMetadata} from './video/ShortsPaket';
import {CoverShort, ThumbnailYT, contohCoverShort, contohThumbYT} from './video/ThumbnailCover';
import {VIDEO} from './warna';
import voTes from './data/vo-tes-perkenalan.json';

const detikKeFrame = (detik: number) => Math.ceil(detik * VIDEO.fps);

const ukuran = {fps: VIDEO.fps, width: VIDEO.lebar, height: VIDEO.tinggi};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Video yang diunggah */}
      <Folder name="Video">
        <Composition id="YoutubeCampuran" component={YoutubeCampuran} width={YT.lebar} height={YT.tinggi} fps={YT.fps} durationInFrames={180} calculateMetadata={hitungMetadataYT} defaultProps={contohYoutube} />
        <Composition id="Perkenalan" component={Perkenalan} durationInFrames={detikKeFrame(DURASI_PERKENALAN)} {...ukuran} />
        <Composition id="Sisipan-TikTok" component={SisipanTikTok} durationInFrames={detikKeFrame(DURASI_SISIPAN)} {...ukuran} />
        {/* Paket Bulan 1: dirender lewat scripts/buat-video.mjs */}
        <Composition
          id="ShortsPaket"
          component={ShortsPaket}
          durationInFrames={detikKeFrame(contohShorts.durasi)}
          defaultProps={contohShorts}
          calculateMetadata={hitungMetadata}
          {...ukuran}
        />
        <Still
          id="Foto-Profil"
          component={FotoProfil}
          width={1080}
          height={1080}
          defaultProps={{ekspresi: 'senang', latar: 'papan'} satisfies FotoProfilProps}
        />
        <Still
          id="ThumbnailYT"
          component={ThumbnailYT}
          width={1280}
          height={720}
          defaultProps={contohThumbYT}
        />
        <Still
          id="CoverShort"
          component={CoverShort}
          width={1080}
          height={1920}
          defaultProps={contohCoverShort}
        />
      </Folder>

      {/* Lembar cek dan uji */}
      <Folder name="Cek">
        <Composition id="PakArif-Model" component={PakArifModel} durationInFrames={VIDEO.fps * 5} {...ukuran} />
        <Composition id="Murid-Model" component={MuridModel} durationInFrames={VIDEO.fps * 4} {...ukuran} />
        <Still id="Kelas-Penuh" component={KelasPenuh} width={VIDEO.lebar} height={VIDEO.tinggi} />
        <Composition id="PakArif-Ekspresi" component={PakArifEkspresi} durationInFrames={VIDEO.fps * 4} {...ukuran} />
        <Composition id="Perkenalan-Tes" component={PerkenalanTes} durationInFrames={detikKeFrame(voTes.durasi + 0.6)} {...ukuran} />
        {(['A', 'B', 'C', 'D'] as const).map((s) => (
          <Still key={s} id={`Latar-Sudut-${s}`} component={LatarUji} width={VIDEO.lebar} height={VIDEO.tinggi} defaultProps={{sudut: s}} />
        ))}
        <Composition id="AdeganUji" component={AdeganUji} durationInFrames={VIDEO.fps * 6} {...ukuran} />
      </Folder>
    </>
  );
};
