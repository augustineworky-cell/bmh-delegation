/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#1B1E21',
        panel: '#24282C',
        panelRaised: '#2C3135',
        line: '#383D42',
        text: '#EDEEEF',
        textDim: '#9CA3A8',
        brass: '#C6A15B',
        brassDim: '#8A7440',
        amber: '#D8A657',
        blue: '#6FA3D8',
        green: '#7CB88F',
        red: '#C97169',
      },
    },
  },
  plugins: [],
};
