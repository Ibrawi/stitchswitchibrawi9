
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // Set the third parameter to '' to load all env regardless of the `VITE_` prefix.
  const env = loadEnv(mode, (process as any).cwd(), '');

  return {
    plugins: [react()],
    define: {
      // This exposes process.env.API_KEY to your client-side code
      // allowing you to use: new GoogleGenAI({ apiKey: process.env.API_KEY })
      'process.env.API_KEY': JSON.stringify(env.API_KEY),
    },
    build: {
      // Increase warning limit slightly to 1MB
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          manualChunks(id) {
            // Bundle external dependencies separately for better browser caching
            if (id.includes('node_modules')) {
              return 'vendor';
            }
          }
        }
      }
    }
  };
});
