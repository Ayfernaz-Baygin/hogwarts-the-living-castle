import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // react(): JSX ve hızlı yenileme (HMR)
  // tailwindcss(): Tailwind sınıflarını CSS'e dönüştürür
  plugins: [react(), tailwindcss()],
})
