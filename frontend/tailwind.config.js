/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Noto Sans Ethiopic', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: 'var(--color-navy)',
          dark: 'var(--color-navy-dark)',
        },
        primary: {
          DEFAULT: 'var(--color-primary)',
          hover: 'var(--color-primary-hover)',
        },
        stripe: {
          red: 'var(--color-stripe-red)',
          gold: 'var(--color-stripe-gold)',
          blue: 'var(--color-stripe-blue)',
        },
        status: {
          success: 'var(--color-success)',
          'success-bg': 'var(--color-success-bg)',
          'success-text': 'var(--color-success-text)',
          warning: 'var(--color-warning)',
          'warning-bg': 'var(--color-warning-bg)',
          'warning-text': 'var(--color-warning-text)',
          danger: 'var(--color-danger)',
          'danger-bg': 'var(--color-danger-bg)',
          'danger-text': 'var(--color-danger-text)',
          neutral: 'var(--color-neutral)',
          'neutral-bg': 'var(--color-neutral-bg)',
          'neutral-text': 'var(--color-neutral-text)',
          info: 'var(--color-info)',
          'info-bg': 'var(--color-info-bg)',
          'info-text': 'var(--color-info-text)',
        },
        surface: 'var(--color-surface)',
        canvas: 'var(--color-bg)',
        border: 'var(--color-border)',
      },
      maxWidth: {
        shell: '1280px',
      },
    },
  },
  plugins: [],
};
