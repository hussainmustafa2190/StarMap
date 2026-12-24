import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {viteSingleFile} from 'vite-plugin-singlefile';

/* Builds one self-contained index.html: GitHub Actions publishes it to GitHub Pages. */
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
  build: {target: 'es2020', cssCodeSplit: false, assetsInlineLimit: 100000000, chunkSizeWarningLimit: 2000}
});
