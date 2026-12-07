import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/**/*.{ts,tsx}',
    './src/pages/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          logo: '#32BCA9',
          element: '#7C3AED',
          button: '#6D28D9',
        },
        purple: {
          50: '#FAF5FF',
          100: '#F3E8FF',
          200: '#E9D5FF',
          300: '#D8B4FE',
          400: '#C084FC',
          500: '#A855F7',
          600: '#9333EA',
          700: '#7C3AED',
          800: '#6D28D9',
          900: '#5B21B6',
          950: '#4C1D95',
        },
        bg: {
          DEFAULT: '#F9FAFB',
          card: '#FFFFFF',
          input: '#F3F4F6',
          'input-hover': '#E5E7EB',
          sidebar: '#3D1D7A',
          'sidebar-hover': '#4C2691',
        },
        text: {
          DEFAULT: '#111827',
          secondary: '#6B7280',
          tertiary: '#7C3AED',
          negative: '#DC2626',
          warning: '#F59E0B',
          success: '#10B981',
        },
        border: '#E5E7EB',
      },
      fontFamily: {
        'archivo-narrow': ['"Archivo Narrow"', 'sans-serif'],
      },
      fontSize: {
        xs: ['11px', { lineHeight: '1.4' }],
        sm: ['13px', { lineHeight: '1.5' }],
        base: ['15px', { lineHeight: '1.6' }],
        title: ['25px', { lineHeight: '1.3' }],
      },
      backgroundColor: {
        DEFAULT: '#151B1F',
      },
    },
  },
  plugins: [],
};

export default config;
