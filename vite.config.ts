import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // This tells Vite to proxy requests starting with '/proxy'
    // to your Node.js server running on port 3001.
    proxy: {
      '/proxy': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false, // Set to true if using HTTPS, but false for local http
      },
    },
    // The main React app will typically run on 3000 or 5173
    port: 5173
  }
});
