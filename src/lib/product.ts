// The product on sale and the bank account customers pay into. Edit the values here.

export const PRODUCT = {
  priceLkr: 1500,
  format: "PDF",
  title: {
    en: "A/L Chemistry Notes",
    si: "උසස් පෙළ රසායන විද්‍යාව සටහන්",
  },
  description: {
    en: "A complete, exam-focused set of A/L Chemistry notes. Clear explanations, worked examples and quick revision summaries in one file.",
    si: "විභාගය ඉලක්ක කරගත් සම්පූර්ණ උසස් පෙළ රසායන විද්‍යාව සටහන් කට්ටලයක්. පැහැදිලි විස්තර, විසඳූ උදාහරණ සහ ඉක්මන් පුනරීක්ෂණ සාරාංශ එකම ගොනුවක.",
  },
} as const;

export const BANK = {
  bank: "People's Bank",
  branch: "Kalutara Branch",
  accountName: "JDCPD Jayawardane",
  accountNumber: "039200270019487",
} as const;

export function formatPrice(lang: "en" | "si"): string {
  const amount = PRODUCT.priceLkr.toLocaleString("en-US");
  return lang === "si" ? `රු. ${amount}` : `Rs. ${amount}`;
}
