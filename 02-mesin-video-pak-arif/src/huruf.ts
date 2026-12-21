// Huruf tetap Meja Guru. Hanya memuat ketebalan dan subset yang dipakai,
// supaya render tidak lambat atau gagal karena terlalu banyak varian huruf.
import {loadFont as muatFredoka} from '@remotion/google-fonts/Fredoka';
import {loadFont as muatNunito} from '@remotion/google-fonts/Nunito';

export const FREDOKA = muatFredoka('normal', {weights: ['600'], subsets: ['latin']}).fontFamily;
export const NUNITO = muatNunito('normal', {weights: ['400', '700'], subsets: ['latin']}).fontFamily;
