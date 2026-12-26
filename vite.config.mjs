export default {
  base: "./",
  build: {
    rollupOptions: {
      onwarn(w, warn) {
        if (w.code !== "MODULE_LEVEL_DIRECTIVE") warn(w);
      },
    },
    outDir: "build",
    chunkSizeWarningLimit: 1200,
  },
};
