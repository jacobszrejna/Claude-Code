import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: "#C9A84C",
          light: "#E8C96A",
          dim: "#7A6230",
        },
        black: {
          DEFAULT: "#0A0A0A",
          mid: "#141414",
          card: "#181818",
        },
        white: {
          DEFAULT: "#F8F6F0",
          dim: "#C8C4B8",
        },
        status: {
          green: "#6DBF8A",
          blue: "#6BAADF",
          red: "#DF6B6B",
        },
      },
      fontFamily: {
        cinzel: ["Cinzel", "serif"],
        cormorant: ["Cormorant Garamond", "serif"],
        inter: ["Inter", "sans-serif"],
      },
      borderColor: {
        gold: {
          DEFAULT: "rgba(201,168,76,0.18)",
          bright: "rgba(201,168,76,0.45)",
        },
      },
    },
  },
  plugins: [],
};
export default config;
