import { pwaEklentisi } from './tools/pwa/eklenti.js';

export default {
  base: './',
  plugins: [pwaEklentisi()], // G4: derleme sonunda dist/sw.js (docs/PWA.md)
  build: {
    outDir: 'dist',
    target: 'es2020',
    chunkSizeWarningLimit: 700,
    rollupOptions: { input: { main: 'index.html', olcum: 'olcum.html' }, output: { manualChunks: (id) => (id.includes('node_modules/three') ? 'three' : undefined) } },
  },
};
