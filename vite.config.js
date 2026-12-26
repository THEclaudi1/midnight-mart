export default {
  base: './',
  server: {
    hmr: false,
    allowedHosts: process.env.CODEX_PREVIEW_HOST ? [process.env.CODEX_PREVIEW_HOST] : [],
  },
  build: { rollupOptions: { input: ['index.html', 'lab/index.html'] }, chunkSizeWarningLimit: 850 },
}
