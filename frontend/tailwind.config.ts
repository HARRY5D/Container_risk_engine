import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      colors: {
        critical: { DEFAULT: '#dc2626', light: '#fee2e2', dark: '#991b1b' },
        safe:     { DEFAULT: '#16a34a', light: '#dcfce7', dark: '#166534' },
        warning:  { DEFAULT: '#d97706', light: '#fef3c7', dark: '#92400e' },
      },
    },
  },
  plugins: [],
};

export default config;
