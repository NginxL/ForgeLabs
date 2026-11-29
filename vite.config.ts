import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/ForgeLabs/' : '/',
  server: { allowedHosts: ['terminal.local'] },
  build: {
    sourcemap: false,
    minify: true
  }
}));
