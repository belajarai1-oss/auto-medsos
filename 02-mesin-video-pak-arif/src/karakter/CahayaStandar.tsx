// Tata cahaya standar Meja Guru. Pakai di setiap adegan 3D supaya
// tokoh selalu terlihat sama: terang lembut, sisi bersudut tetap terbaca.
import {WARNA} from '../warna';

export const CahayaStandar: React.FC = () => (
  <>
    {/* cahaya langit krem dari atas, pantulan lantai kecoklatan dari bawah */}
    <hemisphereLight args={[WARNA.kremKertas, '#E8D3B4', 1.0]} />
    {/* cahaya utama dari kanan atas depan */}
    <directionalLight position={[2.5, 4, 5]} intensity={1.35} />
    {/* cahaya isi dari kiri, menipiskan bayangan */}
    <directionalLight position={[-4, 1.5, 2]} intensity={0.45} />
  </>
);
