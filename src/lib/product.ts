// The product on sale and the bank account customers pay into. Edit the values here.

export const PRODUCT = {
  priceLkr: 150,
  format: "APK",
  title: {
    en: "ChemPath A/L App",
    si: "ChemPath A/L ඇප් එක",
  },
  description: {
    en: "A brand new way to ace A/L Chemistry. Understand hard-to-memorize lessons visually and practice them without getting bored.",
    si: "A/L Chemistry ගොඩදාගන්න අලුත්ම අත්දැකීමක්. කටපාඩම් කරලා මතක තියාගන්න අමාරු පාඩම් ඇහෙන් දැකලා හරියටම තේරුම් ගන්නයි, කම්මැලි නැතුව ප්‍රැක්ටිස් කරන්නයි.",
  },
  features: [
    {
      emoji: "🔄",
      en: { title: "2000+ Conversions", text: "Practice a massive collection of Organic/Inorganic conversion pathways all in one place." },
      si: { title: "පරිවර්තන 2000+", text: "Organic/Inorganic පරිවර්තන රටා ගොඩක් එකම තැනකින් පුහුණු වෙන්න." },
    },
    {
      emoji: "🎮",
      en: { title: "Game-Style Learning", text: "Master chemistry through interactive, game-like practice instead of rote memorization." },
      si: { title: "Game-Style Learning", text: "කටපාඩම් කිරීම වෙනුවට, ක්‍රීඩාවක් විදිහටම Chemistry මතක තියාගන්න පුළුවන් අත්දැකීමක්." },
    },
    {
      emoji: "🏭",
      en: { title: "Industrial Chemistry Animations", text: "Clear animations that break down complex industrial processes into simple steps." },
      si: { title: "කර්මාන්ත Animation වීඩියෝ", text: "කර්මාන්ත රසායන විද්‍යාවේ සංකීර්ණ ක්‍රියාවලි සරලවම තේරුම් ගන්න Animations." },
    },
    {
      emoji: "🔬",
      en: { title: "Inorganic Practical Animations", text: "Watch practical experiments unfold step by step." },
      si: { title: "Inorganic Practical Animations", text: "ප්‍රායෝගික පරීක්ෂණ වෙන විදිහ පියවරෙන් පියවර බලාගන්න." },
    },
    {
      emoji: "🔥",
      en: { title: "Flame Tests", text: "Visual animations to help you easily remember the exact flame colors of different metal ions." },
      si: { title: "පහන්සිළු පරීක්ෂාව (Flame Tests)", text: "එක් එක් ලෝහ අයන දෙන වර්ණ හරියටම මතක තියාගන්න Animations." },
    },
  ],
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
