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
          navy: '#0B1B3F',
          blue: '#2F5BEA',
          'light-blue': '#EEF3FF',
          bg: '#F6F8FC',
          card: '#FFFFFF',
          text: '#0B1B3F',
          secondary: '#64748B',
          border: '#E5EAF2',
          gold: '#F5B83D',
          accent: '#F97316',
          amber: '#F5B83D',
          success: '#16A34A',
          warning: '#F59E0B',
          danger: '#DC2626',
        },
      },
      fontFamily: {
        sans: ['var(--font-plus-jakarta)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(11, 27, 63, 0.04), 0 1px 2px -1px rgba(11, 27, 63, 0.03)',
        'card-hover': '0 4px 12px -2px rgba(11, 27, 63, 0.08), 0 2px 4px -2px rgba(11, 27, 63, 0.04)',
      },
    },
  },
  plugins: [],
};

export default config;
