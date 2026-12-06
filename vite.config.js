import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: { port: 5184, open: false },
  preview: { port: 5184, open: false },
  test: {
    include: ['test/**/*.test.js'],
  },
});
