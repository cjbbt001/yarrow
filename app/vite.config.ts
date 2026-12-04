import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom', 'zustand'],
          'vendor-motion': ['framer-motion'],
          'vendor-calendar': ['tyme4ts', 'iztro'],
          'vendor-three': ['three', '@react-three/fiber'],
        },
      },
    },
  },
});
