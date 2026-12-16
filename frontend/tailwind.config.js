/** @type {import('tailwindcss').Config} */
import forms from '@tailwindcss/forms';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Aged Vintage Diary Pages Palette
        primary: '#8B2635', // Wax-seal Burgundy
        'on-primary': '#FAF3E6',
        'primary-container': '#EED5D6',
        'on-primary-container': '#4A1019',
        'primary-hover': '#6E1D29',
        secondary: '#754F21', // Antique Brass / Sepia
        'on-secondary': '#FAF3E6',
        'secondary-container': '#EBDCC3',
        'on-secondary-container': '#3B260C',
        surface: '#EFE4CE', // Aged Vintage Diary Page
        'surface-elevated': '#F6EEDC', // Warm Antique Sheet
        'on-surface': '#1C1510', // Deep Espresso Ink
        'surface-container-low': '#E6D7BC', // Tea-Stained Parchment Band
        'surface-container': '#DCCAB0', // Weathered Desk Paper
        'surface-container-high': '#CEBA9B',
        'on-surface-variant': '#4C3F33', // Warm Sepia Ink
        outline: '#6E5E4E',
        'outline-variant': '#C9B596', // Vintage Ruled Hairline
        success: '#26533A', // Botanical Sage
        'on-success': '#FAF3E6',
        'success-container': '#DCE8DF',
        'on-success-container': '#163523',
        error: '#9E2A2B',
        'on-error': '#FAF3E6',
        'error-container': '#F5D6D4',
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
