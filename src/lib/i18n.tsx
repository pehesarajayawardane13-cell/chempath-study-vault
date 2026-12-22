import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

/**
 * All interface text lives in this one dictionary. To change wording, edit the
 * matching line in `en` and `si`. Every key in `en` must also exist in `si`.
 */
const en = {
  brand: "ChemPath A/L",
  navStore: "Store",
  navDownload: "My download",
  navAdmin: "Admin",
  langLabel: "Language",

  heroBadge: "Digital download",
  heroTitle: "Your path to an A in A/L Chemistry",
  heroSubtitle:
    "Pay by bank transfer, upload your slip, and get your file as soon as we confirm the payment.",
  step1: "Transfer the amount to our bank account",
  step2: "Upload your payment slip with your details",
  step3: "Download your file once the payment is approved",

  productFormat: "Format",
  productPrice: "Price",
  productInstant: "Download access after approval",
  viewBank: "View Bank Details",

  bankTitle: "Bank transfer details",
  bankIntro: "Transfer the exact amount to this account, then upload your payment slip.",
  bankName: "Bank",
  bankBranch: "Branch",
  bankAccountName: "Account name",
  bankAccountNumber: "Account number",
  bankAmount: "Amount to pay",
  copyNumber: "Copy Account Number",
  copyAll: "Copy All Details",
  proceedUpload: "Proceed to Upload Slip",
  copiedNumber: "Account number copied",
  copiedAll: "Bank details copied",
  copyFailed: "Could not copy. Please copy it by hand.",

  formTitle: "Submit your order",
  formIntro: "Already paid? Fill this in and attach your slip.",
  fullName: "Full name",
  fullNamePh: "e.g. Nimal Perera",
  gmail: "Gmail address",
  gmailPh: "yourname@gmail.com",
  reference: "Bank reference number",
  referencePh: "Reference number on your slip",
  slip: "Payment slip",
  slipHint: "JPG, PNG or PDF, up to 5 MB",
  slipChoose: "Tap to choose your slip",
  slipRemove: "Remove",
  submit: "Submit order",
  submitting: "Submitting…",

  errName: "Please enter your full name.",
  errGmail: "Please enter a valid Gmail address (ending in @gmail.com).",
  errReference: "Please enter the bank reference number.",
  errSlip: "Please attach your payment slip.",
  errSlipType: "The slip must be a JPG, PNG or PDF file.",
  errSlipSize: "The slip must be smaller than 5 MB.",
  errGeneric: "Something went wrong. Please try again.",

  doneTitle: "Order received",
  doneBody:
    "We are checking your payment. Once it is approved, we will send your private download link to your Gmail. You can also check your order here any time with your Gmail and Order ID.",
  doneOrderId: "Your Order ID",
  doneKeep: "Keep this Order ID safe. You will need it to check your order.",
  doneStatus: "Status",
  doneCheck: "Check my order",
  doneAnother: "Submit another order",
  copy: "Copy",
  copied: "Copied",

  statusPENDING: "Pending",
  statusAPPROVED: "Approved",
  statusREJECTED: "Rejected",

  portalTitle: "Your download",
  portalIntro: "Enter the Gmail address and Order ID you used to check your order and get your file.",
  orderId: "Order ID",
  orderIdPh: "CP-XXXXXXXX",
  portalCheck: "Check order",
  portalChecking: "Checking…",
  portalNotFound: "We could not find an order with those details. Check your Gmail and Order ID.",
  portalBadLink: "This download link is not valid. Check your order with your Gmail and Order ID.",
  portalPendingTitle: "Payment is being checked",
  portalPendingBody:
    "Your order is still pending. The file unlocks only after we approve your payment. Please check again later.",
  portalRejectedTitle: "Order not approved",
  portalRejectedBody:
    "We could not confirm this payment, so the file is not available. Please contact us if you think this is a mistake.",
  portalExpiredTitle: "Link expired",
  portalExpiredBody: "This download link has passed its expiry date. Please contact us for help.",
  portalLimitTitle: "Download limit reached",
  portalLimitBody: "All downloads for this order have been used. Please contact us for help.",
  portalReadyTitle: "Your file is ready",
  portalReadyBody: "Thank you! Your payment is approved.",
  portalNoFile: "The file is not available yet. Please try again shortly.",
  portalExpires: "Link valid until",
  portalDownloads: "Downloads used",
  portalOpen: "Open file",
  portalOpening: "Opening…",
  portalOpenNote: "Each time you open the file, one download is used.",
  portalDownload: "Download file",
  portalPreview: "Preview",
  portalOther: "Check another order",
  portalHello: "Order for",

  adminTitle: "Admin",
  adminSignInTitle: "Admin sign in",
  adminSignInIntro: "Only the store owner can open this page.",
  email: "Email",
  password: "Password",
  signIn: "Sign in",
  signUp: "Create admin account",
  signOut: "Sign out",
  haveAccount: "Already have an account? Sign in",
  noAccount: "First time? Create the admin account",
  forgot: "Forgot password?",
  forgotSend: "Send reset link",
  forgotSent: "If that email has an account, a reset link is on its way.",
  backToSignIn: "Back to sign in",
  checkEmail: "Check your email and open the confirmation link, then sign in here.",
  passwordShort: "The password must be at least 8 characters.",
  notAdminTitle: "No admin access",
  notAdminBody: "This account is not the store admin.",
  resetTitle: "Set a new password",
  resetNew: "New password",
  resetSave: "Save password",
  resetDone: "Password updated. You can sign in now.",
  resetInvalid: "This reset link is not valid or has expired. Request a new one.",

  ordersTitle: "Orders",
  filterAll: "All",
  noOrders: "No orders here yet.",
  viewSlip: "View slip",
  slipTitle: "Payment slip",
  approve: "Approve",
  reject: "Reject",
  approvedToast: "Order approved. Send the access link to the customer.",
  rejectedToast: "Order rejected.",
  accessLink: "Customer access link",
  copyLink: "Copy link",
  linkCopied: "Link copied",
  emailLink: "Email link to customer",
  submitted: "Submitted",
  loading: "Loading…",

  productFileTitle: "Product file",
  productFileIntro: "This is the file approved customers download. Up to 50 MB.",
  productFileNone: "No file uploaded yet. Customers cannot download until you add one.",
  productFileUpload: "Upload file",
  productFileReplace: "Replace file",
  productFileUploading: "Uploading…",
  productFileSaved: "Product file saved.",
  productFileTooBig: "The file must be smaller than 50 MB.",

  mailSubject: "Your ChemPath A/L download is ready",
  mailBody:
    "Hello {name},\n\nYour payment for order {code} is approved. Open your private link to get your file:\n{link}\n\nThe link is valid for 7 days and allows 5 downloads.\n\nThank you,\nChemPath A/L",

  footer: "Secure manual bank transfer. Files are released after payment approval.",
} as const;

