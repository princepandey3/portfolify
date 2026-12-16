/** @type {import('tailwindcss').Config} */
import forms from '@tailwindcss/forms';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Classic Diary / Archival Stationery Palette
        primary: '#8B2635', // Wax-seal Burgundy
        'on-primary': '#FFFDF8',
        'primary-container': '#F4E1E3',
        'on-primary-container': '#4A1019',
        'primary-hover': '#6E1D29',
        secondary: '#7C5828', // Antique Brass / Sepia
        'on-secondary': '#FFFDF8',
        'secondary-container': '#F5EBD9',
        'on-secondary-container': '#3E2A10',
        surface: '#FAF6EE', // Warm Ivory Parchment
        'surface-elevated': '#FFFDF8', // Crisp Cotton Stationery
        'on-surface': '#1F1A16', // Deep Espresso Ink
        'surface-container-low': '#F3ECE0', // Aged Linen
        'surface-container': '#EAE0D0', // Warm Paper Shade
        'surface-container-high': '#DDD0BC',
        'on-surface-variant': '#574D43', // Warm Sepia Ink
        outline: '#7A6F64',
        'outline-variant': '#D9CEBC', // Ruled Paper Hairline
        success: '#2C5E43', // Botanical Sage
        'on-success': '#FFFDF8',
        'success-container': '#E5F0E9',
        'on-success-container': '#1A3B29',
        error: '#9E2A2B',
        'on-error': '#FFFDF8',
        'error-container': '#FBE7E7',
        'on-error-container': '#5C1111',
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        full: '9999px',
      },
      spacing: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
        '2xl': '48px',
        '3xl': '64px',
        section: '80px',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        headline: ['"Playfair Display"', 'Georgia', 'serif'],
        title: ['"Newsreader"', 'Georgia', 'serif'],
        body: ['"Newsreader"', 'Georgia', 'serif'],
        label: ['"Instrument Sans"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      fontSize: {
        'display-lg': ['52px', { lineHeight: '60px', letterSpacing: '-0.02em', fontWeight: '600' }],
        'display-lg-mobile': ['34px', { lineHeight: '42px', letterSpacing: '-0.015em', fontWeight: '600' }],
        'display-md': ['38px', { lineHeight: '46px', letterSpacing: '-0.015em', fontWeight: '600' }],
        'display-md-mobile': ['28px', { lineHeight: '36px', letterSpacing: '-0.01em', fontWeight: '600' }],
        'headline-lg': ['30px', { lineHeight: '38px', letterSpacing: '-0.01em', fontWeight: '600' }],
        'headline-md': ['22px', { lineHeight: '30px', letterSpacing: '0px', fontWeight: '500' }],
        'title-lg': ['21px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '600' }],
        'title-md': ['17px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }],
        'body-lg': ['19px', { lineHeight: '30px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['16px', { lineHeight: '26px', letterSpacing: '0px', fontWeight: '400' }],
        'body-sm': ['14px', { lineHeight: '21px', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0.01em', fontWeight: '600' }],
        'label-md': ['13px', { lineHeight: '18px', letterSpacing: '0.01em', fontWeight: '500' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.04em', fontWeight: '500' }],
        'mono-sm': ['12.5px', { lineHeight: '18px', letterSpacing: '0.02em', fontWeight: '500' }],
      },
      boxShadow: {
        paper: '0 2px 14px -2px rgba(31, 26, 22, 0.06), 0 1px 3px rgba(31, 26, 22, 0.04)',
        folio: '0 10px 30px -10px rgba(31, 26, 22, 0.10), 0 2px 6px rgba(31, 26, 22, 0.05)',
      },
      transitionDuration: {
        'state-change': '150ms',
        'surface-enter': '250ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
      },
    },
  },
  plugins: [forms],
};
