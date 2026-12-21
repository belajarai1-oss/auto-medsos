// Kamera three.js yang posisinya bisa berubah setiap frame (push-in, geser, drift).
import {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {PerspectiveCamera} from 'three';

export type Vec3 = [number, number, number];

export const KameraGerak: React.FC<{posisi: Vec3; tatap: Vec3; fov: number}> = ({posisi, tatap, fov}) => {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(posisi[0], posisi[1], posisi[2]);
    camera.fov = fov;
    camera.lookAt(tatap[0], tatap[1], tatap[2]);
    camera.updateProjectionMatrix();
  });
  return null;
};

export const campur = (a: Vec3, b: Vec3, t: number): Vec3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
