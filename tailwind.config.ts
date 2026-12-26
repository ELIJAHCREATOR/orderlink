import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { cream: "#FFF9F0", ink: "#25221F", orange: "#F47735", muted: "#827A72", line: "#EEE5DA" }, boxShadow: { soft: "0 12px 40px rgba(64,43,24,.08)" } } },
  plugins: []
};
export default config;