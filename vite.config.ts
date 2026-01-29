import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Remove the 'define' block entirely unless you specifically need it for a 3rd party library
  server: {
    port: 3000
  },
  build: {
    outDir: 'dist'
  }
});