import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#06162a',
          900: '#0b2545', // Deep Municipal Navy
          800: '#12355b', // Primary Navy
          700: '#1e4878',
          600: '#2a5b94',
          100: '#e1e9f5',
          50: '#f3f5f7'   // Soft Government Gray
        },
        govnavy: {
          deep: '#0b2545',
          primary: '#12355b',
          light: '#f3f5f7'
        },
        saffron: {
          DEFAULT: '#ea580c', // National Saffron
          bright: '#f97316',  // Bright Saffron
          dark: '#c2410c',
          light: '#fff7ed'
        },
        infra: {
          slate: '#64748b',
          dark: '#334155'
        },
        govgreen: {
          DEFAULT: '#15803d', // Success Green
          dark: '#166534',
          light: '#f0fdf4'
        },
        govred: {
          DEFAULT: '#dc2626', // Alert Red
          dark: '#991b1b',
          light: '#fef2f2'
        },
        sev: {
          minor: '#15803d',
          moderate: '#d97706',
          severe: '#ea580c',
          critical: '#dc2626',
          none: '#64748b'
        }
      },
      fontFamily: {
        sans: ['"Noto Sans"', '"Segoe UI"', 'system-ui', '-apple-system', 'Roboto', 'Arial', 'sans-serif'],
        hindi: ['"Noto Sans Devanagari"', '"Noto Sans"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
} satisfies Config;
