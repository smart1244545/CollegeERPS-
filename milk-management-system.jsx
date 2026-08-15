import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  Milk, Users, ClipboardList, IndianRupee, BarChart3, Wallet,
  Plus, Search, Phone, Sun, Moon, Printer, Trash2, X, ChevronRight,
  LogOut, ShieldCheck, ArrowLeft, Loader2, Check, XCircle, Clock,
  Landmark, User, Home, Receipt, ArrowDownLeft, ArrowUpRight, Edit2,
  Building2, CreditCard, Lock, AlertCircle, Bell, Award, MapPin,
  Activity, Settings, ChevronDown, Sparkles, CheckCircle2, Info, Eye, PieChart, Menu, CalendarDays, Globe2, WifiOff
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  LineChart, Line
} from "recharts";

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */
const uid = () => Math.random().toString(36).slice(2, 10);
const todayISO = () => new Date().toISOString().slice(0, 10);
const nowShift = () => (new Date().getHours() < 13 ? "morning" : "evening");
const fmtDate = (iso) =>
  new Date(iso + "T00:00:00").toLocaleDateString("mr-IN", { day: "2-digit", month: "short", year: "numeric" });
const fmtDateTime = (ts) =>
  new Date(ts).toLocaleString("mr-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const maskAadhar = (a) => (a && a.length >= 4 ? "XXXX XXXX " + a.slice(-4) : "—");
const maskAcc = (a) => (a && a.length >= 4 ? "XXXX XXXX " + a.slice(-4) : "—");
const genTxnId = (prefix) => `${prefix}${Date.now().toString().slice(-8)}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
const genUTR = () => Math.floor(100000000000 + Math.random() * 899999999999).toString();
const addDaysISO = (iso, days) => {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

/* ------------------------------------------------------------------ */
/*  Language / i18n — covers navigation, auth screens, and common UI   */
/* ------------------------------------------------------------------ */
const APP_LANGS = [
  { code: "mr", label: "मराठी" },
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
];
const STR = {
  appTitle: { mr: "Milk Management System", en: "Milk Management System", hi: "Milk Management System" },
  tagline: { mr: "गाव ते हिशोब, एका ठिकाणी", en: "From village to ledger, in one place", hi: "गाँव से हिसाब तक, एक ही जगह" },
  companyPanel: { mr: "कंपनी पॅनल", en: "Company Panel", hi: "कंपनी पैनल" },
  companyDesc: { mr: "सॉफ्टवेअर विक्रेता — डेअरी नोंदणी", en: "Software provider — dairy onboarding", hi: "सॉफ्टवेयर प्रदाता — डेयरी पंजीकरण" },
  dairyOwner: { mr: "दूध डेअरी वाला", en: "Dairy Owner", hi: "दूध डेयरी मालिक" },
  dairyOwnerDesc: { mr: "Admin पॅनल — मोबाईल + PIN लॉगिन", en: "Admin panel — mobile + PIN login", hi: "एडमिन पैनल — मोबाइल + PIN लॉगिन" },
  customerLogin: { mr: "कस्टमर लॉगिन", en: "Customer Login", hi: "कस्टमर लॉगिन" },
  customerLoginDesc: { mr: "रजिस्टर्ड मोबाईल नंबरने", en: "With your registered mobile number", hi: "पंजीकृत मोबाइल नंबर से" },
  demoNote: {
    mr: "हे डेमो प्रोटोटाइप आहे. डेटा या आर्टिफॅक्टच्या सर्व वापरकर्त्यांना दिसू शकतो — खरी आधार/बँक माहिती टाकू नका. विथड्रॉवल खऱ्या बँकेत जात नाही, फक्त तसा फ्लो दाखवला आहे.",
    en: "This is a demo prototype. Data may be visible to all users of this artifact — do not enter real Aadhaar/bank details. Withdrawals do not actually reach a bank — only the flow is simulated.",
    hi: "यह एक डेमो प्रोटोटाइप है। डेटा इस आर्टिफैक्ट के सभी उपयोगकर्ताओं को दिख सकता है — असली आधार/बैंक जानकारी न डालें। विदड्रॉवल असली बैंक में नहीं जाता, केवल प्रक्रिया दिखाई गई है।",
  },
  language: { mr: "भाषा", en: "Language", hi: "भाषा" },
  dashboard: { mr: "डॅशबोर्ड", en: "Dashboard", hi: "डैशबोर्ड" },
  customers: { mr: "कस्टमर", en: "Customers", hi: "कस्टमर" },
  milkEntry: { mr: "मिल्क एन्ट्री", en: "Milk Entry", hi: "मिल्क एंट्री" },
  payments: { mr: "पेमेंट", en: "Payments", hi: "पेमेंट" },
  more: { mr: "अधिक", en: "More", hi: "अधिक" },
  home: { mr: "होम", en: "Home", hi: "होम" },
  transactions: { mr: "ट्रान्झॅक्शन", en: "Transactions", hi: "ट्रांज़ेक्शन" },
  complaint: { mr: "तक्रार", en: "Complaint", hi: "शिकायत" },
  aiAdvice: { mr: "AI सल्ला", en: "AI Advice", hi: "AI सलाह" },
  save: { mr: "जतन करा", en: "Save", hi: "सेव करें" },
  cancel: { mr: "रद्द करा", en: "Cancel", hi: "रद्द करें" },
  edit: { mr: "एडिट", en: "Edit", hi: "एडिट" },
  delete: { mr: "काढा", en: "Delete", hi: "हटाएं" },
  search: { mr: "शोधा", en: "Search", hi: "खोजें" },
  back: { mr: "मागे", en: "Back", hi: "वापस" },
  ok: { mr: "ठीक आहे", en: "OK", hi: "ठीक है" },
  walletBalance: { mr: "वॉलेट बॅलन्स", en: "Wallet Balance", hi: "वॉलेट बैलेंस" },
  adminPanel: { mr: "Admin पॅनल", en: "Admin Panel", hi: "एडमिन पैनल" },
  loginAsDairy: { mr: "दूध डेअरी वाला लॉगिन", en: "Dairy Owner Login", hi: "डेयरी मालिक लॉगिन" },
  regMobilePrompt: { mr: "कंपनीकडे नोंदणीकृत मोबाईल नंबर टाका", en: "Enter your mobile number registered with the company", hi: "कंपनी में पंजीकृत मोबाइल नंबर डालें" },
  proceed: { mr: "पुढे जा", en: "Proceed", hi: "आगे बढ़ें" },
  loginBtn: { mr: "लॉगिन करा", en: "Log in", hi: "लॉगिन करें" },
  enterPin: { mr: "कंपनीने दिलेला ४ अंकी PIN टाका", en: "Enter the 4-digit PIN given by the company", hi: "कंपनी द्वारा दिया गया ४ अंकों का PIN डालें" },
  notRegistered: { mr: "अजून नोंदणी नाही? कंपनी पॅनलमधून तुमची डेअरी नोंदणी करा.", en: "Not registered yet? Register your dairy from the Company Panel.", hi: "अभी पंजीकरण नहीं है? कंपनी पैनल से अपनी डेयरी पंजीकृत करें।" },
  customerLoginTitle: { mr: "कस्टमर लॉगिन", en: "Customer Login", hi: "कस्टमर लॉगिन" },
  enterRegMobile: { mr: "डेअरीत नोंदणी केलेला मोबाईल नंबर टाका", en: "Enter the mobile number registered at the dairy", hi: "डेयरी में पंजीकृत मोबाइल नंबर डालें" },
};
function useLang(lang) {
  return (key) => (STR[key] ? (STR[key][lang] || STR[key].mr) : key);
}

async function sGet(key, fallback) {
  try { const r = await window.storage.get(key, true); return r ? JSON.parse(r.value) : fallback; }
  catch { return fallback; }
}
async function sSet(key, value) {
  try { await window.storage.set(key, JSON.stringify(value), true); } catch {}
}

const REASONS_CREDIT = ["आगाऊ रक्कम (Advance)", "बोनस", "इतर जमा"];
const REASONS_DEBIT = ["खाद्य खरेदी (Feed)", "औषध खर्च", "उचल रक्कम", "इतर वजावट"];

/* ------------------------------------------------------------------ */
/*  Customer-panel translations (mr / en / hi)                         */
/* ------------------------------------------------------------------ */
const CUSTOMER_T = {
  mr: {
    home: "होम", milkEntry: "मिल्क एन्ट्री", transactions: "ट्रान्झॅक्शन", complaint: "तक्रार", aiAdvice: "AI सल्ला",
    walletBalance: "वॉलेट बॅलन्स", todayMilk: "आजचे दूध", totalLiters: "एकूण लिटर", todayAmount: "आजची रक्कम",
    morning: "सकाळ", evening: "संध्याकाळ", notGiven: "अजून दूध टाकले नाही",
    myEntries: "माझ्या मिल्क एन्ट्रीज (पावती)", noEntries: "अजून एन्ट्री नाही", edited: "सुधारित",
    editedNote: "ही एन्ट्री डेअरीने सुधारली आहे — बदल पाहण्यासाठी टॅप करा",
    qualityTrend: "दूध क्वालिटी ट्रेंड (फॅट %)", average: "सरासरी",
    withdraw: "बँकेत विथड्रॉ करा", transactionHistory: "व्यवहार इतिहास", noTransactions: "अजून व्यवहार नाही",
    newComplaint: "नवीन तक्रार करा", myComplaints: "माझ्या तक्रारी", noComplaints: "अजून कोणतीही तक्रार नाही",
    profile: "प्रोफाइल", language: "भाषा", close: "बंद करा", loginTitle: "कस्टमर लॉगिन",
    loginSub: "डेअरीत नोंदणी केलेला मोबाईल नंबर टाका", login: "लॉगिन करा", back: "मागे",
    name: "नाव", mobile: "मोबाईल", customerId: "कस्टमर ID", dairy: "डेअरी", milkType: "दूध प्रकार",
    notifSettings: "नोटिफिकेशन सेटिंग्ज", logout: "लॉगआऊट",
  },
  en: {
    home: "Home", milkEntry: "Milk Entry", transactions: "Transactions", complaint: "Complaint", aiAdvice: "AI Advice",
    walletBalance: "Wallet Balance", todayMilk: "Today's Milk", totalLiters: "Total Liters", todayAmount: "Today's Amount",
    morning: "Morning", evening: "Evening", notGiven: "No milk given yet",
    myEntries: "My Milk Entries (Receipts)", noEntries: "No entries yet", edited: "Edited",
    editedNote: "This entry was corrected by the dairy — tap to see the change",
    qualityTrend: "Milk Quality Trend (Fat %)", average: "Average",
    withdraw: "Withdraw to Bank", transactionHistory: "Transaction History", noTransactions: "No transactions yet",
    newComplaint: "Raise New Complaint", myComplaints: "My Complaints", noComplaints: "No complaints yet",
    profile: "Profile", language: "Language", close: "Close", loginTitle: "Customer Login",
    loginSub: "Enter your mobile number registered with the dairy", login: "Login", back: "Back",
    name: "Name", mobile: "Mobile", customerId: "Customer ID", dairy: "Dairy", milkType: "Milk Type",
    notifSettings: "Notification Settings", logout: "Logout",
  },
  hi: {
    home: "होम", milkEntry: "मिल्क एंट्री", transactions: "ट्रांज़ैक्शन", complaint: "शिकायत", aiAdvice: "AI सलाह",
    walletBalance: "वॉलेट बैलेंस", todayMilk: "आज का दूध", totalLiters: "कुल लीटर", todayAmount: "आज की राशि",
    morning: "सुबह", evening: "शाम", notGiven: "अभी तक दूध नहीं दिया",
    myEntries: "मेरी मिल्क एंट्रीज़ (रसीद)", noEntries: "अभी कोई एंट्री नहीं", edited: "संशोधित",
    editedNote: "इस एंट्री को डेयरी ने सुधारा है — बदलाव देखने के लिए टैप करें",
    qualityTrend: "दूध गुणवत्ता ट्रेंड (फैट %)", average: "औसत",
    withdraw: "बैंक में विड्रॉ करें", transactionHistory: "लेनदेन इतिहास", noTransactions: "अभी कोई लेनदेन नहीं",
    newComplaint: "नई शिकायत दर्ज करें", myComplaints: "मेरी शिकायतें", noComplaints: "अभी कोई शिकायत नहीं",
    profile: "प्रोफाइल", language: "भाषा", close: "बंद करें", loginTitle: "कस्टमर लॉगिन",
    loginSub: "डेयरी में पंजीकृत मोबाइल नंबर डालें", login: "लॉगिन करें", back: "वापस",
    name: "नाम", mobile: "मोबाइल", customerId: "कस्टमर ID", dairy: "डेयरी", milkType: "दूध प्रकार",
    notifSettings: "नोटिफिकेशन सेटिंग्स", logout: "लॉगआउट",
  },
};

/* ------------------------------------------------------------------ */
/*  Palette / global style                                             */
/* ------------------------------------------------------------------ */
const P = {
  bg: "#F5F6F1", card: "#FFFFFF",
  primary: "#173622", primaryDark: "#0D2116", primaryGlow: "#2C5940",
  accent: "#B87F22", accentDark: "#96661A", accentSoft: "#F3E3C4",
  wallet: "#0C5F4F", walletDark: "#083F34", walletSoft: "#DCEFE9",
  steel: "#254E6F",
  text: "#1B1F16", subtext: "#6E7568", border: "#E3DFD1",
  danger: "#A93A24", dangerSoft: "#F6E1DB",
  morning: "#E6A93B", evening: "#3E5C8A",
  warn: "#A87608", warnSoft: "#FBF0DA",
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Poppins:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap');
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  body,html{margin:0;padding:0;}
  .spin{animation:spin 1s linear infinite;}
  @keyframes spin{to{transform:rotate(360deg);}}
  @keyframes slideUp{from{transform:translateY(24px) scale(0.98);opacity:0;}to{transform:translateY(0) scale(1);opacity:1;}}
  @keyframes splashPop{from{transform:scale(0.6);opacity:0;}to{transform:scale(1);opacity:1;}}
  @keyframes fadeIn{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:translateY(0);}}
  @keyframes toastIn{from{transform:translate(-50%,12px) scale(0.96);opacity:0;}to{transform:translate(-50%,0) scale(1);opacity:1;}}
  @keyframes popIn{from{transform:scale(0.9);opacity:0;}to{transform:scale(1);opacity:1;}}
  @keyframes sheen{0%{background-position:-200% 0;}100%{background-position:200% 0;}}
  @keyframes bellRing{0%,100%{transform:rotate(0);}20%{transform:rotate(-12deg);}40%{transform:rotate(10deg);}60%{transform:rotate(-8deg);}80%{transform:rotate(6deg);}}
  ::-webkit-scrollbar{width:6px;height:6px;}
  ::-webkit-scrollbar-thumb{background:#D8D2C0;border-radius:4px;}
  button{font-family:inherit;cursor:pointer;transition:transform 0.12s cubic-bezier(.4,0,.2,1),box-shadow 0.12s ease,opacity 0.12s ease;}
  button:active{transform:scale(0.96);}
  button:disabled{cursor:default;}
  button:disabled:active{transform:none;}
  input,select,textarea{font-family:inherit;transition:border-color 0.15s ease,box-shadow 0.15s ease;}
  input:focus,select:focus,textarea:focus{outline:none;border-color:${P.primaryGlow};box-shadow:0 0 0 3px rgba(23,54,34,0.1);}
`;

const St = {
  shell: {
    minHeight: "100vh", background: P.bg, color: P.text,
    fontFamily: "'Poppins','Noto Sans Devanagari',sans-serif",
    maxWidth: 480, margin: "0 auto", display: "flex", flexDirection: "column",
    position: "relative", boxShadow: "0 0 40px rgba(0,0,0,0.06)",
  },
  main: { flex: 1, overflowY: "auto", padding: "16px 16px 90px" },
  primaryBtn: {
    background: `linear-gradient(160deg, ${P.primaryGlow}, ${P.primary})`, color: "#fff", border: "none", borderRadius: 12,
    padding: "13px 16px", fontWeight: 600, fontSize: 14, display: "flex",
    alignItems: "center", justifyContent: "center", gap: 6,
    boxShadow: "0 3px 10px rgba(23,54,34,0.28), inset 0 1px 0 rgba(255,255,255,0.12)",
  },
  secondaryBtn: {
    background: "#fff", color: P.text, border: `1.5px solid ${P.border}`,
    borderRadius: 12, padding: "13px 16px", fontWeight: 600, fontSize: 14,
    boxShadow: "0 1px 3px rgba(30,40,25,0.05)",
  },
  input: {
    width: "100%", padding: "11px 12px", borderRadius: 11, border: `1px solid ${P.border}`,
    fontSize: 13.5, background: "#fff", color: P.text,
  },
  iconBtnGhost: {
    background: "transparent", border: "none", padding: 6, display: "flex",
    alignItems: "center", justifyContent: "center", color: P.subtext,
  },
  row: { display: "flex", alignItems: "center", gap: 10, padding: "9px 4px", borderBottom: `1px solid ${P.border}` },
  modalOverlay: {
    position: "fixed", inset: 0, background: "rgba(13,15,10,0.55)", backdropFilter: "blur(3px)", WebkitBackdropFilter: "blur(3px)", display: "flex",
    alignItems: "flex-end", justifyContent: "center", zIndex: 60,
  },
  modalCard: {
    background: "#fff", borderRadius: "22px 22px 0 0", padding: 20, width: "100%",
    maxWidth: 480, maxHeight: "90vh", overflowY: "auto", animation: "slideUp 0.3s cubic-bezier(.22,1,.36,1)",
    boxShadow: "0 -12px 40px rgba(0,0,0,0.18)",
  },
};

/* ------------------------------------------------------------------ */
/*  Root                                                                */
/* ------------------------------------------------------------------ */
export default function App() {
  const [booted, setBooted] = useState(false);
  const [screen, setScreen] = useState("landing"); // landing | company | admin | customer
  const [customers, setCustomers] = useState([]);
  const [entries, setEntries] = useState([]);
  const [txns, setTxns] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [notices, setNotices] = useState([]);
  const [rates, setRates] = useState({ fatRate: 7, snfRate: 4 });
  const [adminPin, setAdminPin] = useState(null);
  const [dairyName, setDairyName] = useState("श्री दूध डेअरी");
  const [dairyAddress, setDairyAddress] = useState("");
  const [dairyDirectory, setDairyDirectory] = useState([]);
  const [companyPin, setCompanyPin] = useState(null);
  const [companyAccessDairy, setCompanyAccessDairy] = useState(null);
  const [lang, setLang] = useState("mr");
  const [showSplash, setShowSplash] = useState(true);
  const [toast, setToast] = useState(null);
  const [isOnline, setIsOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);
  const t = useLang(lang);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type, key: uid() });
  }, []);

  useEffect(() => {
    (async () => {
      const [c, e, tx, tk, nt, r, pin, dn, addr, dd, cpin, lg] = await Promise.all([
        sGet("mms:customers", []), sGet("mms:entries", []), sGet("mms:txns", []), sGet("mms:tickets", []), sGet("mms:notices", []),
        sGet("mms:rates", { fatRate: 7, snfRate: 4 }), sGet("mms:pin", null),
        sGet("mms:dairyName", "श्री दूध डेअरी"), sGet("mms:dairyAddress", ""),
        sGet("mms:dairyDirectory", []), sGet("mms:companyPin", null), sGet("mms:lang", "mr"),
      ]);
      setCustomers(c); setEntries(e); setTxns(tx); setTickets(tk); setNotices(nt); setRates(r); setAdminPin(pin); setDairyName(dn);
      setDairyAddress(addr); setDairyDirectory(dd); setCompanyPin(cpin); setLang(lg);
      setBooted(true);
      setTimeout(() => setShowSplash(false), 1100);
    })();
  }, []);

  useEffect(() => { if (booted) sSet("mms:lang", lang); }, [lang, booted]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => { if (booted) sSet("mms:customers", customers); }, [customers, booted]);
  useEffect(() => { if (booted) sSet("mms:entries", entries); }, [entries, booted]);
  useEffect(() => { if (booted) sSet("mms:txns", txns); }, [txns, booted]);
  useEffect(() => { if (booted) sSet("mms:tickets", tickets); }, [tickets, booted]);
  useEffect(() => { if (booted) sSet("mms:notices", notices); }, [notices, booted]);
  useEffect(() => { if (booted) sSet("mms:rates", rates); }, [rates, booted]);
  useEffect(() => { if (booted && adminPin) sSet("mms:pin", adminPin); }, [adminPin, booted]);
  useEffect(() => { if (booted) sSet("mms:dairyDirectory", dairyDirectory); }, [dairyDirectory, booted]);
  useEffect(() => { if (booted && companyPin) sSet("mms:companyPin", companyPin); }, [companyPin, booted]);
  useEffect(() => { if (booted) sSet("mms:dairyName", dairyName); }, [dairyName, booted]);
  useEffect(() => { if (booted) sSet("mms:dairyAddress", dairyAddress); }, [dairyAddress, booted]);

  const walletOf = useCallback((customerId) => {
    return txns
      .filter((tx) => tx.customerId === customerId && tx.status !== "rejected")
      .reduce((sum, tx) => sum + (tx.type === "credit" ? tx.amount : -tx.amount), 0);
  }, [txns]);

  if (!booted || showSplash) {
    return (
      <div style={{
        ...St.shell, alignItems: "center", justifyContent: "center",
        background: `linear-gradient(160deg, ${P.primary}, ${P.primaryDark})`,
      }}>
        <style>{CSS}</style>
        <div style={{ animation: "splashPop 0.7s cubic-bezier(.34,1.56,.64,1)" }}>
          <div style={{
            width: 74, height: 74, borderRadius: 20, background: P.accent,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 10px 30px rgba(193,137,46,0.4)", margin: "0 auto 16px",
          }}>
            <Milk size={36} color="#fff" />
          </div>
        </div>
        <div style={{
          color: "#fff", fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 20,
          textAlign: "center", animation: "fadeIn 0.8s ease 0.2s both",
        }}>
          Milk Management System
        </div>
        <div style={{
          color: "rgba(255,255,255,0.5)", fontSize: 11.5, marginTop: 6,
          display: "flex", alignItems: "center", gap: 5, animation: "fadeIn 0.8s ease 0.4s both",
        }}>
          <Sparkles size={12} /> Professional Dairy Suite
        </div>
        {booted && (
          <div style={{ marginTop: 26 }}>
            <Loader2 className="spin" size={20} color="rgba(255,255,255,0.5)" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={St.shell}>
      <style>{CSS}</style>
      {screen === "landing" && <Landing dairyName={dairyName} onPick={setScreen} lang={lang} setLang={setLang} t={t} />}
      {screen === "company" && (
        <CompanyApp
          companyPin={companyPin} setCompanyPin={setCompanyPin}
          dairyDirectory={dairyDirectory} setDairyDirectory={setDairyDirectory}
          customers={customers} entries={entries} txns={txns}
          showToast={showToast}
          lang={lang} setLang={setLang} t={t}
          onLaunchDairy={(dairy) => { setCompanyAccessDairy(dairy); setScreen("admin"); }}
          onExit={() => setScreen("landing")}
        />
      )}
      {screen === "admin" && (
        <AdminApp
          dairyName={dairyName} setDairyName={setDairyName}
          dairyAddress={dairyAddress} setDairyAddress={setDairyAddress}
          adminPin={adminPin} setAdminPin={setAdminPin}
          dairyDirectory={dairyDirectory} setDairyDirectory={setDairyDirectory}
          companyAccessDairy={companyAccessDairy}
          onCompanyExit={() => { setCompanyAccessDairy(null); setScreen("company"); }}
          customers={customers} setCustomers={setCustomers}
          entries={entries} setEntries={setEntries}
          txns={txns} setTxns={setTxns}
          tickets={tickets} setTickets={setTickets}
          notices={notices} setNotices={setNotices}
          rates={rates} setRates={setRates}
          walletOf={walletOf}
          showToast={showToast}
          lang={lang} setLang={setLang} t={t}
          onExit={() => setScreen("landing")}
        />
      )}
      {screen === "customer" && (
        <CustomerApp
          dairyName={dairyName} dairyDirectory={dairyDirectory}
          customers={customers} entries={entries} txns={txns} setTxns={setTxns}
          tickets={tickets} setTickets={setTickets}
          notices={notices}
          walletOf={walletOf}
          showToast={showToast}
          onExit={() => setScreen("landing")}
        />
      )}
      {!isOnline && <OfflineBanner lang={lang} />}
      <ToastBanner toast={toast} />
    </div>
  );
}

function OfflineBanner({ lang }) {
  const msg = {
    mr: "इंटरनेट कनेक्शन नाही — डेटा सेव्ह होणार नाही, पुन्हा कनेक्ट झाल्यावर आपोआप सिंक होईल",
    en: "No internet connection — data won't save until you're back online",
    hi: "इंटरनेट कनेक्शन नहीं — डेटा तब तक सेव नहीं होगा जब तक आप फिर से ऑनलाइन नहीं होते",
  }[lang] || "इंटरनेट कनेक्शन नाही — डेटा सेव्ह होणार नाही";
  return (
    <div style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 200, maxWidth: 480, margin: "0 auto",
      background: P.danger, color: "#fff", padding: "9px 14px", display: "flex", alignItems: "center", gap: 8,
      fontSize: 12, fontWeight: 600, textAlign: "center", justifyContent: "center",
    }}>
      <WifiOff size={14} style={{ flexShrink: 0 }} />
      <span>{msg}</span>
    </div>
  );
}

