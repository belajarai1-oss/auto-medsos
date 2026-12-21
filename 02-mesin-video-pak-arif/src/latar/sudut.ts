// Sudut kamera tetap Kelas 3B (dipakai ulang di semua video).
// A = lebar dari belakang kelas, B = dekat Pak Arif, C = meja guru, D = deretan bangku.
import {TITIK_GURU, TITIK_MEJA_GURU} from './Kelas3B';

export type NamaSudut = 'A' | 'B' | 'C' | 'D';
export type Sudut = {posisi: [number, number, number]; tatap: [number, number, number]; fov: number};

const [gx, , gz] = TITIK_GURU;
const [mx, , mz] = TITIK_MEJA_GURU;

export const SUDUT: Record<NamaSudut, Sudut> = {
  A: {posisi: [1.6, 2.9, 6.6], tatap: [-0.3, 1.25, -3], fov: 52},
  B: {posisi: [gx + 0.4, 2.3, gz + 4.6], tatap: [gx, 1.78, gz], fov: 33},
  C: {posisi: [mx + 0.5, 1.85, -4.75], tatap: [mx - 0.2, 0.75, mz + 0.9], fov: 50},
  D: {posisi: [2.4, 2.1, -3.7], tatap: [-0.6, 0.55, 0.4], fov: 52},
};
