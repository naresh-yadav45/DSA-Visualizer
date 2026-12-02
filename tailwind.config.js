/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { brand: { DEFAULT: '#2563EB', dark: '#1D4ED8', soft: '#EFF6FF' }, ink: '#172033', mute: '#64748B', line: '#E2E8F0' },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'], mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'] },
      borderRadius: { DEFAULT: '6px', lg: '8px' }
    }
  },
  plugins: []
}
