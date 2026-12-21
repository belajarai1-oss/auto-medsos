import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
// three.js butuh WebGL saat render. Di Linux CI tanpa GPU (GitHub Actions) pakai swangle.
Config.setChromiumOpenGlRenderer(process.env.CI ? 'swangle' : 'angle');
// Satu tab render saja: dengan dua tab atau lebih, lapisan 3D kadang gagal
// tergambar dan video jadi berkedip (frame rusak bermotif ubin).
Config.setConcurrency(1);
