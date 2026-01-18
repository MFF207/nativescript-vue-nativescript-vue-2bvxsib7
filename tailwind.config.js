module.exports = {
  content: ['./src/**/*.{css,xml,html,vue,svelte,ts,tsx,js,scss,sass}'],
  theme: {
    extend: {
      colors: {
        primary: '#2196F3',
        secondary: '#007AFF',
        danger: '#FF3B30',
        success: '#34C759',
        warning: '#FF9500',
        gray: {
          100: '#F5F5F5',
          200: '#EEEEEE',
          300: '#E0E0E0',
          400: '#BDBDBD',
          500: '#9E9E9E',
          600: '#757575',
          700: '#616161',
          800: '#424242',
          900: '#212121',
        },
      },
    },
  },
  corePlugins: {
    preflight: false,
  },
};
