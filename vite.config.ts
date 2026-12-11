import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // O Power Apps hospeda o Code App abaixo de uma rota própria. Caminhos
  // absolutos (/assets/...) apontam para a raiz do domínio e retornam 404.
  base: './',
  plugins: [react()],

  server: {
    port: 5173,
    host: 'localhost',
    strictPort: true,
  },
});
