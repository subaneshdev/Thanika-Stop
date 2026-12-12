import {
  Archivo_Black,
  Baloo_Thambi_2,
  Inter,
  JetBrains_Mono,
  Meera_Inimai,
  Noto_Sans_Tamil,
} from "next/font/google";

// Body fonts use display "optional": phones already ship close system fallbacks (Android's
// Tamil system font is Noto Sans Tamil), and a late swap would push back Largest Contentful Paint.
export const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "optional" });
export const notoTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  weight: ["400", "600"],
  variable: "--font-noto-tamil",
  display: "optional",
});
export const baloo = Baloo_Thambi_2({
  subsets: ["tamil", "latin"],
  weight: ["800"],
  variable: "--font-baloo",
  display: "swap",
});
export const archivo = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-archivo",
  display: "swap",
});
export const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});
export const signature = Meera_Inimai({
  subsets: ["tamil"],
  weight: "400",
  variable: "--font-signature",
  display: "swap",
  preload: false,
});

export const fontVariables = [inter, notoTamil, baloo, archivo, mono, signature]
  .map((f) => f.variable)
  .join(" ");
