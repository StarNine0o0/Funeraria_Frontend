import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
server: {
  port: 5173, //  cd C:\Users\Stnine\Desktop\FunerariaBackend\src\FunerariaBackend.Api 
  proxy: { // dotnet run --urls "http://localhost:5273"
    '/api': {
      target: 'http://localhost:5273', 
      changeOrigin: true,
      secure: false,
    },
  },
},
});