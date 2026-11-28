import localFont from 'next/font/local';

/** Body and UI family: Vazirmatn variable, self-hosted. */
export const vazirmatn = localFont({
  src: [
    {
      path: '../styles/fonts/Vazirmatn-Variable.woff2',
      weight: '100 900',
      style: 'normal',
    },
  ],
  variable: '--font-vazirmatn',
  display: 'swap',
  preload: true,
  fallback: ['Tahoma', 'Arial', 'sans-serif'],
});

/** Display family: Noto Naskh Arabic (OFL), weights used by the heading scale. */
export const notoNaskhArabic = localFont({
  src: [
    {
      path: '../styles/fonts/NotoNaskhArabic-SemiBold.woff2',
      weight: '600',
      style: 'normal',
    },
    {
      path: '../styles/fonts/NotoNaskhArabic-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-noto-naskh-arabic',
  display: 'swap',
  preload: true,
  fallback: ['Times New Roman', 'serif'],
});
