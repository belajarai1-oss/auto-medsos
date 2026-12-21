// Mengarahkan kamera three.js ke satu titik.
// Tanpa ini, kamera bawaan selalu menatap (0,0,0), yaitu kaki tokoh.
import {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';

export const KameraTatap: React.FC<{ke: [number, number, number]}> = ({ke}) => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.lookAt(ke[0], ke[1], ke[2]);
    camera.updateProjectionMatrix();
  }, [camera, ke[0], ke[1], ke[2]]);
  return null;
};
