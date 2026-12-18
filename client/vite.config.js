import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Read environment variables from the shared <project root>/env/.env file.
  // Only variables that start with VITE_ are exposed to the browser.
  envDir: '../env',
  server: { port: 5173 },
});
