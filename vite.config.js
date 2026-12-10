import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3561,
    strictPort: true,
    strictPort: true,
    proxy: { '/api': 'http://localhost:3560', '/uploads': 'http://localhost:3560' },
  },
  build: { outDir: 'dist', sourcemap: false, chunkSizeWarningLimit: 700 },
});