function ToastBanner({ toast }) {
  if (!toast) return null;
  const isErr = toast.type === "error";
  return (
    <div key={toast.key} style={{
      position: "fixed", left: "50%", bottom: 96, transform: "translateX(-50%)",
      maxWidth: 420, width: "calc(100% - 32px)", zIndex: 100,
      background: isErr ? P.danger : P.primaryDark, color: "#fff",
      borderRadius: 13, padding: "12px 16px", display: "flex", alignItems: "center", gap: 9,
      boxShadow: "0 10px 30px rgba(0,0,0,0.25)", animation: "toastIn 0.3s ease",
      fontSize: 13, fontWeight: 500,
    }}>
      {isErr ? <XCircle size={16} color="#fff" style={{ flexShrink: 0 }} /> : <CheckCircle2 size={16} color="#8FD9BC" style={{ flexShrink: 0 }} />}
      {toast.message}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Landing                                                             */
/* ------------------------------------------------------------------ */
function Landing({ dairyName, onPick, lang, setLang, t }) {
  return (
    <div style={{
      minHeight: "100vh", background: P.primary, color: "#fff",
      display: "flex", flexDirection: "column", justifyContent: "center", padding: "36px 26px",
    }}>
      <div style={{ display: "flex", gap: 6, marginBottom: 22 }}>
        {APP_LANGS.map((l) => (
          <button
            key={l.code} onClick={() => setLang(l.code)}
            style={{
              padding: "5px 12px", borderRadius: 20, fontSize: 11.5, fontWeight: 600,
              border: lang === l.code ? "1.5px solid #fff" : "1.5px solid rgba(255,255,255,0.25)",
              background: lang === l.code ? "rgba(255,255,255,0.18)" : "transparent", color: "#fff",
            }}
          >
            {l.label}
          </button>
        ))}
      </div>

      <div style={{
        width: 62, height: 62, borderRadius: 17, background: P.accent,
        display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18,
      }}>
        <Milk size={30} color="#fff" />
      </div>
      <h1 style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 30, margin: "0 0 4px" }}>
        {t("appTitle")}
      </h1>
      <p style={{ color: "rgba(255,255,255,0.65)", margin: "0 0 40px", fontSize: 14 }}>{dairyName}</p>

      <button
        onClick={() => onPick("company")}
        style={{
          display: "flex", alignItems: "center", gap: 14, padding: "18px 18px", borderRadius: 16,
          background: "rgba(255,255,255,0.08)", border: "1.5px solid rgba(255,255,255,0.18)",
          color: "#fff", textAlign: "left", marginBottom: 12,
        }}
      >
        <div style={{ width: 42, height: 42, borderRadius: 12, background: P.steel, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Building2 size={21} color="#fff" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 15.5 }}>{t("companyPanel")}</div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)" }}>{t("companyDesc")}</div>
        </div>
        <ChevronRight size={18} color="rgba(255,255,255,0.6)" />
      </button>

      <button
        onClick={() => onPick("admin")}
        style={{
          display: "flex", alignItems: "center", gap: 14, padding: "18px 18px", borderRadius: 16,
          background: "rgba(255,255,255,0.08)", border: "1.5px solid rgba(255,255,255,0.18)",
          color: "#fff", textAlign: "left", marginBottom: 12,
        }}
      >
        <div style={{ width: 42, height: 42, borderRadius: 12, background: P.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ShieldCheck size={21} color="#fff" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 15.5 }}>{t("dairyOwner")}</div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)" }}>{t("dairyOwnerDesc")}</div>
        </div>
        <ChevronRight size={18} color="rgba(255,255,255,0.6)" />
      </button>

      <button
        onClick={() => onPick("customer")}
        style={{
          display: "flex", alignItems: "center", gap: 14, padding: "18px 18px", borderRadius: 16,
          background: "rgba(255,255,255,0.08)", border: "1.5px solid rgba(255,255,255,0.18)",
          color: "#fff", textAlign: "left",
        }}
      >
        <div style={{ width: 42, height: 42, borderRadius: 12, background: P.wallet, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <User size={21} color="#fff" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 15.5 }}>{t("customerLogin")}</div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)" }}>{t("customerLoginDesc")}</div>
        </div>
        <ChevronRight size={18} color="rgba(255,255,255,0.6)" />
      </button>

      <div style={{
        marginTop: 30, display: "flex", gap: 8, alignItems: "flex-start",
        background: "rgba(255,255,255,0.06)", borderRadius: 12, padding: 12,
      }}>
        <AlertCircle size={15} color="rgba(255,255,255,0.55)" style={{ flexShrink: 0, marginTop: 1 }} />
        <p style={{ fontSize: 11, color: "rgba(255,255,255,0.55)", margin: 0, lineHeight: 1.6 }}>
          {t("demoNote")}
        </p>
      </div>
    </div>
  );
}

/* ==================================================================== */
/*  ADMIN APP                                                            */
/* ==================================================================== */
function AdminApp({
  dairyName, setDairyName, dairyAddress, setDairyAddress, adminPin, setAdminPin,
  dairyDirectory, setDairyDirectory, companyAccessDairy, onCompanyExit, customers, setCustomers,
  entries, setEntries, txns, setTxns, tickets, setTickets, notices, setNotices, rates, setRates, walletOf, showToast, onExit,
  lang, setLang, t,
}) {
  const [authed, setAuthed] = useState(!!companyAccessDairy);
  const [currentDairyId, setCurrentDairyId] = useState(companyAccessDairy ? companyAccessDairy.id : null);
  const [tab, setTab] = useState("dashboard");
  const [showNotif, setShowNotif] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    if (companyAccessDairy) {
      setDairyName(companyAccessDairy.name);
      setDairyAddress(companyAccessDairy.address || "");
      setCurrentDairyId(companyAccessDairy.id);
      setAuthed(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyAccessDairy?.id]);

  const shift = nowShift();
  const today = todayISO();

  // Scope all operational data to the currently logged-in dairy (multi-tenant isolation)
  const dCustomers = useMemo(() => customers.filter((c) => c.dairyId === currentDairyId), [customers, currentDairyId]);
  const dEntries = useMemo(() => entries.filter((e) => e.dairyId === currentDairyId), [entries, currentDairyId]);
  const dTxns = useMemo(() => txns.filter((tx) => tx.dairyId === currentDairyId), [txns, currentDairyId]);
  const dTickets = useMemo(() => tickets.filter((t) => t.dairyId === currentDairyId), [tickets, currentDairyId]);
  const dNotices = useMemo(() => notices.filter((n) => n.dairyId === currentDairyId), [notices, currentDairyId]);

  const givenIds = new Set(dEntries.filter((e) => e.date === today && e.shift === shift).map((e) => e.customerId));
  const pendingCustomers = dCustomers.filter((c) => !givenIds.has(c.id));
  const pendingWithdrawals = dTxns.filter((tx) => tx.reason === "विथड्रॉवल" && tx.status === "pending");
  const processingWithdrawals = dTxns.filter((tx) => tx.reason === "विथड्रॉवल" && tx.status === "approved");
  const openTickets = dTickets.filter((t) => t.status !== "resolved");
  const notifCount = pendingWithdrawals.length + processingWithdrawals.length + openTickets.length + (pendingCustomers.length > 0 ? 1 : 0);

  if (!authed) {
    return (
      <DairyOwnerLogin
        dairyDirectory={dairyDirectory} setDairyDirectory={setDairyDirectory}
        onSuccess={(dairy) => {
          setDairyName(dairy.name);
          setDairyAddress(dairy.address || "");
          setCurrentDairyId(dairy.id);
          setAuthed(true);
        }}
        onExit={onExit}
      />
    );
  }

  return (
    <>
      {companyAccessDairy && (
        <div style={{
          background: P.steel, color: "#fff", fontSize: 11, fontWeight: 600, textAlign: "center",
          padding: "6px 10px", display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        }}>
          <Building2 size={12} /> कंपनी अ‍ॅक्सेस मोड — {companyAccessDairy.name} चा पॅनल पाहत आहात
        </div>
      )}
      <TopBar
        title={dairyName} subtitle={t("adminPanel")} verified
        onLogout={() => { setAuthed(false); companyAccessDairy ? onCompanyExit() : onExit(); }}
        extra={
          <>
            <TopBarIconBtn icon={Bell} badge={notifCount} onClick={() => setShowNotif(true)} />
            <TopBarIconBtn icon={Settings} onClick={() => setShowSettings(true)} />
          </>
        }
      />
      <main style={St.main}>
        {tab === "dashboard" && (
          <AdminDashboard customers={dCustomers} entries={dEntries} txns={dTxns} />
        )}
        {tab === "customers" && (
          <AdminCustomers customers={dCustomers} setCustomers={setCustomers} entries={dEntries} txns={dTxns} walletOf={walletOf} showToast={showToast} dairyName={dairyName} currentDairyId={currentDairyId} />
        )}
        {tab === "entry" && (
          <AdminEntry
            customers={dCustomers} entries={dEntries} setEntries={setEntries}
            txns={dTxns} setTxns={setTxns} rates={rates} showToast={showToast} currentDairyId={currentDairyId}
          />
        )}
        {tab === "payments" && (
          <AdminPayments
            customers={dCustomers} entries={dEntries} txns={dTxns} setTxns={setTxns} walletOf={walletOf} showToast={showToast} dairyName={dairyName} currentDairyId={currentDairyId}
          />
        )}
        {tab === "more" && (
          <AdminMore
            customers={dCustomers} entries={dEntries} txns={dTxns} setTxns={setTxns}
            tickets={dTickets} setTickets={setTickets}
            dairyName={dairyName} dairyAddress={dairyAddress} showToast={showToast}
            fullAccess={!!companyAccessDairy}
          />
        )}
      </main>
      <BottomNav
        tab={tab} setTab={setTab}
        items={[
          { key: "dashboard", label: t("dashboard"), icon: Home },
          { key: "customers", label: t("customers"), icon: Users },
          { key: "entry", label: t("milkEntry"), icon: Milk },
          { key: "payments", label: t("payments"), icon: Wallet },
          { key: "more", label: t("more"), icon: Menu },
        ]}
      />

      {showNotif && (
        <Modal title="सूचना" onClose={() => setShowNotif(false)}>
          {notifCount === 0 ? <Empty text="कोणतीही नवीन सूचना नाही 🎉" /> : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {pendingWithdrawals.map((tx) => {
                const c = customers.find((c) => c.id === tx.customerId);
                return (
                  <div key={tx.id} style={{ display: "flex", alignItems: "center", gap: 10, background: P.warnSoft, borderRadius: 12, padding: 11 }}>
                    <Landmark size={16} color={P.warn} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>{c ? c.name : "—"} — विथड्रॉवल विनंती</div>
                      <div style={{ fontSize: 11, color: P.subtext }}>{inr(tx.amount)} · मंजुरीची वाट पाहत आहे</div>
                    </div>
                  </div>
                );
              })}
              {processingWithdrawals.map((tx) => {
                const c = customers.find((c) => c.id === tx.customerId);
                return (
                  <div key={tx.id} style={{ display: "flex", alignItems: "center", gap: 10, background: P.walletSoft, borderRadius: 12, padding: 11 }}>
                    <Landmark size={16} color={P.wallet} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>{c ? c.name : "—"} — पैसे ट्रान्सफर बाकी</div>
                      <div style={{ fontSize: 11, color: P.subtext }}>{inr(tx.amount)} · मंजूर, पेमेंटची वाट पाहत आहे</div>
                    </div>
                  </div>
                );
              })}
              {openTickets.map((t) => {
                const c = customers.find((c) => c.id === t.customerId);
                return (
                  <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, background: P.dangerSoft, borderRadius: 12, padding: 11 }}>
                    <AlertCircle size={16} color={P.danger} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>{c ? c.name : "—"} — तक्रार तिकीट</div>
                      <div style={{ fontSize: 11, color: P.subtext }}>{t.subject} · {t.ticketId}</div>
                    </div>
                  </div>
                );
              })}
              {pendingCustomers.length > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#F0EFE9", borderRadius: 12, padding: 11 }}>
                  <Clock size={16} color={P.subtext} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 12.5 }}>{pendingCustomers.length} कस्टमरचे {shift === "morning" ? "सकाळचे" : "संध्याकाळचे"} दूध बाकी</div>
                    <div style={{ fontSize: 11, color: P.subtext }}>डॅशबोर्डवर यादी पहा</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </Modal>
      )}

      {showSettings && (
        <AdminSettingsModal
          dairyName={dairyName} setDairyName={setDairyName}
          dairyAddress={dairyAddress} setDairyAddress={setDairyAddress}
          rates={rates} setRates={setRates}
          dairyDirectory={dairyDirectory} setDairyDirectory={setDairyDirectory} currentDairyId={currentDairyId}
          notices={dNotices} setNotices={setNotices}
          lang={lang} setLang={setLang} t={t}
          showToast={showToast}
          onClose={() => setShowSettings(false)}
        />
      )}
    </>
  );
}

function AdminSettingsModal({ dairyName, setDairyName, dairyAddress, setDairyAddress, rates, setRates, dairyDirectory, setDairyDirectory, currentDairyId, notices, setNotices, lang, setLang, t, showToast, onClose }) {
  const currentDairy = dairyDirectory.find((d) => d.id === currentDairyId);
  const [name, setName] = useState(dairyName);
  const [address, setAddress] = useState(dairyAddress);
  const [email, setEmail] = useState(currentDairy?.email || "");
  const [licenseNo, setLicenseNo] = useState(currentDairy?.licenseNo || "");
  const [establishedYear, setEstablishedYear] = useState(currentDairy?.establishedYear || "");
  const [fatRate, setFatRate] = useState(rates.fatRate);
  const [snfRate, setSnfRate] = useState(rates.snfRate);
  const [changingPin, setChangingPin] = useState(false);
  const [oldPin, setOldPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [pinErr, setPinErr] = useState("");
  const [noticeText, setNoticeText] = useState("");

  const todayNotices = notices.filter((n) => n.date === todayISO());
  const sendNotice = () => {
    if (!noticeText.trim()) return;
    setNotices((prev) => [{ id: uid(), dairyId: currentDairyId, message: noticeText.trim(), date: todayISO(), createdAt: Date.now() }, ...prev]);
    showToast && showToast("सूचना कस्टमरना पाठवली ✓");
    setNoticeText("");
  };
  const removeNotice = (id) => setNotices((prev) => prev.filter((n) => n.id !== id));

  const saveProfile = () => {
    setDairyName(name.trim() || dairyName);
    setDairyAddress(address.trim());
    setRates({ fatRate: Number(fatRate), snfRate: Number(snfRate) });
    if (currentDairyId) {
      setDairyDirectory((prev) => prev.map((d) => (d.id === currentDairyId ? {
        ...d, name: name.trim() || d.name, address: address.trim(),
        email: email.trim(), licenseNo: licenseNo.trim(), establishedYear: establishedYear.trim(),
      } : d)));
    }
    showToast && showToast("सेटिंग्ज जतन झाल्या ✓");
    onClose();
  };

  const savePin = () => {
    if (!currentDairy) { setPinErr("डेअरी माहिती सापडली नाही"); return; }
    if (oldPin !== currentDairy.pin) { setPinErr("जुना PIN चुकीचा आहे"); return; }
    if (newPin.length !== 4) { setPinErr("नवीन PIN ४ अंकी हवा"); return; }
    setDairyDirectory((prev) => prev.map((d) => (d.id === currentDairyId ? { ...d, pin: newPin } : d)));
    showToast && showToast("PIN यशस्वीरित्या बदलला ✓");
    setChangingPin(false); setOldPin(""); setNewPin(""); setPinErr("");
  };

  return (
    <Modal title="सेटिंग्ज" onClose={onClose}>
      <div style={{ fontSize: 11.5, fontWeight: 700, color: P.subtext, marginBottom: 8, letterSpacing: 0.3 }}>{t("language")}</div>
      <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
        {APP_LANGS.map((l) => (
          <button
            key={l.code} onClick={() => { setLang(l.code); sSet("mms:lang", l.code); }}
            style={{
              flex: 1, padding: "9px 0", borderRadius: 11, fontWeight: 600, fontSize: 12.5,
              border: lang === l.code ? `2px solid ${P.primary}` : `1px solid ${P.border}`,
              background: lang === l.code ? "#EAF1EC" : "#fff", color: lang === l.code ? P.primary : P.text,
            }}
          >
            {l.label}
          </button>
        ))}
      </div>

      <div style={{ fontSize: 11.5, fontWeight: 700, color: P.subtext, marginBottom: 8, letterSpacing: 0.3 }}>डेअरी प्रोफाइल</div>
      <Field label="डेअरीचे नाव"><input style={St.input} value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="पत्ता">
        <input style={St.input} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="गाव, तालुका, जिल्हा" />
      </Field>
      <Field label="ईमेल"><input style={St.input} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="dairy@example.com" /></Field>
      <div style={{ display: "flex", gap: 10 }}>
        <Field label="लायसन्स/नोंदणी क्र." style={{ flex: 1 }}>
          <input style={St.input} value={licenseNo} onChange={(e) => setLicenseNo(e.target.value)} placeholder="उदा. FSSAI-12345" />
        </Field>
        <Field label="स्थापना वर्ष" style={{ flex: 1 }}>
          <input style={St.input} value={establishedYear} maxLength={4} inputMode="numeric"
            onChange={(e) => setEstablishedYear(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="2015" />
        </Field>
      </div>

      <div style={{ fontSize: 11.5, fontWeight: 700, color: P.subtext, margin: "16px 0 8px", letterSpacing: 0.3 }}>दर सेटिंग्ज</div>
      <div style={{ display: "flex", gap: 10 }}>
        <Field label="फॅट दर (₹)" style={{ flex: 1 }}><input style={St.input} type="number" value={fatRate} onChange={(e) => setFatRate(e.target.value)} /></Field>
        <Field label="SNF दर (₹)" style={{ flex: 1 }}><input style={St.input} type="number" value={snfRate} onChange={(e) => setSnfRate(e.target.value)} /></Field>
      </div>
      <div style={{ fontSize: 10.5, color: P.subtext, marginBottom: 14 }}>
        दर सूत्र: (फॅट × {fatRate} + SNF × {snfRate}) ÷ 10
      </div>

      <button onClick={saveProfile} style={{ ...St.primaryBtn, width: "100%", marginBottom: 16 }}>सेटिंग्ज जतन करा</button>

      <div style={{ borderTop: `1px solid ${P.border}`, paddingTop: 14, marginBottom: 14 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: P.subtext, marginBottom: 8, letterSpacing: 0.3 }}>कस्टमरसाठी सूचना</div>
        <p style={{ fontSize: 11, color: P.subtext, margin: "0 0 8px" }}>ही सूचना आजच्या दिवसासाठी सर्व कस्टमरना ॲप उघडताच पॉपअपमध्ये दिसेल.</p>
        {todayNotices.map((n) => (
          <div key={n.id} style={{ display: "flex", alignItems: "center", gap: 8, background: P.warnSoft, borderRadius: 10, padding: "8px 10px", marginBottom: 6 }}>
            <span style={{ flex: 1, fontSize: 12.5 }}>{n.message}</span>
            <button onClick={() => removeNotice(n.id)} style={St.iconBtnGhost}><X size={14} /></button>
          </div>
        ))}
        <div style={{ display: "flex", gap: 8 }}>
          <input style={St.input} value={noticeText} onChange={(e) => setNoticeText(e.target.value)} placeholder="उदा. आज डेअरी लवकर बंद होणार आहे" />
          <button onClick={sendNotice} disabled={!noticeText.trim()} style={{ ...St.primaryBtn, background: P.accent, opacity: noticeText.trim() ? 1 : 0.5, padding: "11px 16px" }}>पाठवा</button>
        </div>
      </div>

      <div style={{ borderTop: `1px solid ${P.border}`, paddingTop: 14 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: P.subtext, marginBottom: 8, letterSpacing: 0.3 }}>सुरक्षा</div>
        {!changingPin ? (
          <button onClick={() => setChangingPin(true)} style={{ ...St.secondaryBtn, width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <Lock size={14} /> Admin PIN बदला
          </button>
        ) : (
          <div>
            <Field label="जुना PIN"><input style={St.input} type="password" inputMode="numeric" maxLength={4} value={oldPin} onChange={(e) => { setPinErr(""); setOldPin(e.target.value.replace(/\D/g, "").slice(0, 4)); }} /></Field>
            <Field label="नवीन PIN"><input style={St.input} type="password" inputMode="numeric" maxLength={4} value={newPin} onChange={(e) => { setPinErr(""); setNewPin(e.target.value.replace(/\D/g, "").slice(0, 4)); }} /></Field>
            {pinErr && <div style={{ color: P.danger, fontSize: 11.5, marginBottom: 10 }}>{pinErr}</div>}
            <button onClick={savePin} style={{ ...St.primaryBtn, width: "100%", background: P.wallet }}>PIN अपडेट करा</button>
          </div>
        )}
      </div>
    </Modal>
  );
}

/* ---------------- PIN gate ---------------- */
function CompanyPinGate({ companyPin, setCompanyPin, onSuccess, onExit }) {
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [err, setErr] = useState("");
  const isSetup = !companyPin;

  const submit = () => {
    if (isSetup) {
      if (pin.length !== 4) return setErr("४ अंकी PIN टाका");
      if (pin !== confirmPin) return setErr("PIN जुळत नाही");
      setCompanyPin(pin);
      onSuccess();
    } else {
      if (pin === companyPin) onSuccess();
      else { setErr("चुकीचा PIN"); setPin(""); }
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: P.primaryDark, color: "#fff", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: 16 }}>
        <button onClick={onExit} style={{ ...St.iconBtnGhost, color: "rgba(255,255,255,0.7)" }}>
          <ArrowLeft size={19} />
        </button>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 30px" }}>
        <div style={{ width: 58, height: 58, borderRadius: 16, background: P.steel, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
          <Building2 size={26} color="#fff" />
        </div>
        <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 4 }}>
          {isSetup ? "Company PIN सेट करा" : "Company PIN टाका"}
        </div>
        <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.55)", marginBottom: 24, textAlign: "center" }}>
          {isSetup ? "पहिल्यांदा लॉगिन करत आहात — ४ अंकी PIN तयार करा" : "कंपनी पॅनलमध्ये प्रवेशासाठी PIN टाका"}
        </div>

        <PinDots value={pin} />
        <input
          autoFocus type="tel" inputMode="numeric" maxLength={4} value={pin}
          onChange={(e) => { setErr(""); setPin(e.target.value.replace(/\D/g, "").slice(0, 4)); }}
          style={{ position: "absolute", opacity: 0, height: 0, width: 0 }}
        />
        <NumPad onDigit={(d) => { if (pin.length < 4) { setErr(""); setPin(pin + d); } }} onDel={() => setPin(pin.slice(0, -1))} />

        {isSetup && (
          <>
            <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.55)", margin: "18px 0 10px" }}>PIN पुन्हा टाका</div>
            <PinDots value={confirmPin} />
            <NumPad onDigit={(d) => { if (confirmPin.length < 4) { setErr(""); setConfirmPin(confirmPin + d); } }} onDel={() => setConfirmPin(confirmPin.slice(0, -1))} />
          </>
        )}

        {err && <div style={{ color: "#F0A98E", fontSize: 12.5, marginTop: 12 }}>{err}</div>}

        <button
          onClick={submit}
          disabled={isSetup ? pin.length !== 4 || confirmPin.length !== 4 : pin.length !== 4}
          style={{
            marginTop: 24, background: P.accent, color: "#fff", border: "none", borderRadius: 14,
            padding: "14px 40px", fontSize: 15, fontWeight: 600, width: "100%",
            opacity: (isSetup ? pin.length === 4 && confirmPin.length === 4 : pin.length === 4) ? 1 : 0.4,
          }}
        >
          {isSetup ? "PIN तयार करा" : "लॉगिन करा"}
        </button>
      </div>
    </div>
  );
}

function DairyOwnerLogin({ dairyDirectory, setDairyDirectory, onSuccess, onExit }) {
  const [step, setStep] = useState("mobile"); // mobile | pin
  const [mobile, setMobile] = useState("");
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const dairy = dairyDirectory.find((d) => d.mobile === mobile);

  const submitMobile = () => {
    if (mobile.length !== 10) return setErr("१० अंकी मोबाईल नंबर टाका");
    const found = dairyDirectory.find((d) => d.mobile === mobile);
    if (!found) return setErr("हा नंबर कंपनीकडे नोंदणीकृत नाही. आधी कंपनी पॅनलमधून नोंदणी करा.");
    if (found.status === "inactive") return setErr("हे खातं सध्या निष्क्रिय आहे. कंपनीशी संपर्क साधा.");
    setErr("");
    setStep("pin");
  };

  const submitPin = () => {
    if (pin === dairy.pin) {
      onSuccess(dairy);
    } else {
      setErr("चुकीचा PIN");
      setPin("");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: P.primaryDark, color: "#fff", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: 16 }}>
        <button onClick={() => (step === "pin" ? (setStep("mobile"), setErr("")) : onExit())} style={{ ...St.iconBtnGhost, color: "rgba(255,255,255,0.7)" }}>
          <ArrowLeft size={19} />
        </button>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 30px" }}>
        <div style={{ width: 58, height: 58, borderRadius: 16, background: P.accent, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
          <ShieldCheck size={26} color="#fff" />
        </div>

        {step === "mobile" ? (
          <>
            <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 4 }}>दूध डेअरी वाला लॉगिन</div>
            <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.55)", marginBottom: 22, textAlign: "center" }}>
              कंपनीकडे नोंदणीकृत मोबाईल नंबर टाका
            </div>
            <input
              value={mobile} maxLength={10} type="tel" inputMode="numeric"
              onChange={(e) => { setErr(""); setMobile(e.target.value.replace(/\D/g, "").slice(0, 10)); }}
              placeholder="9876543210"
              style={{ padding: "13px 14px", borderRadius: 12, border: "none", fontSize: 15, marginBottom: 14, width: 240, textAlign: "center" }}
            />
            {err && <div style={{ color: "#F0A98E", fontSize: 12.5, marginBottom: 14, textAlign: "center", maxWidth: 260 }}>{err}</div>}
            <button
              onClick={submitMobile} disabled={mobile.length !== 10}
              style={{ background: P.accent, color: "#fff", border: "none", borderRadius: 14, padding: "14px 40px", fontSize: 15, fontWeight: 600, width: "100%", maxWidth: 240, opacity: mobile.length === 10 ? 1 : 0.4 }}
            >
              पुढे जा
            </button>
          </>
        ) : (
          <>
            <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 4 }}>{dairy?.name}</div>
            <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.55)", marginBottom: 24, textAlign: "center" }}>
              कंपनीने दिलेला ४ अंकी PIN टाका
            </div>
            <PinDots value={pin} />
            <NumPad onDigit={(d) => { if (pin.length < 4) { setErr(""); setPin(pin + d); } }} onDel={() => setPin(pin.slice(0, -1))} />
            {err && <div style={{ color: "#F0A98E", fontSize: 12.5, marginTop: 12 }}>{err}</div>}
            <button
              onClick={submitPin} disabled={pin.length !== 4}
              style={{ marginTop: 24, background: P.accent, color: "#fff", border: "none", borderRadius: 14, padding: "14px 40px", fontSize: 15, fontWeight: 600, width: "100%", opacity: pin.length === 4 ? 1 : 0.4 }}
            >
              लॉगिन करा
            </button>
          </>
        )}

        <p style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginTop: 20, textAlign: "center", lineHeight: 1.6 }}>
          अजून नोंदणी नाही? कंपनी पॅनलमधून तुमची डेअरी नोंदणी करा.
        </p>
      </div>
    </div>
  );
}

