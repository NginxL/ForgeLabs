import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/your-progress/' : '/',
  server: { allowedHosts: ['terminal.local'] },
  build: {
    sourcemap: false,
    minify: true
  }
}));
