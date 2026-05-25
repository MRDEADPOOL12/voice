import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      animation: {
        'fade-up':    'fade-up 0.35s ease-out forwards',
        'spin-slow':  'spin 1.8s linear infinite',
        'pulse-ring': 'pulse-ring 1.4s ease-in-out infinite',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-ring': {
          '0%, 100%': { transform: 'scale(1)',    opacity: '1'   },
          '50%':      { transform: 'scale(1.06)', opacity: '0.7' },
        },
      },
      colors: {
        brand: { DEFAULT: '#6366f1', light: '#eef2ff', dark: '#4338ca' },
      },
    },
  },
  plugins: [],
};

export default config;
