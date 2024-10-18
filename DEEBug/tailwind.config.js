/** @type {import('tailwindcss').Config} */
export const content = [
  './src/**/*.{js,jsx,ts,tsx}',
];
export const theme = {
  extend: {
    animation: {
      move: "move 5s linear infinite",
    },
    keyframes: {
      move: {
        "0%": { transform: "translateX(-200px)" },
        "100%": { transform: "translateX(200px)" },
      },
    },
  },
};
export const plugins = [];