/* ==================================================================== */
/*  COMPANY APP (SaaS provider — onboards dairy businesses)              */
/* ==================================================================== */
function CompanyApp({ companyPin, setCompanyPin, dairyDirectory, setDairyDirectory, customers, entries, txns, showToast, onLaunchDairy, onExit, lang, setLang, t }) {
  const [authed, setAuthed] = useState(false);
  const [showLang, setShowLang] = useState(false);

  if (!authed) {
    return (
      <CompanyPinGate
        companyPin={companyPin} setCompanyPin={setCompanyPin}
        onSuccess={() => setAuthed(true)} onExit={onExit}
      />
    );
  }

  return (
    <>
      <TopBar
        title={t("companyPanel")} subtitle={t("companyDesc")} verified
        onLogout={() => { setAuthed(false); onExit(); }}
        extra={<TopBarIconBtn icon={Globe2} onClick={() => setShowLang(true)} />}
      />
      {showLang && (
        <Modal title={t("language")} onClose={() => setShowLang(false)}>
          <div style={{ display: "flex", gap: 8 }}>
            {APP_LANGS.map((l) => (
              <button
                key={l.code} onClick={() => { setLang(l.code); sSet("mms:lang", l.code); }}
                style={{
                  flex: 1, padding: "10px 0", borderRadius: 11, fontWeight: 600, fontSize: 13,
                  border: lang === l.code ? `2px solid ${P.primary}` : `1px solid ${P.border}`,
                  background: lang === l.code ? "#EAF1EC" : "#fff", color: lang === l.code ? P.primary : P.text,
                }}
              >
                {l.label}
              </button>
            ))}
          </div>
        </Modal>
      )}
      <main style={St.main}>
        <CompanyDashboard
          dairyDirectory={dairyDirectory} setDairyDirectory={setDairyDirectory}
          customers={customers} entries={entries} txns={txns}
          showToast={showToast} onLaunchDairy={onLaunchDairy}
        />
      </main>
    </>
  );
}