export type TKey = keyof typeof en;

const si: Record<TKey, string> = {
  brand: "ChemPath A/L",
  navStore: "වෙළඳසැල",
  navDownload: "මගේ බාගැනීම",
  navAdmin: "පරිපාලක",
  langLabel: "භාෂාව",

  heroBadge: "ඩිජිටල් බාගැනීම",
  heroTitle: "උසස් පෙළ රසායන විද්‍යාවට A සාමාර්ථයක් කරා ඔබේ මග",
  heroSubtitle:
    "බැංකු මාරුවකින් ගෙවා, රිසිට්පත උඩුගත කරන්න. ගෙවීම තහවුරු කළ විගස ඔබේ ගොනුව ලබාගන්න.",
  step1: "අපගේ බැංකු ගිණුමට මුදල මාරු කරන්න",
  step2: "ඔබේ විස්තර සමඟ ගෙවීම් රිසිට්පත උඩුගත කරන්න",
  step3: "ගෙවීම අනුමත වූ පසු ගොනුව බාගන්න",

  productFormat: "ආකෘතිය",
  productPrice: "මිල",
  productInstant: "අනුමැතියෙන් පසු බාගැනීමේ ප්‍රවේශය",
  viewBank: "බැංකු විස්තර බලන්න",

  bankTitle: "බැංකු මාරු විස්තර",
  bankIntro: "නියමිත මුදල මෙම ගිණුමට මාරු කර, ඉන්පසු ඔබේ රිසිට්පත උඩුගත කරන්න.",
  bankName: "බැංකුව",
  bankBranch: "ශාඛාව",
  bankAccountName: "ගිණුම් හිමියාගේ නම",
  bankAccountNumber: "ගිණුම් අංකය",
  bankAmount: "ගෙවිය යුතු මුදල",
  copyNumber: "ගිණුම් අංකය පිටපත් කරන්න",
  copyAll: "සියලු විස්තර පිටපත් කරන්න",
  proceedUpload: "රිසිට්පත උඩුගත කරන්න",
  copiedNumber: "ගිණුම් අංකය පිටපත් විය",
  copiedAll: "බැංකු විස්තර පිටපත් විය",
  copyFailed: "පිටපත් කළ නොහැකි විය. කරුණාකර අතින් පිටපත් කරගන්න.",

  formTitle: "ඔබේ ඇණවුම යොමු කරන්න",
  formIntro: "දැනටමත් ගෙවා තිබේද? මෙය පුරවා රිසිට්පත අමුණන්න.",
  fullName: "සම්පූර්ණ නම",
  fullNamePh: "උදා: නිමල් පෙරේරා",
  gmail: "Gmail ලිපිනය",
  gmailPh: "yourname@gmail.com",
  reference: "බැංකු යොමු අංකය",
  referencePh: "රිසිට්පතේ ඇති යොමු අංකය",
  slip: "ගෙවීම් රිසිට්පත",
  slipHint: "JPG, PNG හෝ PDF, උපරිම 5 MB",
  slipChoose: "රිසිට්පත තේරීමට මෙතන ඔබන්න",
  slipRemove: "ඉවත් කරන්න",
  submit: "ඇණවුම යොමු කරන්න",
  submitting: "යොමු කරමින්…",

  errName: "කරුණාකර ඔබේ සම්පූර්ණ නම ඇතුළත් කරන්න.",
  errGmail: "කරුණාකර වලංගු Gmail ලිපිනයක් ඇතුළත් කරන්න (@gmail.com වලින් අවසන් විය යුතුය).",
  errReference: "කරුණාකර බැංකු යොමු අංකය ඇතුළත් කරන්න.",
  errSlip: "කරුණාකර ගෙවීම් රිසිට්පත අමුණන්න.",
  errSlipType: "රිසිට්පත JPG, PNG හෝ PDF ගොනුවක් විය යුතුය.",
  errSlipSize: "රිසිට්පත 5 MB ට වඩා කුඩා විය යුතුය.",
  errGeneric: "යම් දෝෂයක් සිදු විය. කරුණාකර නැවත උත්සාහ කරන්න.",

  doneTitle: "ඇණවුම ලැබුණි",
  doneBody:
    "අපි ඔබේ ගෙවීම පරීක්ෂා කරමින් සිටිමු. එය අනුමත වූ පසු ඔබේ පුද්ගලික බාගැනීම් සබැඳිය ඔබේ Gmail වෙත එවන්නෙමු. ඔබේ Gmail සහ ඇණවුම් අංකය යොදා ඕනෑම වේලාවක මෙහිදී ඇණවුම පරීක්ෂා කළ හැක.",
  doneOrderId: "ඔබේ ඇණවුම් අංකය",
  doneKeep: "මෙම ඇණවුම් අංකය සුරක්ෂිතව තබාගන්න. ඇණවුම පරීක්ෂා කිරීමට එය අවශ්‍ය වේ.",
  doneStatus: "තත්ත්වය",
  doneCheck: "මගේ ඇණවුම පරීක්ෂා කරන්න",
  doneAnother: "තවත් ඇණවුමක් යොමු කරන්න",
  copy: "පිටපත් කරන්න",
  copied: "පිටපත් විය",

  statusPENDING: "අනුමැතිය බලාපොරොත්තුවෙන්",
  statusAPPROVED: "අනුමතයි",
  statusREJECTED: "ප්‍රතික්ෂේපිතයි",

  portalTitle: "ඔබේ බාගැනීම",
  portalIntro:
    "ඇණවුම පරීක්ෂා කර ගොනුව ලබාගැනීමට, ඔබ භාවිත කළ Gmail ලිපිනය සහ ඇණවුම් අංකය ඇතුළත් කරන්න.",
  orderId: "ඇණවුම් අංකය",
  orderIdPh: "CP-XXXXXXXX",
  portalCheck: "ඇණවුම පරීක්ෂා කරන්න",
  portalChecking: "පරීක්ෂා කරමින්…",
  portalNotFound:
    "එම විස්තර සහිත ඇණවුමක් හමු නොවීය. ඔබේ Gmail සහ ඇණවුම් අංකය නැවත පරීක්ෂා කරන්න.",
  portalBadLink:
    "මෙම බාගැනීම් සබැඳිය වලංගු නැත. ඔබේ Gmail සහ ඇණවුම් අංකය යොදා ඇණවුම පරීක්ෂා කරන්න.",
  portalPendingTitle: "ගෙවීම පරීක්ෂා කරමින් පවතී",
  portalPendingBody:
    "ඔබේ ඇණවුම තවමත් අනුමත වී නැත. ගෙවීම අනුමත කළ පසුව පමණක් ගොනුව විවෘත වේ. කරුණාකර පසුව නැවත පරීක්ෂා කරන්න.",
  portalRejectedTitle: "ඇණවුම අනුමත නොවීය",
  portalRejectedBody:
    "මෙම ගෙවීම තහවුරු කළ නොහැකි වූ බැවින් ගොනුව ලබාගත නොහැක. මෙය වැරදීමක් යැයි සිතන්නේ නම් අප හා සම්බන්ධ වන්න.",
  portalExpiredTitle: "සබැඳිය කල් ඉකුත් වී ඇත",
  portalExpiredBody: "මෙම බාගැනීම් සබැඳියේ වලංගු කාලය අවසන් වී ඇත. උදව් සඳහා අප හා සම්බන්ධ වන්න.",
  portalLimitTitle: "බාගැනීම් සීමාව අවසන්",
  portalLimitBody: "මෙම ඇණවුමට අදාළ සියලු බාගැනීම් භාවිත කර ඇත. උදව් සඳහා අප හා සම්බන්ධ වන්න.",
  portalReadyTitle: "ඔබේ ගොනුව සූදානම්",
  portalReadyBody: "ස්තූතියි! ඔබේ ගෙවීම අනුමත විය.",
  portalNoFile: "ගොනුව තවම ලබාගත නොහැක. කරුණාකර ටික වේලාවකින් නැවත උත්සාහ කරන්න.",
  portalExpires: "සබැඳිය වලංගු වන දිනය",
  portalDownloads: "භාවිත කළ බාගැනීම්",
  portalOpen: "ගොනුව විවෘත කරන්න",
  portalOpening: "විවෘත කරමින්…",
  portalOpenNote: "ගොනුව විවෘත කරන සෑම වරකම එක් බාගැනීමක් භාවිත වේ.",
  portalDownload: "ගොනුව බාගන්න",
  portalPreview: "පෙරදසුන",
  portalOther: "වෙනත් ඇණවුමක් පරීක්ෂා කරන්න",
  portalHello: "ඇණවුම් හිමියා",

  adminTitle: "පරිපාලක",
  adminSignInTitle: "පරිපාලක පිවිසුම",
  adminSignInIntro: "මෙම පිටුව විවෘත කළ හැක්කේ වෙළඳසැල් හිමියාට පමණි.",
  email: "ඊමේල්",
  password: "මුරපදය",
  signIn: "පිවිසෙන්න",
  signUp: "පරිපාලක ගිණුම සාදන්න",
  signOut: "ඉවත් වන්න",
  haveAccount: "දැනටමත් ගිණුමක් තිබේද? පිවිසෙන්න",
  noAccount: "පළමු වතාවද? පරිපාලක ගිණුම සාදන්න",
  forgot: "මුරපදය අමතකද?",
  forgotSend: "යළි සැකසීමේ සබැඳිය යවන්න",
  forgotSent: "එම ඊමේල් ලිපිනයට ගිණුමක් තිබේ නම්, යළි සැකසීමේ සබැඳියක් එවනු ලැබේ.",
  backToSignIn: "පිවිසුමට ආපසු",
  checkEmail: "ඔබේ ඊමේල් බලා තහවුරු කිරීමේ සබැඳිය විවෘත කර, ඉන්පසු මෙහි පිවිසෙන්න.",
  passwordShort: "මුරපදය අවම වශයෙන් අකුරු 8ක් විය යුතුය.",
  notAdminTitle: "පරිපාලක ප්‍රවේශය නැත",
  notAdminBody: "මෙම ගිණුම වෙළඳසැලේ පරිපාලක ගිණුම නොවේ.",
  resetTitle: "නව මුරපදයක් සකසන්න",
  resetNew: "නව මුරපදය",
  resetSave: "මුරපදය සුරකින්න",
  resetDone: "මුරපදය යාවත්කාලීන විය. දැන් පිවිසිය හැක.",
  resetInvalid: "මෙම සබැඳිය වලංගු නැත හෝ කල් ඉකුත් වී ඇත. නව සබැඳියක් ඉල්ලන්න.",

  ordersTitle: "ඇණවුම්",
  filterAll: "සියල්ල",
  noOrders: "මෙහි තවම ඇණවුම් නැත.",
  viewSlip: "රිසිට්පත බලන්න",
  slipTitle: "ගෙවීම් රිසිට්පත",
  approve: "අනුමත කරන්න",
  reject: "ප්‍රතික්ෂේප කරන්න",
  approvedToast: "ඇණවුම අනුමත විය. ප්‍රවේශ සබැඳිය ගනුදෙනුකරුට යවන්න.",
  rejectedToast: "ඇණවුම ප්‍රතික්ෂේප විය.",
  accessLink: "ගනුදෙනුකරුගේ ප්‍රවේශ සබැඳිය",
  copyLink: "සබැඳිය පිටපත් කරන්න",
  linkCopied: "සබැඳිය පිටපත් විය",
  emailLink: "සබැඳිය ගනුදෙනුකරුට ඊමේල් කරන්න",
  submitted: "යොමු කළ දිනය",
  loading: "පූරණය වෙමින්…",

  productFileTitle: "නිෂ්පාදන ගොනුව",
  productFileIntro: "අනුමත ගනුදෙනුකරුවන් බාගන්නේ මෙම ගොනුවයි. උපරිම 50 MB.",
  productFileNone: "තවම ගොනුවක් උඩුගත කර නැත. ගොනුවක් එක් කරන තුරු ගනුදෙනුකරුවන්ට බාගත නොහැක.",
  productFileUpload: "ගොනුව උඩුගත කරන්න",
  productFileReplace: "ගොනුව මාරු කරන්න",
  productFileUploading: "උඩුගත කරමින්…",
  productFileSaved: "නිෂ්පාදන ගොනුව සුරැකිණි.",
  productFileTooBig: "ගොනුව 50 MB ට වඩා කුඩා විය යුතුය.",

  mailSubject: "ඔබේ ChemPath A/L බාගැනීම සූදානම්",
  mailBody:
    "ආයුබෝවන් {name},\n\nඇණවුම් අංක {code} සඳහා ඔබේ ගෙවීම අනුමත විය. ගොනුව ලබාගැනීමට ඔබේ පුද්ගලික සබැඳිය විවෘත කරන්න:\n{link}\n\nසබැඳිය දින 7ක් වලංගු වන අතර බාගැනීම් 5කට ඉඩ ලබා දේ.\n\nස්තූතියි,\nChemPath A/L",

  footer: "ආරක්ෂිත බැංකු මාරු ගෙවීම්. ගෙවීම අනුමත වූ පසු ගොනු නිකුත් කෙරේ.",
};

export type Lang = "en" | "si";
const DICTS: Record<Lang, Record<TKey, string>> = { en, si };
const STORAGE_KEY = "chempath-lang";

export function translate(lang: Lang, key: TKey, vars?: Record<string, string>): string {
  let text: string = DICTS[lang][key];
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, value);
    }
  }
  return text;
}

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TKey, vars?: Record<string, string>) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  // Sinhala is the default; the saved choice is read after the page loads.
  const [lang, setLangState] = useState<Lang>("si");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "si") setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const value = useMemo<I18nValue>(
    () => ({ lang, setLang, t: (key, vars) => translate(lang, key, vars) }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
