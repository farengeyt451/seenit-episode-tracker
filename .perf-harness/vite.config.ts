import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig } from 'vite';

const dir = import.meta.dirname;

export default defineConfig({
  root: dir,
  base: './',
  plugins: [tailwindcss(), react()],
  resolve: { alias: { '@': resolve(dir, '../src') } },
  build: { outDir: resolve(dir, 'dist'), emptyOutDir: true },
});
