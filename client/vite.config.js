import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev server on port 5173. API calls go to VITE_API_URL (see .env.example).
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