function CompanyDashboard({ dairyDirectory, setDairyDirectory, customers, entries, txns, showToast, onLaunchDairy }) {
  const [q, setQ] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [detail, setDetail] = useState(null);
  const [newPinInfo, setNewPinInfo] = useState(null);

  const filtered = dairyDirectory.filter((d) =>
    d.name.toLowerCase().includes(q.toLowerCase()) || d.mobile.includes(q) || (d.ownerName || "").toLowerCase().includes(q.toLowerCase())
  );

  const activeCount = dairyDirectory.filter((d) => d.status !== "inactive").length;

  const addDairy = (data) => {
    const pin = Math.floor(1000 + Math.random() * 9000).toString();
    const dairy = { id: uid(), ...data, pin, status: "active", createdAt: Date.now() };
    setDairyDirectory((prev) => [dairy, ...prev]);
    showToast && showToast("नवीन डेअरी नोंदणी झाली ✓");
    setShowForm(false);
    setNewPinInfo(dairy);
  };

  const toggleStatus = (d) => {
    setDairyDirectory((prev) => prev.map((x) => (x.id === d.id ? { ...x, status: x.status === "inactive" ? "active" : "inactive" } : x)));
    showToast && showToast(d.status === "inactive" ? "डेअरी पुन्हा सक्रिय केली ✓" : "डेअरी निष्क्रिय केली", d.status === "inactive" ? "success" : "error");
    setDetail((prev) => prev && prev.id === d.id ? { ...prev, status: prev.status === "inactive" ? "active" : "inactive" } : prev);
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
        <MiniStat icon={Building2} label="एकूण डेअरी" value={dairyDirectory.length} color={P.steel} />
        <MiniStat icon={CheckCircle2} label="सक्रिय" value={activeCount} color={P.wallet} />
        <MiniStat icon={XCircle} label="निष्क्रिय" value={dairyDirectory.length - activeCount} color={P.danger} />
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <div style={{ flex: 1, position: "relative" }}>
          <Search size={15} color={P.subtext} style={{ position: "absolute", left: 12, top: 11 }} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="डेअरी नाव, मालक किंवा मोबाईल शोधा..." style={{ ...St.input, paddingLeft: 34 }} />
        </div>
        <button onClick={() => setShowForm(true)} style={St.primaryBtn}><Plus size={17} /></button>
      </div>

      {filtered.length === 0 ? (
        <div style={{ background: P.card, borderRadius: 16, border: `1px solid ${P.border}`, padding: 8 }}>
          <Empty text={dairyDirectory.length === 0 ? "अजून कोणतीही डेअरी नोंदणीकृत नाही — + दाबून नवीन नोंदणी करा" : "कोणी सापडलं नाही"} />
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((d) => (
            <button key={d.id} onClick={() => setDetail(d)} style={{
              display: "flex", alignItems: "center", gap: 12, background: P.card, borderRadius: 14,
              border: `1px solid ${P.border}`, padding: 13, textAlign: "left",
              boxShadow: "0 2px 10px rgba(23,54,34,0.05)", opacity: d.status === "inactive" ? 0.6 : 1,
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: 11, background: `linear-gradient(135deg, ${P.steel}, #14324A)`,
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                <Building2 size={19} color="#fff" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{d.name}</div>
                <div style={{ fontSize: 11.5, color: P.subtext }}>{d.ownerName} · {d.mobile}</div>
              </div>
              <div style={{
                background: d.status === "inactive" ? P.dangerSoft : P.walletSoft,
                color: d.status === "inactive" ? P.danger : P.wallet,
                borderRadius: 20, padding: "3px 9px", fontSize: 10, fontWeight: 700, flexShrink: 0,
              }}>
                {d.status === "inactive" ? "निष्क्रिय" : "सक्रिय"}
              </div>
            </button>
          ))}
        </div>
      )}

      {showForm && <DairyOnboardForm onClose={() => setShowForm(false)} onSave={addDairy} />}

      {detail && (
        <Modal title="डेअरी प्रोफाइल" onClose={() => setDetail(null)}>
          <DairyProfileDetail
            dairy={detail} onToggleStatus={() => toggleStatus(detail)}
            customers={customers} entries={entries} txns={txns}
            onLaunch={() => onLaunchDairy(detail)}
          />
        </Modal>
      )}

      {newPinInfo && (
        <Modal title="डेअरी नोंदणी झाली ✓" onClose={() => setNewPinInfo(null)}>
          <div style={{ textAlign: "center", padding: "6px 0 10px" }}>
            <div style={{
              width: 54, height: 54, borderRadius: 16, background: P.walletSoft, display: "flex",
              alignItems: "center", justifyContent: "center", margin: "0 auto 12px",
            }}>
              <CheckCircle2 size={26} color={P.wallet} />
            </div>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{newPinInfo.name}</div>
            <div style={{ fontSize: 12, color: P.subtext, marginBottom: 18 }}>{newPinInfo.mobile}</div>
            <div style={{ fontSize: 11, color: P.subtext, marginBottom: 6 }}>लॉगिन PIN (डेअरी वाल्याला द्या)</div>
            <div style={{
              fontFamily: "monospace", fontWeight: 700, fontSize: 30, letterSpacing: 8,
              background: P.accentSoft, color: P.accentDark, borderRadius: 14, padding: "14px 0", marginBottom: 16,
            }}>
              {newPinInfo.pin}
            </div>
            <p style={{ fontSize: 11, color: P.subtext, lineHeight: 1.6 }}>
              हा PIN आणि मोबाईल नंबर वापरून डेअरी वाला "दूध डेअरी वाला" लॉगिनमधून प्रवेश करू शकेल.
            </p>
          </div>
          <button onClick={() => setNewPinInfo(null)} style={{ ...St.primaryBtn, width: "100%" }}>ठीक आहे</button>
        </Modal>
      )}
    </div>
  );
}

function DairyProfileDetail({ dairy, onToggleStatus, customers, entries, txns, onLaunch }) {
  const dCustomers = customers.filter((c) => c.dairyId === dairy.id);
  const dEntries = entries.filter((e) => e.dairyId === dairy.id);
  const dTxns = txns.filter((tx) => tx.dairyId === dairy.id);
  const totalL = dEntries.reduce((s, e) => s + e.liters, 0);
  const totalAmt = dEntries.reduce((s, e) => s + e.amount, 0);
  const today = todayISO();
  const todayL = dEntries.filter((e) => e.date === today).reduce((s, e) => s + e.liters, 0);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div style={{
          width: 50, height: 50, borderRadius: 14, background: `linear-gradient(135deg, ${P.steel}, #14324A)`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Building2 size={23} color="#fff" />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{dairy.name}</div>
          <div style={{ fontSize: 12, color: P.subtext }}>नोंदणी: {fmtDate(new Date(dairy.createdAt).toISOString().slice(0, 10))}</div>
        </div>
      </div>
      <DetailRow icon={User} label="मालक" value={dairy.ownerName} />
      <DetailRow icon={Phone} label="मोबाईल" value={dairy.mobile} />
      <DetailRow icon={MapPin} label="पत्ता" value={dairy.address || "—"} />
      {dairy.email && <DetailRow icon={Info} label="ईमेल" value={dairy.email} />}
      {dairy.licenseNo && <DetailRow icon={ShieldCheck} label="लायसन्स क्र." value={dairy.licenseNo} />}
      {dairy.establishedYear && <DetailRow icon={CalendarDays} label="स्थापना वर्ष" value={dairy.establishedYear} />}
      <DetailRow icon={Lock} label="लॉगिन PIN" value={dairy.pin} />
      <div style={{ margin: "16px 0" }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          background: dairy.status === "inactive" ? P.dangerSoft : P.walletSoft,
          color: dairy.status === "inactive" ? P.danger : P.wallet,
          borderRadius: 20, padding: "5px 12px", fontSize: 11.5, fontWeight: 700,
        }}>
          {dairy.status === "inactive" ? <XCircle size={13} /> : <CheckCircle2 size={13} />}
          {dairy.status === "inactive" ? "निष्क्रिय" : "सक्रिय"}
        </div>
      </div>

      <div style={{ borderTop: `1px solid ${P.border}`, paddingTop: 14, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: P.subtext, letterSpacing: 0.3 }}>अंदाज / Estimate</div>
          <span style={{ background: P.warnSoft, color: P.warn, borderRadius: 8, padding: "1px 7px", fontSize: 9, fontWeight: 700 }}>फक्त कंपनीसाठी</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <SummaryBox label="एकूण कस्टमर" value={dCustomers.length} />
          <SummaryBox label="आजचे दूध" value={`${todayL.toFixed(1)}L`} />
          <SummaryBox label="एकूण दूध (सर्वकाळ)" value={`${totalL.toFixed(0)}L`} />
          <SummaryBox label="एकूण उलाढाल" value={inr(totalAmt)} highlight />
        </div>
      </div>

      <button
        onClick={onLaunch} disabled={dairy.status === "inactive"}
        style={{ ...St.primaryBtn, width: "100%", background: P.steel, marginBottom: 10, opacity: dairy.status === "inactive" ? 0.5 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
      >
        <Eye size={15} /> या डेअरीचं पॅनल चालू करा
      </button>
      <button
        onClick={onToggleStatus}
        style={{ ...St.secondaryBtn, width: "100%", color: dairy.status === "inactive" ? P.wallet : P.danger, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
      >
        {dairy.status === "inactive" ? <><CheckCircle2 size={14} /> पुन्हा सक्रिय करा</> : <><XCircle size={14} /> निष्क्रिय करा</>}
      </button>
    </div>
  );
}

function DairyOnboardForm({ onClose, onSave }) {
  const [name, setName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [licenseNo, setLicenseNo] = useState("");
  const [establishedYear, setEstablishedYear] = useState("");
  const canSave = name.trim() && ownerName.trim() && mobile.length === 10;

  return (
    <Modal title="नवीन डेअरी नोंदणी करा" onClose={onClose}>
      <Field label="डेअरीचे नाव *"><input style={St.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="उदा. श्री दूध डेअरी" /></Field>
      <Field label="मालकाचे नाव *"><input style={St.input} value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="उदा. रमेश पाटील" /></Field>
      <Field label="मोबाईल नंबर * (लॉगिनसाठी)">
        <input style={St.input} value={mobile} maxLength={10} type="tel"
          onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="9876543210" />
      </Field>
      <Field label="पत्ता"><input style={St.input} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="गाव, तालुका, जिल्हा" /></Field>
      <Field label="ईमेल"><input style={St.input} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="dairy@example.com" /></Field>
      <div style={{ display: "flex", gap: 10 }}>
        <Field label="लायसन्स/नोंदणी क्र." style={{ flex: 1 }}>
          <input style={St.input} value={licenseNo} onChange={(e) => setLicenseNo(e.target.value)} placeholder="उदा. FSSAI-12345" />
        </Field>
        <Field label="स्थापना वर्ष" style={{ flex: 1 }}>
          <input style={St.input} value={establishedYear} maxLength={4} inputMode="numeric"
            onChange={(e) => setEstablishedYear(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="2015" />
        </Field>
      </div>
      <button
        disabled={!canSave}
        onClick={() => onSave({
          name: name.trim(), ownerName: ownerName.trim(), mobile, address: address.trim(),
          email: email.trim(), licenseNo: licenseNo.trim(), establishedYear: establishedYear.trim(),
        })}
        style={{ ...St.primaryBtn, width: "100%", opacity: canSave ? 1 : 0.5, marginTop: 4 }}
      >
        नोंदणी करा — PIN तयार होईल
      </button>
    </Modal>
  );
}
function PinDots({ value }) {
  return (
    <div style={{ display: "flex", gap: 12, marginBottom: 18 }}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{
          width: 15, height: 15, borderRadius: "50%",
          border: `2px solid ${P.accent}`, background: value.length > i ? P.accent : "transparent",
        }} />
      ))}
    </div>
  );
}
function NumPad({ onDigit, onDel }) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, width: 220 }}>
      {keys.map((k, i) =>
        k === "" ? <div key={i} /> : (
          <button
            key={i}
            onClick={() => (k === "del" ? onDel() : onDigit(k))}
            style={{
              width: 60, height: 60, borderRadius: "50%", background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)", color: "#fff", fontSize: 18, fontWeight: 600,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            {k === "del" ? "⌫" : k}
          </button>
        )
      )}
    </div>
  );
}

/* ---------------- Admin Dashboard ---------------- */
function AdminDashboard({ customers, entries, txns }) {
  const shift = nowShift();
  const today = todayISO();
  const todayEntries = entries.filter((e) => e.date === today);
  const shiftEntries = todayEntries.filter((e) => e.shift === shift);
  const totalL = todayEntries.reduce((s, e) => s + e.liters, 0);
  const totalAmt = todayEntries.reduce((s, e) => s + e.amount, 0);
  const givenIds = new Set(shiftEntries.map((e) => e.customerId));
  const pending = customers.filter((c) => !givenIds.has(c.id));

  return (
    <div>
      <div style={{
        background: `linear-gradient(135deg, ${P.primary}, ${P.primaryDark})`, borderRadius: 18,
        padding: 18, color: "#fff", marginBottom: 14,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "rgba(255,255,255,0.7)", marginBottom: 10 }}>
          {shift === "morning" ? <Sun size={14} color={P.morning} /> : <Moon size={14} color="#9DB3D6" />}
          चालू सत्र: {shift === "morning" ? "सकाळ" : "संध्याकाळ"} · {fmtDate(today)}
        </div>
        <div style={{ display: "flex", gap: 20 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{totalL.toFixed(1)}L</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }}>आजचे एकूण दूध</div>
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{inr(totalAmt)}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }}>आजची रक्कम</div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
        <MiniStat icon={Users} label="एकूण कस्टमर" value={customers.length} color={P.steel} />
        <MiniStat icon={Check} label={`${shift === "morning" ? "सकाळी" : "संध्याकाळी"} दूध दिले`} value={givenIds.size} color={P.wallet} />
        <MiniStat icon={Clock} label="अजून बाकी" value={pending.length} color={P.warn} />
      </div>

      <Card title="दूध बाकी असलेले कस्टमर" icon={Clock}>
        {pending.length === 0 ? (
          <Empty text="सर्वांचे दूध घेतले आहे 🎉" />
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {pending.slice(0, 8).map((c) => (
              <div key={c.id} style={St.row}>
                <Avatar name={c.name} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{c.name}</div>
                  <div style={{ fontSize: 11.5, color: P.subtext }}>#{c.code} · {c.mobile}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="आजच्या एन्ट्रीज" icon={ClipboardList}>
        {todayEntries.length === 0 ? (
          <Empty text="अजून एन्ट्री नाही" />
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {todayEntries.slice(0, 8).map((e) => {
              const c = customers.find((c) => c.id === e.customerId);
              return (
                <div key={e.id} style={St.row}>
                  <ShiftIcon shift={e.shift} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{c ? c.name : "—"}</div>
                    <div style={{ fontSize: 11.5, color: P.subtext }}>{e.liters}L · फॅट {e.fat} · SNF {e.snf}</div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: P.primary }}>{inr(e.amount)}</div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

function MiniStat({ icon: Icon, label, value, color }) {
  return (
    <div style={{
      flex: 1, background: P.card, borderRadius: 14, border: `1px solid ${P.border}`, padding: "12px 10px", textAlign: "center",
      boxShadow: "0 1px 0 rgba(255,255,255,0.7) inset, 0 4px 12px rgba(23,54,34,0.06)",
    }}>
      <Icon size={16} color={color} style={{ marginBottom: 4 }} />
      <div style={{ fontWeight: 700, fontSize: 16 }}>{value}</div>
      <div style={{ fontSize: 9.5, color: P.subtext, lineHeight: 1.3 }}>{label}</div>
    </div>
  );
}
function Avatar({ name }) {
  return (
    <div style={{
      width: 36, height: 36, borderRadius: 10,
      background: `linear-gradient(135deg, ${P.accentSoft}, #EAD3A0)`, color: "#8A5F1C",
      display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, flexShrink: 0,
    }}>
      {name.charAt(0)}
    </div>
  );
}
function ShiftIcon({ shift }) {
  return (
    <div style={{
      width: 34, height: 34, borderRadius: 9, flexShrink: 0,
      background: shift === "morning" ? "#FBF0DA" : "#E4EAF3",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      {shift === "morning" ? <Sun size={16} color={P.morning} /> : <Moon size={16} color={P.evening} />}
    </div>
  );
}
function Card({ title, icon: Icon, children, right }) {
  return (
    <div style={{
      background: P.card, borderRadius: 16, border: `1px solid ${P.border}`, padding: 14, marginBottom: 14,
      boxShadow: "0 1px 0 rgba(255,255,255,0.7) inset, 0 6px 16px rgba(23,54,34,0.06), 0 1px 3px rgba(23,54,34,0.04)",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {Icon && <Icon size={16} color={P.primary} />}
          <span style={{ fontWeight: 600, fontSize: 14 }}>{title}</span>
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}
function Empty({ text }) {
  return (
    <div style={{ textAlign: "center", padding: "22px 10px", color: P.subtext, fontSize: 12.5 }}>
      {text}
    </div>
  );
}
function Field({ label, children, style }) {
  return (
    <div style={{ marginBottom: 12, ...style }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: P.subtext, display: "block", marginBottom: 5 }}>{label}</label>
      {children}
    </div>
  );
}
function Modal({ title, children, onClose }) {
  return (
    <div style={St.modalOverlay} onClick={onClose}>
      <div style={St.modalCard} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{title}</div>
          <button onClick={onClose} style={St.iconBtnGhost}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
function TopBar({ title, subtitle, onLogout, onBack, extra, verified }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 16px 14px",
      background: P.primary, color: "#fff", boxShadow: "0 4px 14px rgba(18,42,27,0.25)", position: "relative", zIndex: 5,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
        {onBack && (
          <button onClick={onBack} style={{ ...St.iconBtnGhost, color: "#fff" }}><ArrowLeft size={18} /></button>
        )}
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ fontWeight: 700, fontSize: 15, fontFamily: "'Fraunces',serif", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</span>
            {verified && <ShieldCheck size={13} color={P.accent} style={{ flexShrink: 0 }} />}
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.65)" }}>{subtitle}</div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        {extra}
        {onLogout && (
          <button onClick={onLogout} style={{ background: "rgba(255,255,255,0.12)", border: "none", borderRadius: 10, padding: "8px 10px", color: "#fff" }}>
            <LogOut size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
function TopBarIconBtn({ onClick, icon: Icon, badge }) {
  return (
    <button onClick={onClick} style={{
      background: "rgba(255,255,255,0.12)", border: "none", borderRadius: 10, padding: "8px 10px",
      color: "#fff", position: "relative",
    }}>
      <Icon size={16} />
      {badge > 0 && (
        <span style={{
          position: "absolute", top: -3, right: -3, background: P.danger, color: "#fff",
          fontSize: 9, fontWeight: 700, borderRadius: 8, minWidth: 15, height: 15,
          display: "flex", alignItems: "center", justifyContent: "center", padding: "0 3px",
          border: `1.5px solid ${P.primary}`,
        }}>
          {badge > 9 ? "9+" : badge}
        </span>
      )}
    </button>
  );
}
function BottomNav({ tab, setTab, items }) {
  return (
    <div style={{
      position: "sticky", bottom: 0, background: P.card, borderTop: `1px solid ${P.border}`,
      display: "flex", padding: "7px 4px", maxWidth: 480, margin: "0 auto", width: "100%",
      boxShadow: "0 -4px 14px rgba(0,0,0,0.04)",
    }}>
      {items.map((it) => {
        const Icon = it.icon;
        const active = tab === it.key;
        return (
          <button
            key={it.key} onClick={() => setTab(it.key)}
            style={{
              flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
              padding: "6px 1px", background: "transparent", border: "none", position: "relative",
              color: active ? P.primary : P.subtext,
            }}
          >
            <div style={{
              width: 34, height: 22, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center",
              background: active ? P.accentSoft : "transparent", transition: "background 0.2s",
            }}>
              <Icon size={17} strokeWidth={active ? 2.5 : 2} color={active ? P.accent : P.subtext} />
            </div>
            <span style={{ fontSize: 9.8, fontWeight: active ? 700 : 500 }}>{it.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- Admin: Customers ---------------- */
function AdminCustomers({ customers, setCustomers, entries, txns, walletOf, showToast, dairyName, currentDairyId }) {
  const [q, setQ] = useState("");
  const [form, setForm] = useState(null); // null | {} (new) | customer (edit)
  const [detail, setDetail] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [viewingCustomer, setViewingCustomer] = useState(null);

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(q.toLowerCase()) || c.mobile.includes(q) || c.code.includes(q)
  );

  const saveCustomer = (data) => {
    if (data.id) {
      setCustomers((prev) => prev.map((c) => (c.id === data.id ? { ...c, ...data } : c)));
      showToast && showToast("कस्टमर माहिती अपडेट झाली ✓");
    } else {
      const code = String(customers.length + 1).padStart(3, "0");
      setCustomers((prev) => [{ ...data, id: uid(), dairyId: currentDairyId, code, createdAt: Date.now() }, ...prev]);
      showToast && showToast(`नवीन कस्टमर तयार झाला — ID #${code} ✓`);
    }
    setForm(null);
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <div style={{ flex: 1, position: "relative" }}>
          <Search size={15} color={P.subtext} style={{ position: "absolute", left: 12, top: 11 }} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="नाव, मोबाईल किंवा ID शोधा..."
            style={{ ...St.input, paddingLeft: 34 }} />
        </div>
        <button onClick={() => setForm({})} style={St.primaryBtn}><Plus size={17} /></button>
      </div>

      {filtered.length === 0 ? (
        <div style={{ background: P.card, borderRadius: 16, border: `1px solid ${P.border}`, padding: 8 }}>
          <Empty text="अजून कोणीही कस्टमर नोंदणीकृत नाही" />
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((c) => {
            const bal = walletOf(c.id);
            return (
              <div key={c.id} style={{
                background: P.card, borderRadius: 14, border: `1px solid ${P.border}`, padding: 13,
                display: "flex", alignItems: "center", gap: 10,
              }}>
                <button onClick={() => setDetail(c)} style={{
                  flex: 1, display: "flex", alignItems: "center", gap: 12, textAlign: "left",
                  background: "transparent", border: "none", minWidth: 0,
                }}>
                  <Avatar name={c.name} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{c.name}</div>
                    <div style={{ fontSize: 11.5, color: P.subtext, display: "flex", gap: 3, alignItems: "center" }}>
                      <Phone size={10} /> {c.mobile} · #{c.code}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 10.5, color: P.subtext }}>बॅलन्स</div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: P.wallet }}>{inr(bal)}</div>
                  </div>
                </button>
                <button
                  onClick={() => setViewingCustomer(c)} title="पूर्ण पॅनल पहा"
                  style={{
                    width: 34, height: 34, borderRadius: 10, background: P.walletSoft, border: "none",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}
                >
                  <Eye size={15} color={P.wallet} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {form !== null && (
        <CustomerForm initial={form} onClose={() => setForm(null)} onSave={saveCustomer} />
      )}

      {detail && (
        <Modal title="कस्टमर तपशील" onClose={() => setDetail(null)}>
          <CustomerDetail
            c={detail} entries={entries} walletOf={walletOf}
            onEdit={() => { setForm(detail); setDetail(null); }}
            onDelete={() => { setConfirmDel(detail); setDetail(null); }}
            onViewPanel={() => { setViewingCustomer(detail); setDetail(null); }}
          />
        </Modal>
      )}

      {confirmDel && (
        <Modal title={`${confirmDel.name} ला काढायचं?`} onClose={() => setConfirmDel(null)}>
          <p style={{ fontSize: 12.5, color: P.subtext, margin: "0 0 14px" }}>ही क्रिया परत बदलता येणार नाही.</p>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => setConfirmDel(null)} style={{ ...St.secondaryBtn, flex: 1 }}>रद्द करा</button>
            <button
              onClick={() => { setCustomers((prev) => prev.filter((x) => x.id !== confirmDel.id)); showToast && showToast("कस्टमर काढला", "error"); setConfirmDel(null); }}
              style={{ ...St.primaryBtn, flex: 1, background: P.danger }}
            >
              काढा
            </button>
          </div>
        </Modal>
      )}

      {viewingCustomer && (
        <ReadOnlyCustomerPanel
          customer={viewingCustomer} entries={entries} txns={txns} dairyName={dairyName}
          onClose={() => setViewingCustomer(null)}
        />
      )}
    </div>
  );
}

function CustomerDetail({ c, entries, walletOf, onEdit, onDelete, onViewPanel }) {
  const cEntries = entries.filter((e) => e.customerId === c.id);
  const totalL = cEntries.reduce((s, e) => s + e.liters, 0);
  const avgFat = cEntries.length ? cEntries.reduce((s, e) => s + e.fat, 0) / cEntries.length : 0;
  const isPremium = avgFat >= 6;
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div style={{ width: 50, height: 50, borderRadius: 14, background: `linear-gradient(135deg, ${P.accentSoft}, #EAD3A0)`, color: "#8A5F1C", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 18 }}>
          {c.name.charAt(0)}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{c.name}</div>
          <div style={{ fontSize: 12, color: P.subtext }}>ID #{c.code}</div>
        </div>
        {cEntries.length >= 3 && (
          <div style={{
            display: "flex", alignItems: "center", gap: 4, background: isPremium ? P.walletSoft : "#F0EFE9",
            color: isPremium ? P.wallet : P.subtext, borderRadius: 20, padding: "5px 10px", fontSize: 10.5, fontWeight: 700,
          }}>
            <Award size={12} /> {isPremium ? "प्रिमियम" : "नियमित"}
          </div>
        )}
      </div>
      <DetailRow icon={Phone} label="मोबाईल" value={c.mobile} />
      {c.email && <DetailRow icon={User} label="ईमेल" value={c.email} />}
      <DetailRow icon={CreditCard} label="आधार" value={maskAadhar(c.aadhar)} />
      <DetailRow icon={Landmark} label="बँक" value={`${c.bankName || "—"} · ${c.ifsc || "—"}`} />
      <DetailRow icon={Building2} label="खाते क्र." value={maskAcc(c.accNo)} />
      <div style={{ display: "flex", gap: 10, margin: "14px 0" }}>
        <div style={{ flex: 1, background: P.walletSoft, borderRadius: 12, padding: 10, textAlign: "center" }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: P.wallet }}>{inr(walletOf(c.id))}</div>
          <div style={{ fontSize: 10.5, color: P.subtext }}>वॉलेट बॅलन्स</div>
        </div>
        <div style={{ flex: 1, background: "#F0F0EA", borderRadius: 12, padding: 10, textAlign: "center" }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{totalL.toFixed(1)}L</div>
          <div style={{ fontSize: 10.5, color: P.subtext }}>एकूण दूध</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <button onClick={onViewPanel} style={{ ...St.primaryBtn, flex: 1, background: P.wallet, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <Eye size={14} /> पूर्ण पॅनल पहा
        </button>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={onEdit} style={{ ...St.secondaryBtn, flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <Edit2 size={14} /> एडिट
        </button>
        <button onClick={onDelete} style={{ ...St.secondaryBtn, flex: 1, color: P.danger, borderColor: P.dangerSoft, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <Trash2 size={14} /> काढा
        </button>
      </div>
    </div>
  );
}
function DetailRow({ icon: Icon, label, value }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 0", borderBottom: `1px solid ${P.border}` }}>
      <Icon size={14} color={P.subtext} />
      <span style={{ fontSize: 11.5, color: P.subtext, width: 76, flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 500 }}>{value}</span>
    </div>
  );
}
function Row({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, padding: "3px 0" }}>
      <span style={{ color: P.subtext }}>{label}</span>
      <span style={{ fontWeight: 600 }}>{value}</span>
    </div>
  );
}

function CustomerForm({ initial, onClose, onSave }) {
  const [f, setF] = useState({
    name: "", mobile: "", email: "", aadhar: "", bankName: "", ifsc: "", accNo: "",
    ...initial,
  });
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const canSave = f.name.trim() && f.mobile.trim().length === 10;

  return (
    <Modal title={initial.id ? "कस्टमर एडिट करा" : "नवीन कस्टमर"} onClose={onClose}>
      <Field label="पूर्ण नाव *"><input style={St.input} value={f.name} onChange={set("name")} placeholder="उदा. रमेश पाटील" /></Field>
      <Field label="मोबाईल नंबर *">
        <input style={St.input} value={f.mobile} maxLength={10} type="tel"
          onChange={(e) => setF((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, "").slice(0, 10) }))} placeholder="9876543210" />
      </Field>
      <Field label="ईमेल आयडी"><input style={St.input} value={f.email} onChange={set("email")} placeholder="optional" /></Field>
      <div style={{ background: P.warnSoft, borderRadius: 10, padding: "8px 10px", fontSize: 11, color: P.warn, marginBottom: 12, display: "flex", gap: 6, alignItems: "flex-start" }}>
        <AlertCircle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
        डेमोसाठी फक्त डमी आधार/बँक नंबर टाका — खरी माहिती नको.
      </div>
      <Field label="आधार नंबर">
        <input style={St.input} value={f.aadhar} maxLength={12} inputMode="numeric"
          onChange={(e) => setF((p) => ({ ...p, aadhar: e.target.value.replace(/\D/g, "") }))} placeholder="1234 5678 9012" />
      </Field>
      <Field label="बँकेचे नाव"><input style={St.input} value={f.bankName} onChange={set("bankName")} placeholder="उदा. SBI" /></Field>
      <Field label="IFSC कोड"><input style={St.input} value={f.ifsc} onChange={set("ifsc")} placeholder="SBIN0001234" /></Field>
      <Field label="बँक खाते नंबर">
        <input style={St.input} value={f.accNo} inputMode="numeric"
          onChange={(e) => setF((p) => ({ ...p, accNo: e.target.value.replace(/\D/g, "") }))} placeholder="XXXXXXXXXXXX" />
      </Field>
      <button disabled={!canSave} onClick={() => onSave(f)} style={{ ...St.primaryBtn, width: "100%", opacity: canSave ? 1 : 0.5, marginTop: 4 }}>
        {initial.id ? "बदल जतन करा" : "कस्टमर तयार करा"}
      </button>
    </Modal>
  );
}

/* ---------------- Admin: Milk Entry ---------------- */
function AdminEntry({ customers, entries, setEntries, txns, setTxns, rates, showToast, currentDairyId }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [shift, setShift] = useState(nowShift());
  const [liters, setLiters] = useState("");
  const [fat, setFat] = useState("");
  const [snf, setSnf] = useState("");
  const [editing, setEditing] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);

  const results = query
    ? customers.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()) || c.mobile.includes(query) || c.code.includes(query))
    : [];

  const today = todayISO();
  const already = selected
    ? entries.find((e) => e.customerId === selected.id && e.date === today && e.shift === shift)
    : null;

  const rate = (Number(fat || 0) * rates.fatRate + Number(snf || 0) * rates.snfRate) / 10;
  const amount = rate * Number(liters || 0);
  const canSave = selected && !already && Number(liters) > 0 && Number(fat) > 0;

  const save = () => {
    const entryId = uid();
    setEntries((prev) => [{
      id: entryId, dairyId: currentDairyId, customerId: selected.id, date: today, shift,
      liters: Number(liters), fat: Number(fat), snf: Number(snf || 0),
      rate: Number(rate.toFixed(2)), amount: Number(amount.toFixed(2)), createdAt: Date.now(),
    }, ...prev]);
    setTxns((prev) => [{
      id: uid(), dairyId: currentDairyId, txnId: genTxnId("ML"), customerId: selected.id, type: "credit", amount: Number(amount.toFixed(2)),
      reason: `दूध एन्ट्री (${shift === "morning" ? "सकाळ" : "संध्याकाळ"})`, status: "completed",
      linkedEntryId: entryId, createdAt: Date.now(),
    }, ...prev]);
    setLiters(""); setFat(""); setSnf(""); setSelected(null); setQuery("");
    showToast && showToast(`एन्ट्री जतन झाली — ${inr(amount.toFixed(2))} ✓`);
  };

  const todaysList = entries.filter((e) => e.date === today).sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div>
      <Card title="नवीन मिल्क एन्ट्री" icon={Milk}>
        {!selected ? (
          <div>
            <div style={{ position: "relative", marginBottom: 10 }}>
              <Search size={15} color={P.subtext} style={{ position: "absolute", left: 12, top: 11 }} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="मोबाईल किंवा कस्टमर ID टाका..."
                style={{ ...St.input, paddingLeft: 34 }} />
            </div>
            {results.length > 0 && (
              <div style={{ border: `1px solid ${P.border}`, borderRadius: 12, overflow: "hidden" }}>
                {results.slice(0, 6).map((c) => (
                  <button key={c.id} onClick={() => setSelected(c)} style={{
                    width: "100%", display: "flex", alignItems: "center", gap: 10, padding: 10,
                    background: "#fff", border: "none", borderBottom: `1px solid ${P.border}`, textAlign: "left",
                  }}>
                    <Avatar name={c.name} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: P.subtext }}>{c.mobile} · #{c.code}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {customers.length === 0 && <Empty text="आधी कस्टमर जोडा" />}
          </div>
        ) : (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#F5F4EE", borderRadius: 12, padding: 10, marginBottom: 12 }}>
              <Avatar name={selected.name} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{selected.name}</div>
                <div style={{ fontSize: 11, color: P.subtext }}>{selected.mobile}</div>
              </div>
              <button onClick={() => { setSelected(null); setQuery(""); }} style={St.iconBtnGhost}><X size={16} /></button>
            </div>

            <Field label="सत्र (Shift)">
              <div style={{ display: "flex", gap: 8 }}>
                {[["morning", "सकाळ", Sun], ["evening", "संध्याकाळ", Moon]].map(([k, l, Icon]) => {
                  const taken = entries.some((e) => e.customerId === selected.id && e.date === today && e.shift === k);
                  return (
                    <button key={k} disabled={taken} onClick={() => setShift(k)} style={{
                      flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "10px 0",
                      borderRadius: 11, border: shift === k ? `2px solid ${P.primary}` : `1px solid ${P.border}`,
                      background: taken ? "#F0EFE9" : shift === k ? "#EAF1EC" : "#fff",
                      color: taken ? P.subtext : shift === k ? P.primary : P.text,
                      fontWeight: 600, fontSize: 13, opacity: taken ? 0.6 : 1,
                    }}>
                      <Icon size={14} /> {l} {taken && "✓"}
                    </button>
                  );
                })}
              </div>
            </Field>

            {already ? (
              <div style={{ background: P.warnSoft, borderRadius: 12, padding: 12, fontSize: 12.5, color: P.warn, textAlign: "center" }}>
                या सत्रासाठी आधीच एन्ट्री झाली आहे ({already.liters}L, {inr(already.amount)})
              </div>
            ) : (
              <>
                <div style={{ display: "flex", gap: 10 }}>
                  <Field label="लिटर" style={{ flex: 1 }}>
                    <input style={St.input} type="number" inputMode="decimal" value={liters} onChange={(e) => setLiters(e.target.value)} placeholder="0.0" />
                  </Field>
                  <Field label="फॅट %" style={{ flex: 1 }}>
                    <input style={St.input} type="number" inputMode="decimal" value={fat} onChange={(e) => setFat(e.target.value)} placeholder="0.0" />
                  </Field>
                  <Field label="SNF %" style={{ flex: 1 }}>
                    <input style={St.input} type="number" inputMode="decimal" value={snf} onChange={(e) => setSnf(e.target.value)} placeholder="0.0" />
                  </Field>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: P.accentSoft, borderRadius: 12, padding: "10px 14px", margin: "4px 0 12px" }}>
                  <span style={{ fontSize: 12, color: "#7A5A1E" }}>दर/लिटर: {inr(rate.toFixed(2))}</span>
                  <span style={{ fontWeight: 700, fontSize: 16, color: P.accent }}>{inr(amount.toFixed(2))}</span>
                </div>
                <button disabled={!canSave} onClick={save} style={{ ...St.primaryBtn, width: "100%", opacity: canSave ? 1 : 0.5 }}>
                  एन्ट्री जतन करा
                </button>
              </>
            )}
          </div>
        )}
      </Card>

      <Card title="आजचा दर तक्ता" icon={Award} right={<span style={{ fontSize: 10, color: P.subtext }}>संदर्भासाठी</span>}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          {[[3.5, 8.0], [4.0, 8.5], [5.5, 9.0], [6.5, 9.0]].map(([f, s], i) => {
            const r = (f * rates.fatRate + s * rates.snfRate) / 10;
            return (
              <div key={i} style={{ background: "#F5F4EE", borderRadius: 11, padding: "9px 6px", textAlign: "center" }}>
                <div style={{ fontSize: 10, color: P.subtext, marginBottom: 3 }}>F {f} · S {s}</div>
                <div style={{ fontWeight: 700, fontSize: 13, color: P.accent }}>{inr(r.toFixed(2))}</div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card title="आजच्या सर्व एन्ट्रीज (एडिट/डिलीट)" icon={ClipboardList}>
        {todaysList.length === 0 ? <Empty text="अजून एन्ट्री नाही" /> : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {todaysList.map((e) => {
              const c = customers.find((c) => c.id === e.customerId);
              return (
                <div key={e.id} style={St.row}>
                  <ShiftIcon shift={e.shift} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{c ? c.name : "—"}</div>
                      {e.edited && (
                        <span style={{ background: P.warnSoft, color: P.warn, borderRadius: 8, padding: "1px 6px", fontSize: 9, fontWeight: 700 }}>सुधारित</span>
                      )}
                    </div>
                    <div style={{ fontSize: 11, color: P.subtext }}>{e.liters}L · फॅट {e.fat} · SNF {e.snf} · {inr(e.amount)}</div>
                  </div>
                  <button onClick={() => setEditing(e)} style={St.iconBtnGhost}><Edit2 size={14} /></button>
                  <button onClick={() => setConfirmDel(e)} style={St.iconBtnGhost}><Trash2 size={14} color={P.danger} /></button>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {editing && (
        <EditEntryModal
          entry={editing} rates={rates}
          onClose={() => setEditing(null)}
          onSave={(upd) => {
            setEntries((prev) => prev.map((e) => (e.id === editing.id ? {
              ...e, ...upd,
              edited: true,
              editHistory: [...(e.editHistory || []), {
                at: Date.now(),
                before: { liters: e.liters, fat: e.fat, snf: e.snf, amount: e.amount },
              }],
              editSeen: false,
            } : e)));
            setTxns((prev) => prev.map((tx) => (tx.linkedEntryId === editing.id ? { ...tx, amount: upd.amount } : tx)));
            showToast && showToast("एन्ट्री अपडेट झाली — कस्टमरला सूचना जाईल ✓");
            setEditing(null);
          }}
        />
      )}

      {confirmDel && (
        <Modal title="ही एन्ट्री काढायची?" onClose={() => setConfirmDel(null)}>
          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button onClick={() => setConfirmDel(null)} style={{ ...St.secondaryBtn, flex: 1 }}>रद्द करा</button>
            <button
              onClick={() => {
                setEntries((prev) => prev.filter((e) => e.id !== confirmDel.id));
                setTxns((prev) => prev.filter((tx) => tx.linkedEntryId !== confirmDel.id));
                showToast && showToast("एन्ट्री काढली", "error");
                setConfirmDel(null);
              }}
              style={{ ...St.primaryBtn, flex: 1, background: P.danger }}
            >
              काढा
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function EditEntryModal({ entry, rates, onClose, onSave }) {
  const [liters, setLiters] = useState(entry.liters);
  const [fat, setFat] = useState(entry.fat);
  const [snf, setSnf] = useState(entry.snf);
  const rate = (Number(fat || 0) * rates.fatRate + Number(snf || 0) * rates.snfRate) / 10;
  const amount = rate * Number(liters || 0);

  return (
    <Modal title="एन्ट्री एडिट करा" onClose={onClose}>
      <div style={{ display: "flex", gap: 10 }}>
        <Field label="लिटर" style={{ flex: 1 }}><input style={St.input} type="number" value={liters} onChange={(e) => setLiters(e.target.value)} /></Field>
        <Field label="फॅट %" style={{ flex: 1 }}><input style={St.input} type="number" value={fat} onChange={(e) => setFat(e.target.value)} /></Field>
        <Field label="SNF %" style={{ flex: 1 }}><input style={St.input} type="number" value={snf} onChange={(e) => setSnf(e.target.value)} /></Field>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", background: P.accentSoft, borderRadius: 12, padding: "10px 14px", margin: "4px 0 14px" }}>
        <span style={{ fontSize: 12, color: "#7A5A1E" }}>नवीन रक्कम</span>
        <span style={{ fontWeight: 700, fontSize: 16, color: P.accent }}>{inr(amount.toFixed(2))}</span>
      </div>
      <button
        onClick={() => onSave({ liters: Number(liters), fat: Number(fat), snf: Number(snf), rate: Number(rate.toFixed(2)), amount: Number(amount.toFixed(2)) })}
        style={{ ...St.primaryBtn, width: "100%" }}
      >
        बदल जतन करा
      </button>
    </Modal>
  );
}

/* ---------------- Admin: Payments (credit/debit + withdrawals) ---------------- */
function AdminPayments({ customers, entries, txns, setTxns, walletOf, showToast, dairyName, currentDairyId }) {
  const [sub, setSub] = useState("ledger"); // ledger | withdrawals | salary

  const pendingW = txns.filter((tx) => tx.reason === "विथड्रॉवल" && (tx.status === "pending" || tx.status === "approved"));

  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {[["ledger", "क्रेडिट/डेबिट", Wallet], ["salary", "पगार", CalendarDays], ["withdrawals", `विथड्रॉवल${pendingW.length ? ` (${pendingW.length})` : ""}`, Landmark]].map(([k, l, Icon]) => (
          <button key={k} onClick={() => setSub(k)} style={{
            flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: "10px 2px",
            borderRadius: 12, border: sub === k ? `2px solid ${P.wallet}` : `1px solid ${P.border}`,
            background: sub === k ? P.walletSoft : "#fff", color: sub === k ? P.wallet : P.text,
            fontWeight: 600, fontSize: 11.5,
          }}>
            <Icon size={13} /> {l}
          </button>
        ))}
      </div>

      {sub === "ledger" && <CreditDebitPanel customers={customers} txns={txns} setTxns={setTxns} walletOf={walletOf} showToast={showToast} currentDairyId={currentDairyId} />}
      {sub === "salary" && <SalaryPanel customers={customers} entries={entries} txns={txns} setTxns={setTxns} walletOf={walletOf} showToast={showToast} dairyName={dairyName} currentDairyId={currentDairyId} />}
      {sub === "withdrawals" && <WithdrawalsPanel customers={customers} txns={txns} setTxns={setTxns} showToast={showToast} />}
    </div>
  );
}

function CreditDebitPanel({ customers, txns, setTxns, walletOf, showToast, currentDairyId }) {
  const [customerId, setCustomerId] = useState(customers[0]?.id || "");
  const [type, setType] = useState("credit");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState(REASONS_CREDIT[0]);

  useEffect(() => { setReason(type === "credit" ? REASONS_CREDIT[0] : REASONS_DEBIT[0]); }, [type]);

  const canSave = customerId && Number(amount) > 0;
  const save = () => {
    setTxns((prev) => [{
      id: uid(), dairyId: currentDairyId, txnId: genTxnId(type === "credit" ? "CR" : "DR"), customerId, type, amount: Number(amount), reason, status: "completed", createdAt: Date.now(),
    }, ...prev]);
    showToast && showToast(`${type === "credit" ? "जमा" : "वजा"} झाले — ${inr(amount)} ✓`);
    setAmount("");
  };

  const recent = txns.filter((tx) => !tx.linkedEntryId && tx.reason !== "विथड्रॉवल").slice(0, 10);

  return (
    <div>
      <Card title="पेमेंट क्रेडिट / डेबिट" icon={Wallet}>
        <Field label="कस्टमर निवडा">
          <select style={St.input} value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            {customers.map((c) => <option key={c.id} value={c.id}>#{c.code} · {c.name}</option>)}
          </select>
        </Field>
        {customerId && (
          <div style={{ fontSize: 11.5, color: P.subtext, marginBottom: 10 }}>
            सध्याचा बॅलन्स: <b style={{ color: P.wallet }}>{inr(walletOf(customerId))}</b>
          </div>
        )}
        <Field label="प्रकार">
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => setType("credit")} style={{
              flex: 1, padding: "10px 0", borderRadius: 11, fontWeight: 600, fontSize: 13,
              border: type === "credit" ? `2px solid ${P.wallet}` : `1px solid ${P.border}`,
              background: type === "credit" ? P.walletSoft : "#fff", color: type === "credit" ? P.wallet : P.text,
            }}>+ जमा (Credit)</button>
            <button onClick={() => setType("debit")} style={{
              flex: 1, padding: "10px 0", borderRadius: 11, fontWeight: 600, fontSize: 13,
              border: type === "debit" ? `2px solid ${P.danger}` : `1px solid ${P.border}`,
              background: type === "debit" ? P.dangerSoft : "#fff", color: type === "debit" ? P.danger : P.text,
            }}>− वजा (Debit)</button>
          </div>
        </Field>
        <Field label="रक्कम">
          <input style={St.input} type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" />
        </Field>
        <Field label="कारण">
          <select style={St.input} value={reason} onChange={(e) => setReason(e.target.value)}>
            {(type === "credit" ? REASONS_CREDIT : REASONS_DEBIT).map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>
        <button disabled={!canSave} onClick={save} style={{ ...St.primaryBtn, width: "100%", opacity: canSave ? 1 : 0.5 }}>
          {type === "credit" ? "जमा करा" : "वजा करा"}
        </button>
      </Card>

      <Card title="अलीकडील व्यवहार" icon={ClipboardList}>
        {recent.length === 0 ? <Empty text="अजून व्यवहार नाही" /> : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {recent.map((tx) => {
              const c = customers.find((c) => c.id === tx.customerId);
              return (
                <div key={tx.id} style={St.row}>
                  {tx.type === "credit"
                    ? <ArrowDownLeft size={16} color={P.wallet} />
                    : <ArrowUpRight size={16} color={P.danger} />}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{c ? c.name : "—"}</div>
                    <div style={{ fontSize: 11, color: P.subtext }}>{tx.reason}</div>
                    {tx.txnId && <div style={{ fontSize: 9.5, color: P.subtext, fontFamily: "monospace" }}>{tx.txnId}</div>}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: tx.type === "credit" ? P.wallet : P.danger }}>
                    {tx.type === "credit" ? "+" : "−"}{inr(tx.amount)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------------- Admin: Salary / Payroll settlement ---------------- */
function SalaryPanel({ customers, entries, txns, setTxns, walletOf, showToast, dairyName, currentDairyId }) {
  const [customerId, setCustomerId] = useState(customers[0]?.id || "");
  const [mode, setMode] = useState("auto"); // auto | manual
  const [from, setFrom] = useState("");
  const [to, setTo] = useState(todayISO());
  const [receiptTxn, setReceiptTxn] = useState(null);

  const pastSalaries = txns.filter((tx) => tx.customerId === customerId && tx.reason === "पगार").sort((a, b) => b.createdAt - a.createdAt);
  const lastSalary = pastSalaries[0];

  const custEntries = useMemo(() => entries.filter((e) => e.customerId === customerId).sort((a, b) => a.date.localeCompare(b.date) || a.shift.localeCompare(b.shift)), [entries, customerId]);
  const firstEntryDate = custEntries[0]?.date;

  useEffect(() => {
    if (mode === "auto") {
      const start = lastSalary ? addDaysISO(lastSalary.periodTo, 1) : (firstEntryDate || todayISO());
      setFrom(start);
      setTo(todayISO());
    }
  }, [mode, customerId, lastSalary?.periodTo, firstEntryDate]);

  const periodEntries = useMemo(() => {
    if (!from || !to) return [];
    return custEntries.filter((e) => e.date >= from && e.date <= to);
  }, [custEntries, from, to]);

  const totalLiters = periodEntries.reduce((s, e) => s + e.liters, 0);
  const totalAmount = periodEntries.reduce((s, e) => s + e.amount, 0);
  const avgFat = totalLiters > 0 ? periodEntries.reduce((s, e) => s + e.fat * e.liters, 0) / totalLiters : 0;
  const avgSnf = totalLiters > 0 ? periodEntries.reduce((s, e) => s + e.snf * e.liters, 0) / totalLiters : 0;

  const canPay = customerId && periodEntries.length > 0 && from <= to;
  const walletBal = customerId ? walletOf(customerId) : 0;

  const paySalary = () => {
    const txn = {
      id: uid(), dairyId: currentDairyId, txnId: genTxnId("SAL"), customerId, type: "debit", amount: Number(totalAmount.toFixed(2)),
      reason: "पगार", status: "completed", createdAt: Date.now(), completedAt: Date.now(),
      periodFrom: from, periodTo: to, entryIds: periodEntries.map((e) => e.id),
      totalLiters: Number(totalLiters.toFixed(1)), avgFat: Number(avgFat.toFixed(2)), avgSnf: Number(avgSnf.toFixed(2)),
    };
    setTxns((prev) => [txn, ...prev]);
    showToast && showToast(`पगार पूर्ण झाली — ${inr(txn.amount)} ✓`);
    setReceiptTxn(txn);
  };

  const customer = customers.find((c) => c.id === customerId);

  return (
    <div>
      <Card title="कस्टमरची पगार करा" icon={CalendarDays}>
        {customers.length === 0 ? <Empty text="आधी कस्टमर जोडा" /> : (
          <>
            <Field label="कस्टमर निवडा">
              <select style={St.input} value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                {customers.map((c) => <option key={c.id} value={c.id}>#{c.code} · {c.name}</option>)}
              </select>
            </Field>

            <div style={{ fontSize: 11.5, color: P.subtext, marginBottom: 12 }}>
              सध्याचा वॉलेट बॅलन्स: <b style={{ color: P.wallet }}>{inr(walletBal)}</b>
              {lastSalary && <> · मागील पगार <b>{fmtDate(lastSalary.periodTo)}</b> पर्यंत झाली</>}
            </div>

            <Field label="कालावधी">
              <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                <button onClick={() => setMode("auto")} style={{
                  flex: 1, padding: "9px 4px", borderRadius: 10, fontSize: 12, fontWeight: 600,
                  border: mode === "auto" ? `2px solid ${P.wallet}` : `1px solid ${P.border}`,
                  background: mode === "auto" ? P.walletSoft : "#fff", color: mode === "auto" ? P.wallet : P.text,
                }}>
                  मागील पगारपासून आजपर्यंत
                </button>
                <button onClick={() => setMode("manual")} style={{
                  flex: 1, padding: "9px 4px", borderRadius: 10, fontSize: 12, fontWeight: 600,
                  border: mode === "manual" ? `2px solid ${P.wallet}` : `1px solid ${P.border}`,
                  background: mode === "manual" ? P.walletSoft : "#fff", color: mode === "manual" ? P.wallet : P.text,
                }}>
                  मॅन्युअली निवडा
                </button>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <Field label="पासून" style={{ flex: 1 }}>
                  <input style={St.input} type="date" value={from} max={to} onChange={(e) => { setMode("manual"); setFrom(e.target.value); }} />
                </Field>
                <Field label="पर्यंत" style={{ flex: 1 }}>
                  <input style={St.input} type="date" value={to} min={from} max={todayISO()} onChange={(e) => { setMode("manual"); setTo(e.target.value); }} />
                </Field>
              </div>
            </Field>

            {periodEntries.length === 0 ? (
              <Empty text="या कालावधीत दूध एन्ट्री नाही" />
            ) : (
              <>
                <div style={{ border: `1px solid ${P.border}`, borderRadius: 12, overflow: "hidden", marginBottom: 12 }}>
                  <div style={{ maxHeight: 180, overflowY: "auto" }}>
                    {periodEntries.map((e) => (
                      <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderBottom: `1px solid ${P.border}`, fontSize: 11.5 }}>
                        {e.shift === "morning" ? <Sun size={12} color={P.morning} /> : <Moon size={12} color={P.evening} />}
                        <span style={{ flex: 1, color: P.subtext }}>{fmtDate(e.date)}</span>
                        <span>{e.liters}L</span>
                        <span style={{ color: P.subtext }}>F{e.fat}/S{e.snf}</span>
                        <span style={{ fontWeight: 700, width: 62, textAlign: "right" }}>{inr(e.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
                  <SummaryBox label="एकूण लिटर" value={`${totalLiters.toFixed(1)}L`} />
                  <SummaryBox label="सरासरी फॅट / SNF" value={`${avgFat.toFixed(1)} / ${avgSnf.toFixed(1)}`} />
                  <SummaryBox label="एकूण दिवस" value={new Set(periodEntries.map((e) => e.date)).size} />
                  <SummaryBox label="एकूण पगार रक्कम" value={inr(totalAmount.toFixed(2))} highlight />
                </div>

                <button disabled={!canPay} onClick={paySalary} style={{ ...St.primaryBtn, width: "100%", background: P.wallet, opacity: canPay ? 1 : 0.5 }}>
                  पगार करा — {inr(totalAmount.toFixed(2))}
                </button>
              </>
            )}
          </>
        )}
      </Card>

      {pastSalaries.length > 0 && (
        <Card title="मागील पगार इतिहास" icon={ClipboardList}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {pastSalaries.map((tx) => (
              <button key={tx.id} onClick={() => setReceiptTxn(tx)} style={{ ...St.row, width: "100%", background: "transparent", border: "none", borderBottom: `1px solid ${P.border}`, textAlign: "left" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{fmtDate(tx.periodFrom)} — {fmtDate(tx.periodTo)}</div>
                  <div style={{ fontSize: 10.5, color: P.subtext }}>{tx.totalLiters}L · {tx.txnId}</div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 13, color: P.wallet }}>{inr(tx.amount)}</div>
                <ChevronRight size={14} color={P.subtext} />
              </button>
            ))}
          </div>
        </Card>
      )}

      {receiptTxn && customer && (
        <SalaryReceiptModal txn={receiptTxn} customer={customer} entries={entries} dairyName={dairyName} onClose={() => setReceiptTxn(null)} />
      )}
    </div>
  );
}

function SummaryBox({ label, value, highlight }) {
  return (
    <div style={{
      background: highlight ? P.accentSoft : "#F5F4EE", borderRadius: 11, padding: "10px 12px", textAlign: "center",
    }}>
      <div style={{ fontWeight: 700, fontSize: highlight ? 16 : 14, color: highlight ? P.accent : P.text }}>{value}</div>
      <div style={{ fontSize: 10, color: P.subtext, marginTop: 2 }}>{label}</div>
    </div>
  );
}

function SalaryReceiptModal({ txn, customer, entries, dairyName, onClose }) {
  const periodEntries = entries
    .filter((e) => (txn.entryIds || []).includes(e.id))
    .sort((a, b) => a.date.localeCompare(b.date) || a.shift.localeCompare(b.shift));

  return (
    <div style={St.modalOverlay} className="no-print">
      <div style={{ ...St.modalCard, maxHeight: "88vh", overflowY: "auto" }} className="print-area">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }} className="no-print">
          <div style={{ fontWeight: 700, fontSize: 15 }}>पगार पावती</div>
          <button onClick={onClose} style={St.iconBtnGhost}><X size={18} /></button>
        </div>

        <div style={{ border: `1.5px dashed ${P.border}`, borderRadius: 14, padding: 18 }}>
          <div style={{ textAlign: "center", marginBottom: 14 }}>
            <div style={{ fontFamily: "'Fraunces',serif", fontWeight: 700, fontSize: 19, color: P.primary }}>{dairyName}</div>
            <div style={{ fontSize: 11, color: P.subtext }}>पगार पावती (Salary Receipt)</div>
          </div>
          <Row label="कस्टमर" value={`${customer.name} (#${customer.code})`} />
          <Row label="मोबाईल" value={customer.mobile} />
          <Row label="कालावधी" value={`${fmtDate(txn.periodFrom)} — ${fmtDate(txn.periodTo)}`} />
          <Row label="ट्रान्झॅक्शन ID" value={txn.txnId} />
          <div style={{ borderTop: `1px solid ${P.border}`, margin: "10px 0" }} />

          <div style={{ maxHeight: 220, overflowY: "auto", marginBottom: 8 }}>
            {periodEntries.map((e) => (
              <div key={e.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, padding: "4px 0", color: P.subtext }}>
                <span>{fmtDate(e.date)} · {e.shift === "morning" ? "सकाळ" : "संध्याकाळ"}</span>
                <span>{e.liters}L · F{e.fat}/S{e.snf}</span>
                <span style={{ color: P.text, fontWeight: 600 }}>{inr(e.amount)}</span>
              </div>
            ))}
          </div>
          <div style={{ borderTop: `1px solid ${P.border}`, margin: "10px 0" }} />

          <Row label="एकूण लिटर" value={`${txn.totalLiters} L`} />
          <Row label="सरासरी फॅट" value={`${txn.avgFat}%`} />
          <Row label="सरासरी SNF" value={`${txn.avgSnf}%`} />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>एकूण पगार</span>
            <span style={{ fontWeight: 700, fontSize: 18, color: P.wallet }}>{inr(txn.amount)}</span>
          </div>
        </div>

        <div className="no-print" style={{ marginTop: 16 }}>
          <button onClick={() => window.print()} style={{ ...St.secondaryBtn, width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <Printer size={15} /> प्रिंट करा
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Admin: Withdrawals (approve / reject / mark paid) ---------------- */
function WithdrawalsPanel({ customers, txns, setTxns, showToast }) {
  const pending = txns.filter((tx) => tx.reason === "विथड्रॉवल" && tx.status === "pending");
  const processing = txns.filter((tx) => tx.reason === "विथड्रॉवल" && tx.status === "approved");
  const history = txns.filter((tx) => tx.reason === "विथड्रॉवल" && (tx.status === "completed" || tx.status === "rejected")).slice(0, 10);

  const approve = (tx) => {
    setTxns((prev) => prev.map((t) => (t.id === tx.id ? { ...t, status: "approved", approvedAt: Date.now() } : t)));
    showToast && showToast("विनंती मंजूर — आता पेमेंट ट्रान्सफर करा ✓");
  };
  const reject = (tx) => {
    setTxns((prev) => prev.map((t) => (t.id === tx.id ? { ...t, status: "rejected", rejectedAt: Date.now() } : t)));
    showToast && showToast("विथड्रॉवल नाकारले", "error");
  };
  const markPaid = (tx) => {
    setTxns((prev) => prev.map((t) => (t.id === tx.id ? { ...t, status: "completed", completedAt: Date.now(), utr: genUTR() } : t)));
    showToast && showToast("पेमेंट पूर्ण झाले — बँकेत जमा ✓");
  };

  return (
    <div>
      <Card title="प्रलंबित विनंत्या" icon={Clock}>
        {pending.length === 0 ? <Empty text="कोणतीही नवीन विनंती नाही" /> : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {pending.map((tx) => {
              const c = customers.find((c) => c.id === tx.customerId);
              return (
                <div key={tx.id} style={{ border: `1px solid ${P.border}`, borderRadius: 12, padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{c ? c.name : "—"}</div>
                      <div style={{ fontSize: 11, color: P.subtext }}>{c ? `${maskAcc(c.accNo)} · ${c.bankName}` : ""}</div>
                      {tx.txnId && <div style={{ fontSize: 9.5, color: P.subtext, fontFamily: "monospace", marginTop: 2 }}>{tx.txnId}</div>}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: P.wallet }}>{inr(tx.amount)}</div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => reject(tx)} style={{ ...St.secondaryBtn, flex: 1, color: P.danger, fontSize: 12.5, padding: "9px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                      <XCircle size={13} /> नाकारा
                    </button>
                    <button onClick={() => approve(tx)} style={{ ...St.primaryBtn, flex: 1, background: P.wallet, fontSize: 12.5, padding: "9px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                      <Check size={13} /> मंजूर करा
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card title={`पेमेंट ट्रान्सफर करायचे बाकी${processing.length ? ` (${processing.length})` : ""}`} icon={Landmark}>
        {processing.length === 0 ? <Empty text="काहीही प्रोसेसिंगमध्ये नाही" /> : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {processing.map((tx) => {
              const c = customers.find((c) => c.id === tx.customerId);
              return (
                <div key={tx.id} style={{ border: `1.5px solid ${P.wallet}`, background: P.walletSoft, borderRadius: 12, padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{c ? c.name : "—"}</div>
                      <div style={{ fontSize: 11, color: P.subtext }}>{c ? `${maskAcc(c.accNo)} · ${c.bankName} · ${c.ifsc}` : ""}</div>
                      {tx.txnId && <div style={{ fontSize: 9.5, color: P.subtext, fontFamily: "monospace", marginTop: 2 }}>{tx.txnId}</div>}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: P.wallet }}>{inr(tx.amount)}</div>
                  </div>
                  <button onClick={() => markPaid(tx)} style={{ ...St.primaryBtn, width: "100%", background: P.primary, fontSize: 12.5, padding: "9px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                    <CheckCircle2 size={14} /> बँकेत पैसे पाठवले — पूर्ण करा
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card title="इतिहास" icon={ClipboardList}>
        {history.length === 0 ? <Empty text="इतिहास नाही" /> : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {history.map((tx) => {
              const c = customers.find((c) => c.id === tx.customerId);
              return (
                <div key={tx.id} style={St.row}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{c ? c.name : "—"}</div>
                    <div style={{ fontSize: 11, color: tx.status === "completed" ? P.wallet : P.danger }}>
                      {tx.status === "completed" ? "जमा झाले ✓" : "नाकारले"}
                    </div>
                    {tx.txnId && <div style={{ fontSize: 9.5, color: P.subtext, fontFamily: "monospace" }}>{tx.txnId}{tx.utr ? ` · UTR ${tx.utr}` : ""}</div>}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{inr(tx.amount)}</div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------------- Admin: Analysis ---------------- */
function AdminAnalysis({ customers, entries }) {
  const [period, setPeriod] = useState("monthly");

  const range = useMemo(() => {
    const end = new Date(); const start = new Date();
    if (period === "daily") start.setDate(end.getDate());
    if (period === "weekly") start.setDate(end.getDate() - 6);
    if (period === "monthly") start.setDate(end.getDate() - 29);
    if (period === "yearly") start.setDate(end.getDate() - 364);
    return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
  }, [period]);

  const filtered = entries.filter((e) => e.date >= range.start && e.date <= range.end);
  const totalL = filtered.reduce((s, e) => s + e.liters, 0);
  const totalAmt = filtered.reduce((s, e) => s + e.amount, 0);
  const activeCustomers = new Set(filtered.map((e) => e.customerId)).size;

  const chartData = useMemo(() => {
    const days = period === "yearly" ? 12 : period === "monthly" ? 30 : period === "weekly" ? 7 : 1;
    const buckets = [...Array(days)].map((_, i) => {
      const d = new Date();
      if (period === "yearly") d.setMonth(d.getMonth() - (days - 1 - i));
      else d.setDate(d.getDate() - (days - 1 - i));
      const key = period === "yearly" ? d.toISOString().slice(0, 7) : d.toISOString().slice(0, 10);
      const label = period === "yearly"
        ? d.toLocaleDateString("mr-IN", { month: "short" })
        : d.toLocaleDateString("mr-IN", { day: "2-digit", month: "short" });
      const liters = entries
        .filter((e) => (period === "yearly" ? e.date.slice(0, 7) === key : e.date === key))
        .reduce((s, e) => s + e.liters, 0);
      return { label, liters };
    });
    return buckets;
  }, [entries, period]);

  const periods = [["daily", "आज"], ["weekly", "साप्ताहिक"], ["monthly", "मासिक"], ["yearly", "वार्षिक"]];

  const leaderboard = useMemo(() => {
    const byCustomer = {};
    filtered.forEach((e) => {
      byCustomer[e.customerId] = (byCustomer[e.customerId] || 0) + e.liters;
    });
    return Object.entries(byCustomer)
      .map(([customerId, liters]) => ({ customer: customers.find((c) => c.id === customerId), liters }))
      .filter((x) => x.customer)
      .sort((a, b) => b.liters - a.liters)
      .slice(0, 5);
  }, [filtered, customers]);

  const medalColors = ["#D4AF37", "#A8A9AD", "#B08D57"];

  return (
    <div>
      <Card title="कालावधी" icon={BarChart3}>
        <div style={{ display: "flex", gap: 6 }}>
          {periods.map(([k, l]) => (
            <button key={k} onClick={() => setPeriod(k)} style={{
              flex: 1, padding: "8px 0", borderRadius: 10, fontSize: 12, fontWeight: 600,
              border: period === k ? `2px solid ${P.steel}` : `1px solid ${P.border}`,
              background: period === k ? "#E7EEF5" : "#fff", color: period === k ? P.steel : P.text,
            }}>{l}</button>
          ))}
        </div>
      </Card>

      <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
        <MiniStat icon={Milk} label="एकूण लिटर" value={`${totalL.toFixed(0)}L`} color={P.primary} />
        <MiniStat icon={IndianRupee} label="एकूण रक्कम" value={inr(totalAmt)} color={P.accent} />
        <MiniStat icon={Users} label="सक्रिय कस्टमर" value={activeCustomers} color={P.steel} />
      </div>

      <Card title="कलेक्शन ट्रेंड" icon={BarChart3}>
        <div style={{ height: 170 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="fillA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={P.steel} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={P.steel} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={P.border} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10.5, fill: P.subtext }} axisLine={false} tickLine={false} interval={period === "monthly" ? 4 : 0} />
              <YAxis tick={{ fontSize: 11, fill: P.subtext }} axisLine={false} tickLine={false} width={30} />
              <Tooltip formatter={(v) => [`${v} L`, "दूध"]} contentStyle={{ borderRadius: 10, border: `1px solid ${P.border}`, fontSize: 12 }} />
              <Area type="monotone" dataKey="liters" stroke={P.steel} strokeWidth={2.5} fill="url(#fillA)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card title="टॉप कस्टमर" icon={Award}>
        {leaderboard.length === 0 ? <Empty text="या कालावधीत डेटा नाही" /> : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {leaderboard.map((item, i) => (
              <div key={item.customer.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
                  background: i < 3 ? medalColors[i] : "#EDEBE1", color: i < 3 ? "#fff" : P.subtext,
                  display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 11,
                }}>
                  {i + 1}
                </div>
                <Avatar name={item.customer.name} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{item.customer.name}</div>
                  <div style={{ fontSize: 10.5, color: P.subtext }}>#{item.customer.code}</div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 13, color: P.primary }}>{item.liters.toFixed(1)}L</div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------------- Read-only full customer panel (exact replica, admin view) ---------------- */
function ReadOnlyCustomerPanel({ customer, entries, txns, setTxns, tickets, setTickets, dairyName, showToast, fullAccess, onClose }) {
  const [subTab, setSubTab] = useState("home");
  const balance = txns
    .filter((tx) => tx.customerId === customer.id && tx.status !== "rejected")
    .reduce((s, tx) => s + (tx.type === "credit" ? tx.amount : -tx.amount), 0);

  return (
    <div style={{
      position: "fixed", inset: 0, background: P.bg, zIndex: 80, maxWidth: 480, margin: "0 auto",
      display: "flex", flexDirection: "column", animation: "fadeIn 0.2s ease",
    }}>
      <TopBar
        title={customer.name} subtitle={`#${customer.code} · ${dairyName || ""}`} onBack={onClose}
        extra={
          <div style={{
            display: "flex", alignItems: "center", gap: 5,
            background: fullAccess ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.15)",
            borderRadius: 20, padding: "5px 10px", fontSize: 10.5, fontWeight: 700,
          }}>
            {fullAccess ? <><Building2 size={11} /> Company Full Access</> : <><Eye size={11} /> Admin View</>}
          </div>
        }
      />
      <div style={{ margin: "14px 16px 0", background: `linear-gradient(135deg, ${P.wallet}, #0A4D40)`, borderRadius: 16, padding: 16, color: "#fff" }}>
        <div style={{ fontSize: 11.5, color: "rgba(255,255,255,0.75)", marginBottom: 4 }}>वॉलेट बॅलन्स</div>
        <div style={{ fontSize: 26, fontWeight: 700 }}>{inr(balance)}</div>
      </div>
      <main style={St.main}>
        {subTab === "home" && <CustomerHome me={customer} entries={entries} />}
        {subTab === "entries" && <CustomerEntries me={customer} entries={entries} />}
        {subTab === "transactions" && (
          <CustomerTransactions
            me={customer} entries={entries} txns={txns}
            setTxns={fullAccess ? setTxns : () => {}}
            balance={balance} dairyName={dairyName} showToast={fullAccess ? showToast : undefined}
            readOnly={!fullAccess}
          />
        )}
        {subTab === "tickets" && fullAccess && (
          <CustomerTickets me={customer} tickets={tickets} setTickets={setTickets} showToast={showToast} />
        )}
      </main>
      <BottomNav
        tab={subTab} setTab={setSubTab}
        items={fullAccess ? [
          { key: "home", label: "होम", icon: Home },
          { key: "entries", label: "मिल्क एन्ट्री", icon: Receipt },
          { key: "transactions", label: "ट्रान्झॅक्शन", icon: Wallet },
          { key: "tickets", label: "तक्रार", icon: AlertCircle },
        ] : [
          { key: "home", label: "होम", icon: Home },
          { key: "entries", label: "मिल्क एन्ट्री", icon: Receipt },
          { key: "transactions", label: "ट्रान्झॅक्शन", icon: Wallet },
        ]}
      />
    </div>
  );
}

/* ---------------- Admin: More hub (Analysis / Customer View / सेल) ---------------- */
function AdminMore({ customers, entries, txns, setTxns, tickets, setTickets, dairyName, dairyAddress, showToast, fullAccess }) {
  const [screen, setScreen] = useState(null); // null | 'analysis' | 'customerview' | 'sel' | 'idsearch' | 'tickets'
  const openTicketCount = tickets.filter((t) => t.status !== "resolved").length;

  if (screen) {
    const titles = { analysis: "अ‍ॅनालिसिस", customerview: "कस्टमर व्ह्यू", sel: "सेल — सारांश", idsearch: "ID शोध / ट्रॅक", tickets: "तक्रार तिकीट्स" };
    return (
      <div>
        <BackRow label={titles[screen]} onBack={() => setScreen(null)} />
        {screen === "analysis" && <AdminAnalysis customers={customers} entries={entries} />}
        {screen === "customerview" && (
          <AdminCustomerView
            customers={customers} entries={entries} txns={txns} setTxns={setTxns}
            tickets={tickets} setTickets={setTickets} showToast={showToast}
            dairyName={dairyName} fullAccess={fullAccess}
          />
        )}
        {screen === "sel" && <AdminSelSummary customers={customers} entries={entries} txns={txns} dairyName={dairyName} dairyAddress={dairyAddress} />}
        {screen === "idsearch" && <AdminIdSearch customers={customers} entries={entries} txns={txns} tickets={tickets} />}
        {screen === "tickets" && <AdminTickets customers={customers} tickets={tickets} setTickets={setTickets} showToast={showToast} />}
      </div>
    );
  }

  const items = [
    { key: "analysis", label: "अ‍ॅनालिसिस", desc: "ट्रेंड चार्ट, टॉप कस्टमर", icon: BarChart3, color: P.steel },
    { key: "customerview", label: "कस्टमर व्ह्यू", desc: fullAccess ? "कस्टमरचा पॅनल पूर्ण नियंत्रणासह चालवा (Full Access)" : "कस्टमरचा पॅनल जसाच्या तसा पहा (Read-only)", icon: Eye, color: P.wallet },
    { key: "sel", label: "सेल — सारांश", desc: "आजचे दूध, विथड्रॉवल, पगार, वाटायची रक्कम", icon: PieChart, color: P.accent },
    { key: "idsearch", label: "ID शोध / ट्रॅक", desc: "कोणताही Transaction ID टाकून ट्रॅक करा", icon: Search, color: P.steel },
    { key: "tickets", label: `तक्रार तिकीट्स${openTicketCount ? ` (${openTicketCount})` : ""}`, desc: "कस्टमरच्या तक्रारींचं स्टेटस अपडेट करा", icon: AlertCircle, color: P.danger },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <button
            key={it.key} onClick={() => setScreen(it.key)}
            style={{
              display: "flex", alignItems: "center", gap: 12, padding: 14, borderRadius: 14,
              background: P.card, border: `1px solid ${P.border}`, textAlign: "left",
              boxShadow: "0 2px 10px rgba(30,64,41,0.05)",
            }}
          >
            <div style={{ width: 42, height: 42, borderRadius: 12, background: `${it.color}1A`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Icon size={20} color={it.color} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{it.label}</div>
              <div style={{ fontSize: 11.5, color: P.subtext }}>{it.desc}</div>
            </div>
            <ChevronRight size={18} color={P.subtext} />
          </button>
        );
      })}
    </div>
  );
}
function BackRow({ label, onBack }) {
  return (
    <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 8, background: "transparent", border: "none", padding: "2px 0 16px", color: P.primary, fontWeight: 700, fontSize: 14 }}>
      <ArrowLeft size={16} /> {label}
    </button>
  );
}

/* ---------------- Admin: Customer View (read-only) ---------------- */
function AdminCustomerView({ customers, entries, txns, setTxns, tickets, setTickets, dairyName, showToast, fullAccess }) {
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState(null);

  const results = q
    ? customers.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.mobile.includes(q) || c.code.includes(q))
    : customers;

  return (
    <div>
      {fullAccess && (
        <div style={{
          display: "flex", alignItems: "center", gap: 8, background: P.walletSoft, color: P.wallet,
          borderRadius: 12, padding: "10px 12px", marginBottom: 12, fontSize: 11.5, fontWeight: 600,
        }}>
          <Building2 size={14} /> कंपनी मोड — कस्टमर निवडल्यावर त्याचं संपूर्ण पॅनल नियंत्रित करता येईल
        </div>
      )}
      <div style={{ position: "relative", marginBottom: 12 }}>
        <Search size={15} color={P.subtext} style={{ position: "absolute", left: 12, top: 11 }} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="नाव किंवा मोबाईल नंबर टाका..." style={{ ...St.input, paddingLeft: 34 }} />
      </div>
      {results.length === 0 ? (
        <div style={{ background: P.card, borderRadius: 16, border: `1px solid ${P.border}`, padding: 8 }}>
          <Empty text="कोणी सापडलं नाही" />
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {results.slice(0, 20).map((c) => (
            <button
              key={c.id} onClick={() => setSelected(c)}
              style={{
                display: "flex", alignItems: "center", gap: 12, background: P.card, borderRadius: 14,
                border: `1px solid ${P.border}`, padding: 13, textAlign: "left",
              }}
            >
              <Avatar name={c.name} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{c.name}</div>
                <div style={{ fontSize: 11.5, color: P.subtext }}>{c.mobile} · #{c.code}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 4, color: P.wallet, fontSize: 11, fontWeight: 600 }}>
                {fullAccess ? <><Building2 size={13} /> चालवा</> : <><Eye size={13} /> पहा</>}
              </div>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <ReadOnlyCustomerPanel
          customer={selected} entries={entries} txns={txns} setTxns={setTxns}
          tickets={tickets} setTickets={setTickets} showToast={showToast}
          dairyName={dairyName} fullAccess={fullAccess}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

/* ---------------- Admin: सेल — Summary / Settlement overview ---------------- */
function AdminSelSummary({ customers, entries, txns, dairyName, dairyAddress }) {
  const today = todayISO();
  const todayEntries = entries.filter((e) => e.date === today);
  const todayMilkL = todayEntries.reduce((s, e) => s + e.liters, 0);
  const todayMilkAmt = todayEntries.reduce((s, e) => s + e.amount, 0);

  const isToday = (ts) => ts && new Date(ts).toISOString().slice(0, 10) === today;
  const isPayout = (tx) => tx.reason === "विथड्रॉवल" || tx.reason === "पगार";

  const todayWithdrawals = txns.filter((tx) => tx.reason === "विथड्रॉवल" && tx.status === "completed" && isToday(tx.completedAt));
  const todayWithdrawAmt = todayWithdrawals.reduce((s, tx) => s + tx.amount, 0);

  const todaySalaries = txns.filter((tx) => tx.reason === "पगार" && isToday(tx.completedAt || tx.createdAt));
  const todaySalaryAmt = todaySalaries.reduce((s, tx) => s + tx.amount, 0);

  const allCompletedPayouts = txns.filter((tx) => isPayout(tx) && tx.status === "completed");
  const totalPaidOut = allCompletedPayouts.reduce((s, tx) => s + tx.amount, 0);

  const pendingWithdrawals = txns.filter((tx) => tx.reason === "विथड्रॉवल" && (tx.status === "pending" || tx.status === "approved"));
  const pendingWithdrawAmt = pendingWithdrawals.reduce((s, tx) => s + tx.amount, 0);

  const totalMilkAllTime = entries.reduce((s, e) => s + e.liters, 0);
  const totalAmountAllTime = entries.reduce((s, e) => s + e.amount, 0);

  const balances = customers
    .map((c) => ({
      customer: c,
      balance: txns.filter((tx) => tx.customerId === c.id && tx.status !== "rejected")
        .reduce((s, tx) => s + (tx.type === "credit" ? tx.amount : -tx.amount), 0),
    }))
    .filter((x) => x.balance > 0.5)
    .sort((a, b) => b.balance - a.balance);

  const totalPayable = balances.reduce((s, x) => s + x.balance, 0);

  return (
    <div>
      <div style={{ background: `linear-gradient(135deg, ${P.primary}, ${P.primaryDark})`, borderRadius: 18, padding: 18, color: "#fff", marginBottom: 14 }}>
        <div style={{ fontSize: 13, fontWeight: 700 }}>{dairyName}</div>
        {dairyAddress && (
          <div style={{ fontSize: 10.5, color: "rgba(255,255,255,0.55)", display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
            <MapPin size={10} /> {dairyAddress}
          </div>
        )}
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", margin: "10px 0" }}>{fmtDate(today)} — आजचा सारांश</div>
        <div style={{ display: "flex", gap: 20 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{todayMilkL.toFixed(1)}L</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }}>आजचे दूध</div>
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{inr(todayMilkAmt)}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }}>आजची किंमत</div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
        <MiniStat icon={ArrowUpRight} label="आज विथड्रॉ झाले" value={inr(todayWithdrawAmt)} color={P.wallet} />
        <MiniStat icon={CalendarDays} label="आज पगार दिली" value={inr(todaySalaryAmt)} color={P.accent} />
        <MiniStat icon={Clock} label="प्रलंबित विथड्रॉ" value={inr(pendingWithdrawAmt)} color={P.warn} />
      </div>

      <Card title="एकूण आकडेवारी (सर्वकाळ)" icon={BarChart3}>
        <Row label="एकूण दूध जमा" value={`${totalMilkAllTime.toFixed(1)} लिटर`} />
        <Row label="एकूण किंमत" value={inr(totalAmountAllTime)} />
        <Row label="आतापर्यंत दिलेली रक्कम (विथड्रॉ + पगार)" value={inr(totalPaidOut)} />
        <Row label="अजून वाटायची रक्कम" value={inr(totalPayable)} />
      </Card>

      <Card title={`वाटायची यादी (${balances.length} कस्टमर)`} icon={Wallet}>
        {balances.length === 0 ? <Empty text="सर्वांचे पेमेंट क्लिअर आहे 🎉" /> : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {balances.slice(0, 20).map(({ customer, balance }) => (
              <div key={customer.id} style={St.row}>
                <Avatar name={customer.name} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{customer.name}</div>
                  <div style={{ fontSize: 11, color: P.subtext }}>#{customer.code}</div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 13, color: P.accent }}>{inr(balance)}</div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------------- Admin: ID Search / Track ---------------- */
function AdminIdSearch({ customers, entries, txns, tickets }) {
  const [q, setQ] = useState("");
  const query = q.trim().toUpperCase();

  const txnMatches = query ? txns.filter((tx) => tx.txnId && tx.txnId.toUpperCase().includes(query)) : [];
  const ticketMatches = query ? tickets.filter((t) => t.ticketId && t.ticketId.toUpperCase().includes(query)) : [];

  const typeLabel = (tx) => {
    if (tx.reason === "पगार") return "पगार पेमेंट";
    if (tx.reason === "विथड्रॉवल") return "विथड्रॉवल";
    if (tx.linkedEntryId) return "दूध एन्ट्री जमा";
    return tx.type === "credit" ? "मॅन्युअल जमा" : "मॅन्युअल वजा";
  };
  const statusMeta = (tx) => {
    if (tx.status === "pending") return { l: "प्रलंबित", c: P.warn };
    if (tx.status === "approved") return { l: "प्रोसेसिंग", c: P.steel };
    if (tx.status === "completed") return { l: "पूर्ण", c: P.wallet };
    if (tx.status === "rejected") return { l: "नाकारले", c: P.danger };
    return { l: "", c: P.subtext };
  };

  return (
    <div>
      <div style={{ position: "relative", marginBottom: 14 }}>
        <Search size={15} color={P.subtext} style={{ position: "absolute", left: 12, top: 11 }} />
        <input
          value={q} onChange={(e) => setQ(e.target.value)} placeholder="Transaction ID किंवा Ticket ID टाका..."
          style={{ ...St.input, paddingLeft: 34, fontFamily: "monospace" }}
        />
      </div>

      {!query ? (
        <div style={{ background: P.card, borderRadius: 16, border: `1px solid ${P.border}`, padding: 22, textAlign: "center" }}>
          <Search size={26} color={P.border} style={{ marginBottom: 8 }} />
          <div style={{ fontSize: 12.5, color: P.subtext }}>
            कोणतीही ID टाकून तिचा संपूर्ण तपशील शोधा — मिल्क एन्ट्री, पेमेंट, विथड्रॉवल, पगार किंवा तक्रार तिकीट
          </div>
        </div>
      ) : txnMatches.length === 0 && ticketMatches.length === 0 ? (
        <Empty text="या ID शी जुळणारं काहीही सापडलं नाही" />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {txnMatches.map((tx) => {
            const c = customers.find((c) => c.id === tx.customerId);
            const linkedEntry = tx.linkedEntryId ? entries.find((e) => e.id === tx.linkedEntryId) : null;
            const st = statusMeta(tx);
            return (
              <div key={tx.id} style={{ background: P.card, borderRadius: 14, border: `1px solid ${P.border}`, padding: 14, boxShadow: "0 2px 10px rgba(30,64,41,0.05)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div>
                    <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 13.5 }}>{tx.txnId}</div>
                    <div style={{ fontSize: 11.5, color: P.subtext, marginTop: 2 }}>{typeLabel(tx)}</div>
                  </div>
                  <div style={{ background: `${st.c}1A`, color: st.c, borderRadius: 20, padding: "3px 9px", fontSize: 10.5, fontWeight: 700, flexShrink: 0 }}>{st.l}</div>
                </div>
                <Row label="कस्टमर" value={c ? `${c.name} (#${c.code})` : "—"} />
                <Row label="रक्कम" value={inr(tx.amount)} />
                <Row label="वेळ" value={fmtDateTime(tx.createdAt)} />
                {tx.periodFrom && <Row label="कालावधी" value={`${fmtDate(tx.periodFrom)} — ${fmtDate(tx.periodTo)}`} />}
                {linkedEntry && (
                  <Row label="दूध तपशील" value={`${linkedEntry.liters}L · F${linkedEntry.fat}/S${linkedEntry.snf} · ${linkedEntry.shift === "morning" ? "सकाळ" : "संध्याकाळ"}`} />
                )}
                {tx.utr && <Row label="UTR" value={tx.utr} />}
              </div>
            );
          })}
          {ticketMatches.map((t) => {
            const c = customers.find((c) => c.id === t.customerId);
            const sm = { open: { l: "उघडं", c: P.warn }, in_progress: { l: "प्रगतीत", c: P.steel }, resolved: { l: "सोडवलं", c: P.wallet } }[t.status];
            return (
              <div key={t.id} style={{ background: P.card, borderRadius: 14, border: `1px solid ${P.border}`, padding: 14, boxShadow: "0 2px 10px rgba(30,64,41,0.05)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div>
                    <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 13.5 }}>{t.ticketId}</div>
                    <div style={{ fontSize: 11.5, color: P.subtext, marginTop: 2 }}>तक्रार तिकीट</div>
                  </div>
                  <div style={{ background: `${sm.c}1A`, color: sm.c, borderRadius: 20, padding: "3px 9px", fontSize: 10.5, fontWeight: 700, flexShrink: 0 }}>{sm.l}</div>
                </div>
                <Row label="कस्टमर" value={c ? `${c.name} (#${c.code})` : "—"} />
                <Row label="विषय" value={t.subject} />
                <Row label="वेळ" value={fmtDateTime(t.createdAt)} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------------- Admin: Grievance / Complaint Tickets ---------------- */
function AdminTickets({ customers, tickets, setTickets, showToast }) {
  const [filter, setFilter] = useState("open"); // open | in_progress | resolved | all
  const [active, setActive] = useState(null);
  const [reply, setReply] = useState("");

  const filtered = tickets
    .filter((t) => filter === "all" || t.status === filter)
    .sort((a, b) => b.createdAt - a.createdAt);

  const updateStatus = (t, status) => {
    setTickets((prev) => prev.map((x) => (x.id === t.id ? {
      ...x, status,
      updates: [...(x.updates || []), { text: `स्टेटस बदललं → ${status === "in_progress" ? "प्रगतीत" : status === "resolved" ? "सोडवलं" : "उघडं"}`, by: "admin", at: Date.now() }],
      resolvedAt: status === "resolved" ? Date.now() : x.resolvedAt,
    } : x)));
    showToast && showToast("तिकीट स्टेटस अपडेट झालं ✓");
    setActive((prev) => prev && prev.id === t.id ? { ...prev, status } : prev);
  };

  const sendReply = () => {
    if (!reply.trim()) return;
    setTickets((prev) => prev.map((x) => (x.id === active.id ? {
      ...x, updates: [...(x.updates || []), { text: reply.trim(), by: "admin", at: Date.now() }],
    } : x)));
    setActive((prev) => ({ ...prev, updates: [...(prev.updates || []), { text: reply.trim(), by: "admin", at: Date.now() }] }));
    setReply("");
    showToast && showToast("उत्तर पाठवलं ✓");
  };

  const filters = [["open", "उघडं"], ["in_progress", "प्रगतीत"], ["resolved", "सोडवलं"], ["all", "सर्व"]];
  const statusColor = { open: P.warn, in_progress: P.steel, resolved: P.wallet };
  const statusLabel = { open: "उघडं", in_progress: "प्रगतीत", resolved: "सोडवलं" };

  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {filters.map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} style={{
            flex: 1, padding: "8px 2px", borderRadius: 10, fontSize: 11.5, fontWeight: 600,
            border: filter === k ? `2px solid ${P.danger}` : `1px solid ${P.border}`,
            background: filter === k ? P.dangerSoft : "#fff", color: filter === k ? P.danger : P.text,
          }}>{l}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ background: P.card, borderRadius: 16, border: `1px solid ${P.border}`, padding: 8 }}>
          <Empty text="या फिल्टरमध्ये कोणतंही तिकीट नाही" />
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((t) => {
            const c = customers.find((c) => c.id === t.customerId);
            return (
              <button key={t.id} onClick={() => setActive(t)} style={{
                display: "flex", alignItems: "center", gap: 12, background: P.card, borderRadius: 14,
                border: `1px solid ${P.border}`, padding: 13, textAlign: "left",
              }}>
                <div style={{
                  width: 8, height: 8, borderRadius: "50%", background: statusColor[t.status], flexShrink: 0,
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{t.subject}</div>
                  <div style={{ fontSize: 11, color: P.subtext }}>{c ? c.name : "—"} · {fmtDateTime(t.createdAt)}</div>
                  <div style={{ fontSize: 9.5, color: P.subtext, fontFamily: "monospace", marginTop: 2 }}>{t.ticketId}</div>
                </div>
                <div style={{ background: `${statusColor[t.status]}1A`, color: statusColor[t.status], borderRadius: 20, padding: "3px 9px", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>
                  {statusLabel[t.status]}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {active && (
        <Modal title="तक्रार तिकीट" onClose={() => setActive(null)}>
          <div style={{ fontFamily: "monospace", fontSize: 11.5, color: P.subtext, marginBottom: 6 }}>{active.ticketId}</div>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{active.subject}</div>
          <div style={{ fontSize: 11.5, color: P.subtext, marginBottom: 14 }}>
            {customers.find((c) => c.id === active.customerId)?.name || "—"} · {fmtDateTime(active.createdAt)}
          </div>
          <div style={{ background: "#F5F4EE", borderRadius: 12, padding: 12, fontSize: 13, marginBottom: 14, lineHeight: 1.5 }}>
            {active.description}
          </div>

          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            {["open", "in_progress", "resolved"].map((s) => (
              <button key={s} onClick={() => updateStatus(active, s)} style={{
                flex: 1, padding: "8px 2px", borderRadius: 10, fontSize: 11.5, fontWeight: 600,
                border: active.status === s ? `2px solid ${statusColor[s]}` : `1px solid ${P.border}`,
                background: active.status === s ? `${statusColor[s]}1A` : "#fff",
                color: active.status === s ? statusColor[s] : P.text,
              }}>{statusLabel[s]}</button>
            ))}
          </div>

          {(active.updates || []).length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: P.subtext, marginBottom: 8 }}>अपडेट्स</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 160, overflowY: "auto" }}>
                {active.updates.map((u, i) => (
                  <div key={i} style={{ background: "#F5F4EE", borderRadius: 10, padding: "8px 10px", fontSize: 12 }}>
                    <div>{u.text}</div>
                    <div style={{ fontSize: 10, color: P.subtext, marginTop: 3 }}>{fmtDateTime(u.at)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Field label="उत्तर पाठवा">
            <textarea
              value={reply} onChange={(e) => setReply(e.target.value)} rows={2}
              placeholder="कस्टमरला उत्तर लिहा..." style={{ ...St.input, resize: "vertical" }}
            />
          </Field>
          <button onClick={sendReply} disabled={!reply.trim()} style={{ ...St.primaryBtn, width: "100%", opacity: reply.trim() ? 1 : 0.5 }}>
            उत्तर पाठवा
          </button>
        </Modal>
      )}
    </div>
  );
}

/* ==================================================================== */
/*  CUSTOMER APP                                                         */
/* ==================================================================== */
function CustomerApp({ dairyName, dairyDirectory, customers, entries, txns, setTxns, tickets, setTickets, notices, walletOf, showToast, onExit }) {
  const [me, setMe] = useState(null);
  const [tab, setTab] = useState("home");
  const [noticePopup, setNoticePopup] = useState(null);
  const [notifOn, setNotifOn] = useState(true);
  const [showNotifSettings, setShowNotifSettings] = useState(false);
  const [lang, setLang] = useState("mr");
  const [showProfile, setShowProfile] = useState(false);
  const [showIdCard, setShowIdCard] = useState(false);
  const t = CUSTOMER_T[lang];

  const myDairy = me ? (dairyDirectory || []).find((d) => d.id === me.dairyId) : null;
  const myDairyName = myDairy ? myDairy.name : dairyName;

  const handleLogin = (customer) => {
    setMe(customer);
    (async () => {
      const pref = await sGet(`mms:notifpref:${customer.mobile}`, true);
      setNotifOn(pref);
      const savedLang = await sGet(`mms:lang:${customer.mobile}`, "mr");
      setLang(savedLang);
      const todayNotices = notices.filter((n) => n.date === todayISO() && n.dairyId === customer.dairyId);
      if (pref && todayNotices.length > 0) setNoticePopup(todayNotices);
    })();
  };

  if (!me) {
    return <CustomerLogin customers={customers} onLogin={handleLogin} onExit={onExit} />;
  }

  const balance = walletOf(me.id);

  return (
    <>
      <TopBar
        title={me.name} subtitle={`#${me.code} · ${myDairyName}`} verified onLogout={() => setMe(null)} onBack={() => setMe(null)}
        extra={
          <>
            <TopBarIconBtn icon={User} onClick={() => setShowProfile(true)} />
            <TopBarIconBtn icon={Bell} onClick={() => setShowNotifSettings(true)} />
          </>
        }
      />
      <div style={{
        margin: "14px 16px 0", background: `linear-gradient(135deg, ${P.wallet}, #0A4D40)`,
        borderRadius: 16, padding: 16, color: "#fff",
      }}>
        <div style={{ fontSize: 11.5, color: "rgba(255,255,255,0.75)", marginBottom: 4 }}>{t.walletBalance}</div>
        <div style={{ fontSize: 26, fontWeight: 700 }}>{inr(balance)}</div>
      </div>
      <main style={St.main}>
        {tab === "home" && <CustomerHome me={me} entries={entries} t={t} />}
        {tab === "entries" && <CustomerEntries me={me} entries={entries} dairyName={myDairyName} t={t} />}
        {tab === "transactions" && (
          <CustomerTransactions me={me} entries={entries} txns={txns} setTxns={setTxns} balance={balance} showToast={showToast} dairyName={myDairyName} t={t} />
        )}
        {tab === "tickets" && (
          <CustomerTickets me={me} tickets={tickets} setTickets={setTickets} showToast={showToast} t={t} />
        )}
        {tab === "ai" && <CustomerAIChat me={me} entries={entries} lang={lang} />}
      </main>
      <BottomNav
        tab={tab} setTab={setTab}
        items={[
          { key: "home", label: t.home, icon: Home },
          { key: "entries", label: t.milkEntry, icon: Receipt },
          { key: "transactions", label: t.transactions, icon: Wallet },
          { key: "tickets", label: t.complaint, icon: AlertCircle },
          { key: "ai", label: t.aiAdvice, icon: Sparkles },
        ]}
      />

      {showProfile && (
        <Modal title={t.profile} onClose={() => setShowProfile(false)}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <div style={{
              width: 50, height: 50, borderRadius: 14, background: `linear-gradient(135deg, ${P.accentSoft}, #EAD3A0)`,
              color: "#8A5F1C", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 18,
            }}>
              {me.name.charAt(0)}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{me.name}</div>
              <div style={{ fontSize: 12, color: P.subtext }}>#{me.code}</div>
            </div>
          </div>
          <DetailRow icon={Phone} label={t.mobile} value={me.mobile} />
          <DetailRow icon={Building2} label={t.dairy} value={myDairyName} />
          {me.milkType && <DetailRow icon={Milk} label={t.milkType} value={me.milkType === "cow" ? "🐄" : "🐃"} />}

          {myDairy && (
            <div style={{ margin: "16px 0", background: "#F5F4EE", borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: P.subtext, marginBottom: 8, display: "flex", alignItems: "center", gap: 5 }}>
                <Building2 size={12} /> डेअरी माहिती
              </div>
              {myDairy.address && <DetailRow icon={MapPin} label="पत्ता" value={myDairy.address} />}
              {myDairy.email && <DetailRow icon={Info} label="ईमेल" value={myDairy.email} />}
              {myDairy.licenseNo && <DetailRow icon={ShieldCheck} label="लायसन्स" value={myDairy.licenseNo} />}
              {myDairy.establishedYear && <DetailRow icon={CalendarDays} label="स्थापना" value={myDairy.establishedYear} />}
              <DetailRow icon={Phone} label="डेअरी मोबाईल" value={myDairy.mobile} />
            </div>
          )}

          <button
            onClick={() => setShowIdCard(true)}
            style={{ ...St.secondaryBtn, width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginBottom: 4 }}
          >
            <CreditCard size={15} /> ID कार्ड पहा
          </button>

          <div style={{ fontSize: 11.5, fontWeight: 700, color: P.subtext, margin: "18px 0 8px" }}>{t.language}</div>
          <div style={{ display: "flex", gap: 8 }}>
            {APP_LANGS.map((l) => (
              <button
                key={l.code}
                onClick={() => { setLang(l.code); sSet(`mms:lang:${me.mobile}`, l.code); }}
                style={{
                  flex: 1, padding: "10px 0", borderRadius: 11, fontWeight: 600, fontSize: 13,
                  border: lang === l.code ? `2px solid ${P.primary}` : `1px solid ${P.border}`,
                  background: lang === l.code ? "#EAF1EC" : "#fff", color: lang === l.code ? P.primary : P.text,
                }}
              >
                {l.label}
              </button>
            ))}
          </div>
        </Modal>
      )}

      {showIdCard && (
        <CustomerIdCardModal me={me} myDairy={myDairy} myDairyName={myDairyName} onClose={() => setShowIdCard(false)} />
      )}

      {noticePopup && (
        <div style={St.modalOverlay}>
          <div style={{ ...St.modalCard, borderRadius: 22, animation: "popIn 0.35s cubic-bezier(.34,1.56,.64,1)" }}>
            <div style={{ textAlign: "center", marginBottom: 16 }}>
              <div style={{
                width: 64, height: 64, borderRadius: "50%",
                background: `linear-gradient(160deg, ${P.warn}, #7A5A06)`, display: "flex",
                alignItems: "center", justifyContent: "center", margin: "0 auto 12px",
                boxShadow: "0 8px 20px rgba(168,118,8,0.35)", animation: "bellRing 0.6s ease 0.2s 2",
              }}>
                <Bell size={28} color="#fff" />
              </div>
              <div style={{ fontWeight: 700, fontSize: 17, fontFamily: "'Fraunces',serif" }}>{myDairyName} कडून सूचना</div>
            </div>
            {noticePopup.map((n) => (
              <div key={n.id} style={{
                background: `linear-gradient(160deg, ${P.warnSoft}, #FBE8C8)`, borderRadius: 14, padding: 14,
                marginBottom: 10, fontSize: 14, textAlign: "center", lineHeight: 1.5,
                border: "1px solid rgba(168,118,8,0.15)",
              }}>
                {n.message}
              </div>
            ))}
            <button onClick={() => setNoticePopup(null)} style={{ ...St.primaryBtn, width: "100%", marginTop: 8 }}>ठीक आहे</button>
          </div>
        </div>
      )}

      {showNotifSettings && (
        <Modal title={t.notifSettings} onClose={() => setShowNotifSettings(false)}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0" }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>डेअरीच्या सूचना दाखवा</div>
              <div style={{ fontSize: 11, color: P.subtext }}>ॲप उघडताच पॉपअपमध्ये सूचना दिसेल</div>
            </div>
            <button
              onClick={() => { const v = !notifOn; setNotifOn(v); sSet(`mms:notifpref:${me.mobile}`, v); }}
              style={{
                width: 46, height: 26, borderRadius: 20, border: "none", position: "relative",
                background: notifOn ? P.wallet : "#D8D2C0", flexShrink: 0,
              }}
            >
              <div style={{
                width: 20, height: 20, borderRadius: "50%", background: "#fff", position: "absolute",
                top: 3, left: notifOn ? 23 : 3, transition: "left 0.15s ease", boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
              }} />
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

function CustomerIdCardModal({ me, myDairy, myDairyName, onClose }) {
  const joinDate = me.createdAt ? fmtDate(new Date(me.createdAt).toISOString().slice(0, 10)) : "—";
  return (
    <div style={St.modalOverlay} className="no-print">
      <div style={{ ...St.modalCard, maxHeight: "90vh", overflowY: "auto" }} className="print-area">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }} className="no-print">
          <div style={{ fontWeight: 700, fontSize: 15 }}>ID कार्ड</div>
          <button onClick={onClose} style={St.iconBtnGhost}><X size={18} /></button>
        </div>

        <div style={{
          background: `linear-gradient(135deg, ${P.primary}, ${P.primaryDark})`, borderRadius: 20, padding: 22,
          color: "#fff", position: "relative", overflow: "hidden", boxShadow: "0 10px 30px rgba(23,54,34,0.3)",
        }}>
          <div style={{
            position: "absolute", top: -30, right: -30, width: 130, height: 130, borderRadius: "50%",
            background: "rgba(255,255,255,0.06)",
          }} />
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
            <Milk size={18} color={P.accent} />
            <div style={{ fontWeight: 700, fontSize: 13, fontFamily: "'Fraunces',serif" }}>{myDairyName}</div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
            <div style={{
              width: 62, height: 62, borderRadius: 16, background: "rgba(255,255,255,0.15)",
              display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 24,
              border: "2px solid rgba(255,255,255,0.25)",
            }}>
              {me.name.charAt(0)}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 17 }}>{me.name}</div>
              <div style={{ fontSize: 11.5, color: "rgba(255,255,255,0.65)" }}>{me.mobile}</div>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div>
              <div style={{ fontSize: 9.5, color: "rgba(255,255,255,0.5)", letterSpacing: 1 }}>CUSTOMER ID</div>
              <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 18, letterSpacing: 2 }}>#{me.code}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 9.5, color: "rgba(255,255,255,0.5)", letterSpacing: 1 }}>MEMBER SINCE</div>
              <div style={{ fontSize: 12, fontWeight: 600 }}>{joinDate}</div>
            </div>
          </div>

          <div style={{
            marginTop: 18, paddingTop: 14, borderTop: "1px dashed rgba(255,255,255,0.25)",
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div style={{ display: "flex", gap: 2 }}>
              {[...Array(24)].map((_, i) => (
                <div key={i} style={{ width: 2, height: 22, background: i % 3 === 0 ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.25)" }} />
              ))}
            </div>
            <ShieldCheck size={18} color={P.accent} />
          </div>
        </div>

        {myDairy?.address && (
          <div style={{ fontSize: 11, color: P.subtext, textAlign: "center", marginTop: 12 }}>
            {myDairy.address}
          </div>
        )}

        <button onClick={() => window.print()} style={{ ...St.secondaryBtn, width: "100%", marginTop: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }} className="no-print">
          <Printer size={15} /> प्रिंट करा
        </button>
      </div>
    </div>
  );
}


function CustomerLogin({ customers, onLogin, onExit }) {
  const [mobile, setMobile] = useState("");
  const [err, setErr] = useState("");
  const [lang, setLang] = useState("mr");
  const t = CUSTOMER_T[lang];

  const submit = () => {
    const found = customers.find((c) => c.mobile === mobile);
    if (!found) { setErr("हा नंबर कोणत्याही डेअरीमध्ये नोंदणीकृत नाही"); return; }
    onLogin(found);
  };

  return (
    <div style={{ minHeight: "100vh", background: P.wallet, color: "#fff", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <button onClick={onExit} style={{ ...St.iconBtnGhost, color: "rgba(255,255,255,0.8)" }}><ArrowLeft size={19} /></button>
        <div style={{ display: "flex", gap: 4 }}>
          {APP_LANGS.map((l) => (
            <button key={l.code} onClick={() => setLang(l.code)} style={{
              background: lang === l.code ? "rgba(255,255,255,0.25)" : "transparent",
              border: "1px solid rgba(255,255,255,0.3)", color: "#fff", borderRadius: 16,
              padding: "4px 10px", fontSize: 11, fontWeight: 600,
            }}>
              {l.label}
            </button>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 28px" }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
          <User size={26} color="#fff" />
        </div>
        <div style={{ fontWeight: 700, fontSize: 19, marginBottom: 6 }}>{t.loginTitle}</div>
        <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.7)", marginBottom: 22 }}>
          {t.loginSub}
        </div>
        <input
          value={mobile} maxLength={10} type="tel" inputMode="numeric"
          onChange={(e) => { setErr(""); setMobile(e.target.value.replace(/\D/g, "").slice(0, 10)); }}
          placeholder="9876543210"
          style={{ padding: "13px 14px", borderRadius: 12, border: "none", fontSize: 15, marginBottom: 10 }}
        />
        {err && <div style={{ color: "#F8CFC2", fontSize: 12.5, marginBottom: 10 }}>{err}</div>}
        <button
          disabled={mobile.length !== 10} onClick={submit}
          style={{ background: P.accent, color: "#fff", border: "none", borderRadius: 12, padding: "13px 0", fontWeight: 600, fontSize: 14.5, opacity: mobile.length === 10 ? 1 : 0.5 }}
        >
          {t.login}
        </button>
      </div>
    </div>
  );
}

function CustomerHome({ me, entries, t = CUSTOMER_T.mr }) {
  const today = todayISO();
  const morning = entries.find((e) => e.customerId === me.id && e.date === today && e.shift === "morning");
  const evening = entries.find((e) => e.customerId === me.id && e.date === today && e.shift === "evening");
  const todayTotal = (morning?.liters || 0) + (evening?.liters || 0);
  const todayAmt = (morning?.amount || 0) + (evening?.amount || 0);

  const mine = entries.filter((e) => e.customerId === me.id).sort((a, b) => a.createdAt - b.createdAt);
  const trendData = mine.slice(-8).map((e, i) => ({ i: i + 1, fat: e.fat }));
  const avgFat = mine.length ? (mine.reduce((s, e) => s + e.fat, 0) / mine.length).toFixed(1) : "—";

  return (
    <div>
      <Card title={t.todayMilk} icon={Milk}>
        <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
          <div style={{ flex: 1, textAlign: "center" }}>
            <div style={{ fontWeight: 700, fontSize: 20 }}>{todayTotal.toFixed(1)}L</div>
            <div style={{ fontSize: 10.5, color: P.subtext }}>{t.totalLiters}</div>
          </div>
          <div style={{ flex: 1, textAlign: "center" }}>
            <div style={{ fontWeight: 700, fontSize: 20, color: P.accent }}>{inr(todayAmt)}</div>
            <div style={{ fontSize: 10.5, color: P.subtext }}>{t.todayAmount}</div>
          </div>
        </div>
        <ShiftCard label={t.morning} icon={Sun} color={P.morning} entry={morning} t={t} />
        <ShiftCard label={t.evening} icon={Moon} color={P.evening} entry={evening} t={t} />
      </Card>

      {trendData.length >= 2 && (
        <Card title={t.qualityTrend} icon={Activity} right={<span style={{ fontSize: 10.5, color: P.subtext }}>{t.average} {avgFat}%</span>}>
          <div style={{ height: 90 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 6, right: 8, left: 8, bottom: 0 }}>
                <XAxis dataKey="i" hide />
                <YAxis hide domain={["dataMin - 0.5", "dataMax + 0.5"]} />
                <Tooltip formatter={(v) => [`${v}%`, "Fat"]} labelFormatter={() => ""} contentStyle={{ borderRadius: 10, border: `1px solid ${P.border}`, fontSize: 12 }} />
                <Line type="monotone" dataKey="fat" stroke={P.wallet} strokeWidth={2.5} dot={{ r: 3, fill: P.wallet }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}
    </div>
  );
}
function ShiftCard({ label, icon: Icon, color, entry, t }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", background: "#F7F6F1", borderRadius: 11, marginBottom: 8 }}>
      <Icon size={16} color={color} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>{label}</div>
        {entry ? (
          <div style={{ fontSize: 11, color: P.subtext }}>{entry.liters}L · Fat {entry.fat} · SNF {entry.snf}</div>
        ) : (
          <div style={{ fontSize: 11, color: P.subtext }}>{t.notGiven}</div>
        )}
      </div>
      {entry && <div style={{ fontWeight: 700, fontSize: 13, color: P.primary }}>{inr(entry.amount)}</div>}
    </div>
  );
}

function CustomerEntries({ me, entries, dairyName, t = CUSTOMER_T.mr }) {
  const mine = entries.filter((e) => e.customerId === me.id).sort((a, b) => b.createdAt - a.createdAt);
  const [viewEdit, setViewEdit] = useState(null);
  return (
    <Card title={t.myEntries} icon={Receipt}>
      {mine.length === 0 ? <Empty text={t.noEntries} /> : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {mine.map((e) => (
            <button key={e.id} onClick={() => e.edited && setViewEdit(e)} style={{
              border: e.edited ? `1.5px solid ${P.warn}` : `1px solid ${P.border}`, borderRadius: 12, padding: 11,
              background: e.edited ? P.warnSoft : "#fff", textAlign: "left", width: "100%",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 600, fontSize: 12.5 }}>
                  {e.shift === "morning" ? <Sun size={13} color={P.morning} /> : <Moon size={13} color={P.evening} />}
                  {fmtDate(e.date)} · {e.shift === "morning" ? t.morning : t.evening}
                  {e.edited && (
                    <span style={{ background: P.warn, color: "#fff", borderRadius: 8, padding: "1px 6px", fontSize: 9, fontWeight: 700 }}>{t.edited}</span>
                  )}
                </div>
                <div style={{ fontWeight: 700, fontSize: 13, color: P.primary }}>{inr(e.amount)}</div>
              </div>
              <div style={{ fontSize: 11, color: P.subtext, display: "flex", gap: 10 }}>
                <span>{e.liters}L</span><span>Fat {e.fat}%</span><span>SNF {e.snf}%</span><span>{inr(e.rate)}</span>
              </div>
              {e.edited && <div style={{ fontSize: 10.5, color: P.warn, marginTop: 6, fontWeight: 600 }}>{t.editedNote}</div>}
            </button>
          ))}
        </div>
      )}
      {viewEdit && <EditHistoryModal entry={viewEdit} onClose={() => setViewEdit(null)} />}
    </Card>
  );
}

function EditHistoryModal({ entry, onClose }) {
  const history = entry.editHistory || [];
  return (
    <Modal title="एन्ट्री सुधारणा तपशील" onClose={onClose}>
      <div style={{ fontSize: 11.5, color: P.subtext, marginBottom: 14 }}>
        {fmtDate(entry.date)} · {entry.shift === "morning" ? "सकाळ" : "संध्याकाळ"} — या एन्ट्रीत डेअरीने बदल केला आहे.
      </div>
      {history.map((h, i) => (
        <div key={i} style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: P.subtext, marginBottom: 6 }}>{fmtDateTime(h.at)} रोजी बदल</div>
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1, background: "#F5F4EE", borderRadius: 10, padding: 10 }}>
              <div style={{ fontSize: 10, color: P.subtext, marginBottom: 4 }}>आधी</div>
              <div style={{ fontSize: 12 }}>{h.before.liters}L · F{h.before.fat}/S{h.before.snf}</div>
              <div style={{ fontSize: 12, fontWeight: 600 }}>{inr(h.before.amount)}</div>
            </div>
            <div style={{ flex: 1, background: P.walletSoft, borderRadius: 10, padding: 10 }}>
              <div style={{ fontSize: 10, color: P.subtext, marginBottom: 4 }}>आता</div>
              <div style={{ fontSize: 12 }}>{entry.liters}L · F{entry.fat}/S{entry.snf}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: P.wallet }}>{inr(entry.amount)}</div>
            </div>
          </div>
        </div>
      ))}
    </Modal>
  );
}

function CustomerTransactions({ me, entries, txns, setTxns, balance, showToast, readOnly, dairyName, t = CUSTOMER_T.mr }) {
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [tracking, setTracking] = useState(null);
  const [receiptTxn, setReceiptTxn] = useState(null);
  const mine = txns.filter((tx) => tx.customerId === me.id).sort((a, b) => b.createdAt - a.createdAt);

  const requestWithdraw = (amount) => {
    setTxns((prev) => [{
      id: uid(), dairyId: me.dairyId, txnId: genTxnId("WD"), customerId: me.id, type: "debit", amount,
      reason: "विथड्रॉवल", status: "pending", requestedAt: Date.now(), createdAt: Date.now(),
    }, ...prev]);
    showToast && showToast("विथड्रॉवल विनंती पाठवली — मंजुरीची वाट पाहत आहे");
    setShowWithdraw(false);
  };

  const statusMeta = (tx) => {
    if (tx.status === "pending") return { label: "विनंती प्राप्त झाली", color: P.warn };
    if (tx.status === "approved") return { label: "मंजूर — ट्रान्सफर प्रोसेसिंग", color: P.steel };
    if (tx.status === "completed") return { label: "जमा झाले ✓", color: P.wallet };
    if (tx.status === "rejected") return { label: "नाकारले", color: P.danger };
    return { label: "", color: P.subtext };
  };

  return (
    <div>
      {!readOnly && (
        <button onClick={() => setShowWithdraw(true)} style={{ ...St.primaryBtn, width: "100%", background: P.wallet, marginBottom: 14 }}>
          <Landmark size={15} /> {t.withdraw}
        </button>
      )}

      <Card title={t.transactionHistory} icon={ClipboardList}>
        {mine.length === 0 ? <Empty text={t.noTransactions} /> : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {mine.map((tx) => {
              const isWithdrawal = tx.reason === "विथड्रॉवल";
              const isSalary = tx.reason === "पगार";
              const meta = statusMeta(tx);
              return (
                <button
                  key={tx.id}
                  onClick={() => { if (isWithdrawal) setTracking(tx); else if (isSalary) setReceiptTxn(tx); }}
                  style={{ ...St.row, width: "100%", background: "transparent", border: "none", borderBottom: `1px solid ${P.border}`, cursor: (isWithdrawal || isSalary) ? "pointer" : "default", textAlign: "left" }}
                >
                  {tx.type === "credit"
                    ? <ArrowDownLeft size={16} color={P.wallet} />
                    : isSalary ? <CalendarDays size={16} color={P.accent} /> : <ArrowUpRight size={16} color={P.danger} />}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>
                      {isSalary ? `पगार (${fmtDate(tx.periodFrom)} — ${fmtDate(tx.periodTo)})` : tx.reason}
                    </div>
                    <div style={{ fontSize: 10.5, color: P.subtext }}>
                      {fmtDateTime(tx.createdAt)}
                      {isWithdrawal && ` · ${meta.label}`}
                      {isSalary && ` · ${tx.totalLiters}L · रिसिप्ट पहा`}
                    </div>
                    {tx.txnId && <div style={{ fontSize: 9.5, color: P.subtext, fontFamily: "monospace", marginTop: 1 }}>{tx.txnId}</div>}
                  </div>
                  {(isWithdrawal || isSalary) && <ChevronRight size={14} color={P.subtext} style={{ flexShrink: 0 }} />}
                  <div style={{ fontWeight: 700, fontSize: 13, color: tx.status === "rejected" ? P.subtext : tx.type === "credit" ? P.wallet : P.danger, textDecoration: tx.status === "rejected" ? "line-through" : "none" }}>
                    {tx.type === "credit" ? "+" : "−"}{inr(tx.amount)}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {showWithdraw && (
        <WithdrawModal me={me} balance={balance} onClose={() => setShowWithdraw(false)} onSubmit={requestWithdraw} />
      )}
      {tracking && (
        <TrackWithdrawalModal tx={tracking} onClose={() => setTracking(null)} />
      )}
      {receiptTxn && (
        <SalaryReceiptModal txn={receiptTxn} customer={me} entries={entries || []} dairyName={dairyName} onClose={() => setReceiptTxn(null)} />
      )}
    </div>
  );
}

function TrackWithdrawalModal({ tx, onClose }) {
  const rejected = tx.status === "rejected";
  const steps = [
    { key: "requested", label: "विनंती प्राप्त झाली", time: tx.requestedAt || tx.createdAt, done: true },
    { key: "approved", label: "डेअरीने मंजूर केली", time: tx.approvedAt, done: !!tx.approvedAt, active: tx.status === "approved" },
    { key: "completed", label: "बँकेत जमा झाले", time: tx.completedAt, done: tx.status === "completed" },
  ];

  return (
    <Modal title="विथड्रॉवल ट्रॅकिंग" onClose={onClose}>
      <div style={{ background: P.walletSoft, borderRadius: 12, padding: 14, marginBottom: 18, textAlign: "center" }}>
        <div style={{ fontSize: 11, color: P.subtext, marginBottom: 4 }}>ट्रान्झॅक्शन ID</div>
        <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 14, letterSpacing: 0.5 }}>{tx.txnId || "—"}</div>
        <div style={{ fontWeight: 700, fontSize: 24, color: P.wallet, marginTop: 8 }}>{inr(tx.amount)}</div>
      </div>

      {rejected ? (
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: P.dangerSoft, borderRadius: 12, padding: 13 }}>
          <XCircle size={20} color={P.danger} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: P.danger }}>विनंती नाकारली गेली</div>
            <div style={{ fontSize: 11, color: P.subtext }}>{tx.rejectedAt ? fmtDateTime(tx.rejectedAt) : ""}</div>
          </div>
        </div>
      ) : (
        <div>
          {steps.map((s, i) => (
            <div key={s.key} style={{ display: "flex", gap: 12 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{
                  width: 24, height: 24, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                  background: s.done ? P.wallet : "#EDEBE1", color: s.done ? "#fff" : P.subtext, flexShrink: 0,
                }}>
                  {s.done ? <Check size={13} /> : <Clock size={12} />}
                </div>
                {i < steps.length - 1 && <div style={{ width: 2, flex: 1, minHeight: 28, background: steps[i + 1].done ? P.wallet : P.border }} />}
              </div>
              <div style={{ paddingBottom: 22 }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: s.done ? P.text : P.subtext }}>{s.label}</div>
                <div style={{ fontSize: 11, color: P.subtext }}>
                  {s.time ? fmtDateTime(s.time) : s.active ? "प्रोसेसिंग..." : "प्रलंबित"}
                </div>
              </div>
            </div>
          ))}
          {tx.utr && (
            <div style={{ background: "#F5F4EE", borderRadius: 10, padding: "9px 12px", fontSize: 11.5, display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: P.subtext }}>बँक रेफरन्स (UTR)</span>
              <span style={{ fontFamily: "monospace", fontWeight: 700 }}>{tx.utr}</span>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

function WithdrawModal({ me, balance, onClose, onSubmit }) {
  const [amount, setAmount] = useState("");
  const valid = Number(amount) > 0 && Number(amount) <= balance;

  return (
    <Modal title="बँकेत विथड्रॉ करा" onClose={onClose}>
      <div style={{ background: P.walletSoft, borderRadius: 12, padding: 12, marginBottom: 14 }}>
        <div style={{ fontSize: 11, color: P.subtext, marginBottom: 6 }}>पैसे या खात्यात जमा होतील</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Landmark size={16} color={P.wallet} />
          <div>
            <div style={{ fontWeight: 600, fontSize: 13 }}>{me.bankName || "बँक नोंदणीकृत नाही"}</div>
            <div style={{ fontSize: 11.5, color: P.subtext }}>{maskAcc(me.accNo)} · {me.ifsc}</div>
          </div>
        </div>
      </div>
      <Field label={`रक्कम (उपलब्ध: ${inr(balance)})`}>
        <input style={St.input} type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" />
      </Field>
      {Number(amount) > balance && <div style={{ color: P.danger, fontSize: 11.5, marginBottom: 10 }}>बॅलन्सपेक्षा जास्त रक्कम टाकता येणार नाही</div>}
      <button disabled={!valid} onClick={() => onSubmit(Number(amount))} style={{ ...St.primaryBtn, width: "100%", background: P.wallet, opacity: valid ? 1 : 0.5 }}>
        विथड्रॉवल विनंती पाठवा
      </button>
      <p style={{ fontSize: 10.5, color: P.subtext, textAlign: "center", marginTop: 10 }}>
        डेअरी वाला विनंती मंजूर केल्यावर रक्कम बँकेत जमा होईल (डेमो — खरं ट्रान्सफर होत नाही)
      </p>
    </Modal>
  );
}

/* ---------------- Customer: Grievance / Complaint Tickets ---------------- */
function CustomerTickets({ me, tickets, setTickets, showToast, t: tr = CUSTOMER_T.mr }) {
  const [showNew, setShowNew] = useState(false);
  const [active, setActive] = useState(null);
  const mine = tickets.filter((t) => t.customerId === me.id).sort((a, b) => b.createdAt - a.createdAt);

  const statusColor = { open: P.warn, in_progress: P.steel, resolved: P.wallet };
  const statusLabel = { open: "उघडं — पाहणी होत आहे", in_progress: "प्रगतीत", resolved: "सोडवलं ✓" };

  const raiseTicket = (subject, description) => {
    const t = {
      id: uid(), dairyId: me.dairyId, ticketId: genTxnId("TK"), customerId: me.id, subject, description,
      status: "open", createdAt: Date.now(), updates: [],
    };
    setTickets((prev) => [t, ...prev]);
    showToast && showToast("तक्रार नोंदवली — डेअरीकडे पाठवली ✓");
    setShowNew(false);
  };

  return (
    <div>
      <button onClick={() => setShowNew(true)} style={{ ...St.primaryBtn, width: "100%", background: P.danger, marginBottom: 14 }}>
        <AlertCircle size={15} /> {tr.newComplaint}
      </button>

      <Card title={tr.myComplaints} icon={ClipboardList}>
        {mine.length === 0 ? <Empty text={tr.noComplaints} /> : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {mine.map((t) => (
              <button key={t.id} onClick={() => setActive(t)} style={{
                display: "flex", alignItems: "center", gap: 10, background: "#F7F6F1", borderRadius: 12,
                border: "none", padding: 12, textAlign: "left",
              }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: statusColor[t.status], flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{t.subject}</div>
                  <div style={{ fontSize: 10.5, color: P.subtext }}>{fmtDateTime(t.createdAt)} · {t.ticketId}</div>
                </div>
                <div style={{ background: `${statusColor[t.status]}1A`, color: statusColor[t.status], borderRadius: 20, padding: "3px 8px", fontSize: 9.5, fontWeight: 700, flexShrink: 0 }}>
                  {t.status === "open" ? "उघडं" : t.status === "in_progress" ? "प्रगतीत" : "सोडवलं"}
                </div>
              </button>
            ))}
          </div>
        )}
      </Card>

      {showNew && (
        <NewTicketModal onClose={() => setShowNew(false)} onSubmit={raiseTicket} />
      )}

      {active && (
        <Modal title="तक्रार ट्रॅकिंग" onClose={() => setActive(null)}>
          <div style={{ fontFamily: "monospace", fontSize: 11.5, color: P.subtext, marginBottom: 6 }}>{active.ticketId}</div>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 10 }}>{active.subject}</div>
          <div style={{ background: "#F5F4EE", borderRadius: 12, padding: 12, fontSize: 13, marginBottom: 14, lineHeight: 1.5 }}>
            {active.description}
          </div>

          <div style={{
            display: "flex", alignItems: "center", gap: 8, background: `${statusColor[active.status]}1A`,
            color: statusColor[active.status], borderRadius: 12, padding: "10px 12px", fontWeight: 700, fontSize: 13, marginBottom: 14,
          }}>
            {active.status === "resolved" ? <CheckCircle2 size={16} /> : <Clock size={16} />}
            {statusLabel[active.status]}
          </div>

          {(active.updates || []).length > 0 ? (
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: P.subtext, marginBottom: 8 }}>डेअरीकडून अपडेट्स</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {active.updates.map((u, i) => (
                  <div key={i} style={{ background: "#F5F4EE", borderRadius: 10, padding: "8px 10px", fontSize: 12 }}>
                    <div>{u.text}</div>
                    <div style={{ fontSize: 10, color: P.subtext, marginTop: 3 }}>{fmtDateTime(u.at)}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 11.5, color: P.subtext, textAlign: "center", padding: "10px 0" }}>
              अजून डेअरीकडून उत्तर आलेलं नाही
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

function NewTicketModal({ onClose, onSubmit }) {
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const canSubmit = subject.trim() && description.trim();

  return (
    <Modal title="नवीन तक्रार करा" onClose={onClose}>
      <Field label="विषय">
        <input style={St.input} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="उदा. चुकीची फॅट नोंद" />
      </Field>
      <Field label="सविस्तर वर्णन">
        <textarea
          style={{ ...St.input, resize: "vertical" }} rows={4} value={description}
          onChange={(e) => setDescription(e.target.value)} placeholder="समस्या सविस्तर लिहा..."
        />
      </Field>
      <button disabled={!canSubmit} onClick={() => onSubmit(subject.trim(), description.trim())} style={{ ...St.primaryBtn, width: "100%", background: P.danger, opacity: canSubmit ? 1 : 0.5 }}>
        तक्रार पाठवा
      </button>
    </Modal>
  );
}

/* ---------------- Customer: AI डेअरी सल्लागार (chatbot) ---------------- */
function CustomerAIChat({ me, entries, lang = "mr" }) {
  const mine = useMemo(
    () => entries.filter((e) => e.customerId === me.id).sort((a, b) => a.date.localeCompare(b.date) || a.shift.localeCompare(b.shift)).slice(-30),
    [entries, me.id]
  );
  const welcomeMsg = {
    mr: `नमस्कार ${me.name}! मी तुमचा AI डेअरी सल्लागार आहे. तुमच्या दुधाच्या फॅट/SNF नोंदी बघून मी सल्ला देऊ शकतो — तुमच्या गाई/म्हशीबद्दल किंवा उत्पन्न वाढवण्याबद्दल काहीही विचारा.`,
    en: `Hello ${me.name}! I'm your AI dairy advisor. I can give you advice based on your milk's fat/SNF records — ask me anything about your cow/buffalo or increasing your income.`,
    hi: `नमस्ते ${me.name}! मैं आपका AI डेयरी सलाहकार हूं। आपके दूध के फैट/SNF रिकॉर्ड देखकर मैं सलाह दे सकता हूं — अपनी गाय/भैंस या आय बढ़ाने के बारे में कुछ भी पूछें।`,
  };
  const [messages, setMessages] = useState([{ role: "assistant", content: welcomeMsg[lang] || welcomeMsg.mr }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const dataSummary = mine.length === 0
    ? "अजून कोणतीही दूध एन्ट्री नाही."
    : mine.map((e) => `${e.date} ${e.shift === "morning" ? "सकाळ" : "संध्याकाळ"}: ${e.liters}L, फॅट ${e.fat}%, SNF ${e.snf}%`).join("\n");
  const avgFat = mine.length ? (mine.reduce((s, e) => s + e.fat, 0) / mine.length).toFixed(2) : null;
  const avgSnf = mine.length ? (mine.reduce((s, e) => s + e.snf, 0) / mine.length).toFixed(2) : null;
  const avgLiters = mine.length ? (mine.reduce((s, e) => s + e.liters, 0) / mine.length).toFixed(1) : null;

  // trend: compare first half vs second half of the recent window
  let trendNote = "पुरेसा डेटा नाही.";
  if (mine.length >= 6) {
    const mid = Math.floor(mine.length / 2);
    const firstHalf = mine.slice(0, mid), secondHalf = mine.slice(mid);
    const avg = (arr, key) => arr.reduce((s, e) => s + e[key], 0) / arr.length;
    const fatDelta = (avg(secondHalf, "fat") - avg(firstHalf, "fat")).toFixed(2);
    const literDelta = (avg(secondHalf, "liters") - avg(firstHalf, "liters")).toFixed(2);
    trendNote = `फॅट ट्रेंड: ${fatDelta >= 0 ? "+" : ""}${fatDelta}% (जुन्या अर्ध्या नोंदींच्या तुलनेत). लिटर ट्रेंड: ${literDelta >= 0 ? "+" : ""}${literDelta}L प्रति एन्ट्री.`;
  }

  const langInstruction = { mr: "मराठी", en: "English", hi: "हिंदी (Hindi)" }[lang] || "मराठी";

  const send = async (preset) => {
    const text = (preset ?? input).trim();
    if (!text || loading) return;
    const userMsg = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    const systemPrompt = `तुम्ही एक अनुभवी, मैत्रीपूर्ण डेअरी व पशुपालन सल्लागार आहात. शेतकऱ्याचं नाव ${me.name} आहे. **तुम्ही नेहमी ${langInstruction} भाषेतच उत्तर द्या — दुसऱ्या कोणत्याही भाषेत नाही.** त्याच्या अलीकडील दूध नोंदी (दिनांक, सत्र, लिटर, फॅट%, SNF%) खाली दिल्या आहेत:

${dataSummary}

सरासरी फॅट: ${avgFat ?? "उपलब्ध नाही"}%, सरासरी SNF: ${avgSnf ?? "उपलब्ध नाही"}%, सरासरी लिटर/एन्ट्री: ${avgLiters ?? "उपलब्ध नाही"}L.
कल (ट्रेंड): ${trendNote}

तुमचं काम:
1. वरील आकडेवारीतून नेमका पॅटर्न ओळखा (फॅट/SNF/लिटर वाढत आहे, कमी होत आहे, की स्थिर आहे) आणि ते स्पष्टपणे सांगा — फक्त डेटा वाचून दाखवू नका, त्याचा अर्थ सांगा.
2. संभाव्य कारणं सुचवा (चारा/खुराकातील बदल, पाणी, हवामान/ऋतू, विण्याचा काळ, आरोग्य, ताण) — पण ठामपणे निदान करू नका.
3. २-३ ठोस, करण्याजोगे सल्ले द्या (उदा. पेंड/खुराकाचं प्रमाण, पाणी उपलब्धता, चारा प्रकार).
4. उत्तर लहान परिच्छेदात, प्रोत्साहन देणाऱ्या टोनमध्ये द्या — प्रवचन देऊ नका.
5. तुम्ही पशुवैद्य नाही आहात — ताप, चारा न खाणे, अशी गंभीर लक्षणं असल्यास लगेच जवळच्या पशुवैद्याला दाखवायला सांगा.
6. शेतकऱ्याने दूध, गुरं, चारा, बाजारभाव, सरकारी योजना याव्यतिरिक्त काही विचारलं तरी मदत करा, पण नेहमी त्याच्या डेटाशी जोडून उत्तर द्यायचा प्रयत्न करा जिथे शक्य असेल.`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: systemPrompt,
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await response.json();
      const text = (data.content || []).map((b) => b.text || "").join("\n").trim() || "माफ करा, उत्तर देता आलं नाही. पुन्हा प्रयत्न करा.";
      setMessages((prev) => [...prev, { role: "assistant", content: text }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "assistant", content: "सध्या उत्तर देता येत नाहीये — कनेक्शन तपासा आणि पुन्हा प्रयत्न करा." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "calc(100vh - 300px)" }}>
      <div style={{
        background: `linear-gradient(135deg, ${P.primary}, ${P.primaryDark})`, borderRadius: 16, padding: 14,
        color: "#fff", marginBottom: 12, display: "flex", alignItems: "center", gap: 10,
      }}>
        <div style={{ width: 38, height: 38, borderRadius: 11, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Sparkles size={19} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>AI डेअरी सल्लागार</div>
          <div style={{ fontSize: 10.5, color: "rgba(255,255,255,0.65)" }}>तुमच्या दुधाच्या डेटावर आधारित सल्ला</div>
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, paddingBottom: 10 }}>
        {messages.map((m, i) => (
          <div key={i} style={{
            alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "85%",
            background: m.role === "user" ? P.primary : "#fff", color: m.role === "user" ? "#fff" : P.text,
            border: m.role === "user" ? "none" : `1px solid ${P.border}`,
            borderRadius: m.role === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
            padding: "10px 13px", fontSize: 13, lineHeight: 1.5, whiteSpace: "pre-wrap",
            boxShadow: m.role === "user" ? "0 2px 8px rgba(23,54,34,0.2)" : "0 2px 8px rgba(0,0,0,0.05)",
          }}>
            {m.content}
          </div>
        ))}
        {loading && (
          <div style={{ alignSelf: "flex-start", background: "#fff", border: `1px solid ${P.border}`, borderRadius: "14px 14px 14px 4px", padding: "10px 13px" }}>
            <Loader2 className="spin" size={15} color={P.subtext} />
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {messages.length === 1 && !loading && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, paddingBottom: 8 }}>
          {["माझा फॅट कमी का होतोय?", "उत्पन्न कसं वाढवू?", "कोणता चारा चांगला?"].map((q) => (
            <button key={q} onClick={() => send(q)} style={{
              background: P.accentSoft, color: P.accentDark, border: "none", borderRadius: 20,
              padding: "7px 12px", fontSize: 11.5, fontWeight: 600,
            }}>
              {q}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: 8, paddingTop: 8, position: "sticky", bottom: 74 }}>
        <input
          value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") send(); }}
          placeholder="तुमच्या गाई/म्हशीबद्दल विचारा..." style={{ ...St.input, flex: 1 }}
        />
        <button onClick={() => send()} disabled={loading || !input.trim()} style={{ ...St.primaryBtn, padding: "0 16px", opacity: loading || !input.trim() ? 0.5 : 1 }}>
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
