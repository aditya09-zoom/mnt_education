import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/modules/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#14213D',
          blue: '#2457C5',
          'light-blue': '#EAF2FF',
          bg: '#F6F8FC',
          card: '#FFFFFF',
          text: '#14213D',
          secondary: '#64748B',
          border: '#E5EAF2',
          amber: '#E6B45C',
          success: '#16A34A',
          warning: '#F59E0B',
          danger: '#DC2626',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(20, 33, 61, 0.04), 0 1px 2px -1px rgba(20, 33, 61, 0.03)',
        'card-hover': '0 4px 12px -2px rgba(20, 33, 61, 0.08), 0 2px 4px -2px rgba(20, 33, 61, 0.04)',
      },
    },
  },
  plugins: [],
};

export default config;
