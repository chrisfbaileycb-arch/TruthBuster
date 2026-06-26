import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Severity palette — used by SeverityBadge + AnomalyCard accents.
        severity: {
          high: '#dc2626',
          medium: '#d97706',
          low: '#2563eb',
        },
        brand: {
          DEFAULT: '#0f766e',
          dark: '#0d5d56',
          light: '#14b8a6',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
