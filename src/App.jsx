import { useState, useEffect, useCallback, useRef } from "react";

// ═══════════════════════════════════════════════════════════════
// AV OPS — ACCOUNTABILITY DASHBOARD
// Firebase-synced, block-based, with full task CRUD
// ═══════════════════════════════════════════════════════════════

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBQZb4iJH0pJSlZ7GilwZBjKVQxjBNDVFc",
  authDomain: "av-ops-39caf.firebaseapp.com",
  databaseURL: "https://av-ops-39caf-default-rtdb.firebaseio.com",
  projectId: "av-ops-39caf",
};

const DEFAULT_TASKS = [
  // ANDRES DAILY
  { id: "ad1", name: "Follow up on ALL open leads — calls, texts, DMs", owner: ["Andres"], freq: "daily", block: "Money Moves", day: "all" },
  { id: "ad2", name: "Send warm leads to phone & call to CLOSE", owner: ["Andres"], freq: "daily", block: "Money Moves", day: "all" },
  { id: "ad3", name: "Respond to all inbound DMs, emails, comments (< 2hrs)", owner: ["Andres"], freq: "daily", block: "Money Moves", day: "all" },
  { id: "ad4", name: "Stale listing outreach — 5 pitches to 21+ day listings", owner: ["Andres"], freq: "daily", block: "Money Moves", day: "all" },
  { id: "ad5", name: "Post 2 IG stories for AV Visuals", owner: ["Andres"], freq: "daily", block: "Content & Visibility", day: "all" },
  { id: "ad6", name: "Social media interactions — 40 likes, 15 comments", owner: ["Andres"], freq: "daily", block: "Content & Visibility", day: "all" },
  { id: "ad7", name: "On-site marketing — BTS, tags, same-day content", owner: ["Andres"], freq: "daily", block: "Content & Visibility", day: "all" },
  { id: "ad8", name: "AI prospecting — find builders, contractors, PMs, Airbnb hosts", owner: ["Andres"], freq: "daily", block: "Prospecting", day: "all" },
  { id: "ad9", name: "Check & manage Meta ads — flag, pause, boost", owner: ["Andres"], freq: "daily", block: "Prospecting", day: "all" },
  // ANDRES WEEKLY
  { id: "aw1", name: "Review pipeline — move stages, follow up, close or kill", owner: ["Andres"], freq: "weekly", block: "Pipeline & Outreach", day: "monday" },
  { id: "aw2", name: "Personalized email outreach — 50 emails to agents/builders", owner: ["Andres"], freq: "weekly", block: "Pipeline & Outreach", day: "monday" },
  { id: "aw3", name: "DM 50 RE agents & builders using value-based scripts", owner: ["Andres"], freq: "weekly", block: "Pipeline & Outreach", day: "monday" },
  { id: "aw4", name: "PM & Airbnb host pipeline — 10 outreach messages", owner: ["Andres"], freq: "weekly", block: "Pipeline & Outreach", day: "monday" },
  { id: "aw5", name: "Meet with Isabella — plan social media content", owner: ["Andres"], freq: "weekly", block: "Content & Strategy", day: "wednesday" },
  { id: "aw6", name: "Batch create & schedule next week's content (4+ pieces)", owner: ["Andres"], freq: "weekly", block: "Content & Strategy", day: "wednesday" },
  { id: "aw7", name: "Review ad performance — conversions, adjust, boost", owner: ["Andres"], freq: "weekly", block: "Content & Strategy", day: "wednesday" },
  { id: "aw8", name: "Upload new portfolio content to Marketing folder", owner: ["Andres"], freq: "weekly", block: "Content & Strategy", day: "wednesday" },
  { id: "aw9", name: "Review KPIs: leads, bookings, conversion, revenue", owner: ["Andres"], freq: "weekly", block: "Review & Close", day: "friday" },
  { id: "aw10", name: "Expired listing outreach — batch find & contact", owner: ["Andres"], freq: "weekly", block: "Review & Close", day: "friday" },
  { id: "aw11", name: "Audit 10 local businesses on Maps/IG for retainers", owner: ["Andres"], freq: "weekly", block: "Review & Close", day: "friday" },
  { id: "aw12", name: "Google Business Profile — post, reviews, respond", owner: ["Andres"], freq: "weekly", block: "Review & Close", day: "friday" },
  { id: "aw13", name: "Open house walk-ins — 5-8 houses, portfolio, cards", owner: ["Andres"], freq: "weekly", block: "Field Day", day: "saturday" },
  { id: "aw14", name: "Agent content partnership — 1 free reel to strategic agent", owner: ["Andres"], freq: "weekly", block: "Field Day", day: "saturday" },
  // ANDRES BIWEEKLY
  { id: "ab1", name: "Full content creation day — batch shoot 2 weeks of content", owner: ["Andres"], freq: "biweekly", block: "Biweekly Sprint", day: "all" },
  { id: "ab2", name: "Plan next 2 weeks of posts (feeds, reels, stories)", owner: ["Andres"], freq: "biweekly", block: "Biweekly Sprint", day: "all" },
  { id: "ab3", name: "Content audit meeting with Isabella & Esteban", owner: ["Andres", "Esteban"], freq: "biweekly", block: "Biweekly Sprint", day: "all" },
  { id: "ab4", name: "Review conversion funnels — where leads drop off", owner: ["Andres"], freq: "biweekly", block: "Biweekly Sprint", day: "all" },
  { id: "ab5", name: "Innovation — research trends, competitors, new angles", owner: ["Andres"], freq: "biweekly", block: "Biweekly Sprint", day: "all" },
  { id: "ab6", name: "Data & AI — explore tools, automations, improvements", owner: ["Andres"], freq: "biweekly", block: "Biweekly Sprint", day: "all" },
  { id: "ab7", name: "Project audit — quality, turnaround, satisfaction, revenue", owner: ["Andres"], freq: "biweekly", block: "Biweekly Sprint", day: "all" },
  { id: "ab8", name: "Seasonal refresh outreach — reshoot pitch for old listings", owner: ["Andres"], freq: "biweekly", block: "Biweekly Sprint", day: "all" },
  { id: "ab9", name: "Builder/developer outreach — pitch 3-5 Atlanta builders", owner: ["Andres"], freq: "biweekly", block: "Biweekly Sprint", day: "all" },
  { id: "ab10", name: "Brokerage presentation — KW, Compass, eXp, RE/MAX", owner: ["Andres"], freq: "biweekly", block: "Biweekly Sprint", day: "all" },
  { id: "ab11", name: "Networking event — attend 1, portfolio, collect contacts", owner: ["Andres"], freq: "biweekly", block: "Biweekly Sprint", day: "all" },
  // ANDRES MONTHLY
  { id: "am1", name: "Ad deep dive — CAC, ROAS, best creatives", owner: ["Andres"], freq: "monthly", block: "Monthly Review", day: "all" },
  { id: "am2", name: "Content audit — formats/topics that drove leads", owner: ["Andres"], freq: "monthly", block: "Monthly Review", day: "all" },
  { id: "am3", name: "Marketing strategy review — new channels & campaigns", owner: ["Andres"], freq: "monthly", block: "Monthly Review", day: "all" },
  { id: "am4", name: "Promote Listing Launch Package across all channels", owner: ["Andres"], freq: "monthly", block: "Monthly Review", day: "all" },
  // ESTEBAN DAILY
  { id: "ed1", name: "Check project dashboard — shoots, deadlines, deliverables", owner: ["Esteban"], freq: "daily", block: "Project Management", day: "all" },
  { id: "ed2", name: "Confirm shoot logistics — gear, location, time, crew", owner: ["Esteban"], freq: "daily", block: "Project Management", day: "all" },
  { id: "ed3", name: "Communicate with editors — footage, revisions, deadlines", owner: ["Esteban"], freq: "daily", block: "Project Management", day: "all" },
  { id: "ed4", name: "Send 20 targeted outreach DMs (value-based scripts)", owner: ["Esteban"], freq: "daily", block: "Outreach Execution", day: "all" },
  { id: "ed5", name: "Follow up on all unanswered outreach messages", owner: ["Esteban"], freq: "daily", block: "Outreach Execution", day: "all" },
  { id: "ed6", name: "Update lead tracker — new leads & stage changes", owner: ["Esteban"], freq: "daily", block: "Outreach Execution", day: "all" },
  { id: "ed7", name: "Quality control — review deliverables before client send", owner: ["Esteban"], freq: "daily", block: "Delivery & QC", day: "all" },
  { id: "ed8", name: "Check all prospects fulfilled and delivered on time", owner: ["Esteban"], freq: "daily", block: "Delivery & QC", day: "all" },
  // ESTEBAN WEEKLY
  { id: "ew1", name: "Update finance tracker — revenue, expenses, invoices", owner: ["Esteban"], freq: "weekly", block: "Admin & Systems", day: "monday" },
  { id: "ew2", name: "Assign shooter for every project, log in ARYEO", owner: ["Esteban"], freq: "weekly", block: "Admin & Systems", day: "monday" },
  { id: "ew3", name: "Send AG Partners onboarding to new customers", owner: ["Esteban"], freq: "weekly", block: "Admin & Systems", day: "monday" },
  { id: "ew4", name: "Send 10 collab DMs on behalf of AV Visuals", owner: ["Esteban"], freq: "weekly", block: "Outreach & Growth", day: "wednesday" },
  { id: "ew5", name: "Follow 50 / unfollow 50 accounts (batched)", owner: ["Esteban"], freq: "weekly", block: "Outreach & Growth", day: "wednesday" },
  { id: "ew6", name: "Send referral reminder to current + past clients", owner: ["Esteban"], freq: "weekly", block: "Outreach & Growth", day: "wednesday" },
  { id: "ew7", name: "Clean SD cards, organize hard drive, back up footage", owner: ["Esteban"], freq: "weekly", block: "File Hygiene", day: "friday" },
  { id: "ew8", name: "Archive projects older than 30 days", owner: ["Esteban"], freq: "weekly", block: "File Hygiene", day: "friday" },
  { id: "ew9", name: "QC check — review all deliverables sent this week", owner: ["Esteban"], freq: "weekly", block: "File Hygiene", day: "friday" },
  { id: "ew10", name: "Build/maintain client report template for Isabella", owner: ["Esteban"], freq: "weekly", block: "File Hygiene", day: "friday" },
  // ESTEBAN BIWEEKLY
  { id: "eb1", name: "Run payroll", owner: ["Esteban"], freq: "biweekly", block: "Biweekly Ops", day: "all" },
  { id: "eb2", name: "Retainer check-in calls with active clients", owner: ["Esteban"], freq: "biweekly", block: "Biweekly Ops", day: "all" },
  { id: "eb3", name: "Feedback session with Andres (Sunday sync)", owner: ["Andres", "Esteban"], freq: "biweekly", block: "Biweekly Ops", day: "all" },
  { id: "eb4", name: "Innovate — research ideas to improve offer/ops", owner: ["Esteban"], freq: "biweekly", block: "Biweekly Ops", day: "all" },
  // ESTEBAN MONTHLY
  { id: "em1", name: "Revenue reconciliation — invoices vs received vs outstanding", owner: ["Esteban"], freq: "monthly", block: "Monthly Ops", day: "all" },
  { id: "em2", name: "P&L review and expense audit", owner: ["Esteban"], freq: "monthly", block: "Monthly Ops", day: "all" },
  { id: "em3", name: "Equipment and gear inventory check", owner: ["Esteban"], freq: "monthly", block: "Monthly Ops", day: "all" },
  { id: "em4", name: "SOP review — update outdated processes", owner: ["Esteban"], freq: "monthly", block: "Monthly Ops", day: "all" },
];

// ═══ DATE HELPERS ═══
const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dayNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthFull = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const getDayName = (d) => dayNames[d.getDay()];
const isToday = (d) => { const t = new Date(); return d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth() && d.getDate() === t.getDate(); };
const fmtDisplay = (d) => `${dayLabels[d.getDay()]}, ${monthLabels[d.getMonth()]} ${d.getDate()}`;

function getWeekKey(ds) {
  const d = new Date(ds + "T12:00:00");
  const t = new Date(d);
  t.setDate(t.getDate() - t.getDay());
  return fmt(t);
}
function getBiweekKey(ds) {
  const wk = getWeekKey(ds);
  const d = new Date(wk + "T12:00:00");
  const soy = new Date(d.getFullYear(), 0, 1);
  const wn = Math.ceil(((d - soy) / 86400000 + 1) / 7);
  return `${d.getFullYear()}-BW${String(Math.ceil(wn / 2)).padStart(2, "0")}`;
}
function getMonthKey(ds) { return ds.substring(0, 7); }
function getPeriodKey(freq, ds) {
  if (freq === "daily") return ds;
  if (freq === "weekly") return getWeekKey(ds);
  if (freq === "biweekly") return getBiweekKey(ds);
  if (freq === "monthly") return getMonthKey(ds);
  return ds;
}

// ═══ BLOCK CONFIG ═══
const BLOCK_ICONS = {
  "Money Moves": "💰", "Content & Visibility": "📱", "Prospecting": "🔍",
  "Pipeline & Outreach": "📞", "Content & Strategy": "🎨", "Review & Close": "📊",
  "Field Day": "🏃", "Project Management": "📋", "Outreach Execution": "✉️",
  "Delivery & QC": "✅", "Admin & Systems": "⚙️", "Outreach & Growth": "📈",
  "File Hygiene": "🗂️", "Biweekly Sprint": "🚀", "Biweekly Ops": "🔧",
  "Monthly Review": "📅", "Monthly Ops": "📝",
};
const BLOCK_COLORS = {
  "Money Moves": "#f97316", "Content & Visibility": "#a855f7", "Prospecting": "#06b6d4",
  "Pipeline & Outreach": "#f97316", "Content & Strategy": "#a855f7", "Review & Close": "#22c55e",
  "Field Day": "#eab308", "Project Management": "#3b82f6", "Outreach Execution": "#f97316",
  "Delivery & QC": "#22c55e", "Admin & Systems": "#6b7280", "Outreach & Growth": "#3b82f6",
  "File Hygiene": "#6b7280", "Biweekly Sprint": "#f97316", "Biweekly Ops": "#3b82f6",
  "Monthly Review": "#f97316", "Monthly Ops": "#3b82f6",
};
const FREQ_COLORS = { daily: "#f97316", weekly: "#3b82f6", biweekly: "#a855f7", monthly: "#22c55e" };

// ═══ FIREBASE MODULE ═══
let fbApp = null;
let fbDb = null;
let fbLoaded = false;

async function initFirebase() {
  if (fbLoaded) return;
  const s = document.createElement("script");
  s.src = "https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js";
  document.head.appendChild(s);
  await new Promise((r) => (s.onload = r));
  const s2 = document.createElement("script");
  s2.src = "https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js";
  document.head.appendChild(s2);
  await new Promise((r) => (s2.onload = r));
  fbApp = window.firebase.initializeApp(FIREBASE_CONFIG);
  fbDb = window.firebase.database();
  fbLoaded = true;
}

// ═══ STYLES ═══
const S = {
  app: { fontFamily: "'Outfit', 'Segoe UI', sans-serif", background: "#07080b", color: "#ccc", minHeight: "100vh", maxWidth: 520, margin: "0 auto" },
  // Login
  loginWrap: { minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 20 },
  loginLogo: { fontFamily: "'JetBrains Mono', monospace", fontSize: 32, fontWeight: 900, color: "#f97316", letterSpacing: 5 },
  loginSub: { fontSize: 11, color: "#444", fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", marginBottom: 24 },
  loginBtn: { width: 220, padding: "14px 0", border: "1px solid rgba(255,255,255,.06)", background: "rgba(255,255,255,.02)", color: "#999", borderRadius: 12, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "all .15s" },
  // Header
  header: { padding: "14px 16px 0" },
  headerRow: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  logo: { fontFamily: "'JetBrains Mono', monospace", fontSize: 18, fontWeight: 900, color: "#f97316", letterSpacing: 3 },
  headerMeta: { fontSize: 10, color: "#444", fontWeight: 600, letterSpacing: 1, marginTop: 2 },
  manageBtn: { background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.06)", color: "#777", fontSize: 10, fontWeight: 700, letterSpacing: 1.2, padding: "6px 12px", borderRadius: 8, cursor: "pointer", fontFamily: "inherit" },
  outBtn: { background: "none", border: "none", color: "#333", fontSize: 9, fontWeight: 700, cursor: "pointer", letterSpacing: 1, fontFamily: "inherit" },
  // Tabs
  tabBar: { display: "flex", gap: 2, overflowX: "auto", marginTop: 14, paddingBottom: 0 },
  tab: (active) => ({ padding: "8px 14px", fontSize: 9, fontWeight: 700, letterSpacing: 1.5, background: active ? "rgba(249,115,22,.08)" : "transparent", color: active ? "#f97316" : "#444", border: "none", borderBottom: active ? "2px solid #f97316" : "2px solid transparent", borderRadius: "4px 4px 0 0", cursor: "pointer", whiteSpace: "nowrap", fontFamily: "inherit" }),
  // Content
  content: { padding: 16 },
  // Card
  card: { background: "#0e1017", border: "1px solid rgba(255,255,255,.04)", borderRadius: 14, padding: 16, marginBottom: 10 },
  // Stats
  statGrid: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 14 },
  statBox: { background: "rgba(255,255,255,.02)", border: "1px solid rgba(255,255,255,.04)", borderRadius: 10, padding: 12, textAlign: "center" },
  statNum: { fontFamily: "'JetBrains Mono', monospace", fontSize: 22, fontWeight: 800, color: "#f97316" },
  statLabel: { fontSize: 9, fontWeight: 700, letterSpacing: .8, color: "#444", textTransform: "uppercase", marginTop: 2 },
  // Progress
  progressBar: { height: 4, background: "rgba(255,255,255,.04)", borderRadius: 100, overflow: "hidden", marginTop: 6 },
  progressFill: (pct) => ({ height: "100%", width: `${pct}%`, background: "#f97316", borderRadius: 100, transition: "width .4s ease" }),
  // Check row
  checkRow: { display: "flex", alignItems: "flex-start", gap: 12, padding: "11px 12px", borderRadius: 10, cursor: "pointer", transition: "background .1s" },
  checkBox: (done) => ({ width: 22, height: 22, minWidth: 22, borderRadius: 6, border: done ? "2px solid #f97316" : "2px solid rgba(255,255,255,.1)", background: done ? "#f97316" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", transition: "all .15s", marginTop: 1 }),
  checkLabel: (done) => ({ fontSize: 13, fontWeight: 500, lineHeight: 1.4, flex: 1, textDecoration: done ? "line-through" : "none", opacity: done ? 0.3 : 1 }),
  // Tags
  ownerChip: (name) => ({ fontSize: 9, fontWeight: 700, letterSpacing: .5, padding: "2px 7px", borderRadius: 5, background: name === "Andres" ? "rgba(249,115,22,.1)" : "rgba(59,130,246,.1)", color: name === "Andres" ? "#f97316" : "#3b82f6" }),
  freqTag: (f) => ({ fontSize: 9, fontWeight: 700, letterSpacing: .8, padding: "2px 8px", borderRadius: 6, textTransform: "uppercase", background: `${FREQ_COLORS[f]}15`, color: FREQ_COLORS[f] }),
  dayTag: { fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: "rgba(255,255,255,.03)", color: "#444", textTransform: "capitalize" },
  // Block
  blockHeader: { display: "flex", alignItems: "center", gap: 10, marginBottom: 10, padding: "0 4px" },
  blockIcon: (color) => ({ width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, background: `${color}18` }),
  blockTitle: (color) => ({ fontSize: 13, fontWeight: 800, letterSpacing: .5, textTransform: "uppercase", color }),
  blockSub: { fontSize: 10, color: "#555", fontWeight: 600 },
  // Day nav
  dayNav: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", marginBottom: 8 },
  dayNavBtn: { background: "none", border: "none", color: "#555", fontSize: 22, cursor: "pointer", padding: "6px 14px", fontFamily: "inherit" },
  dayLabel: { fontSize: 14, fontWeight: 700, color: "#ddd", textAlign: "center" },
  todayBadge: { fontSize: 10, color: "#f97316", fontWeight: 700, marginTop: 2, textAlign: "center" },
  // Modal
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,.75)", backdropFilter: "blur(8px)", zIndex: 1000, display: "flex", alignItems: "flex-end", justifyContent: "center" },
  modal: { background: "#12141a", border: "1px solid rgba(255,255,255,.06)", borderRadius: "20px 20px 0 0", width: "100%", maxWidth: 500, maxHeight: "85vh", overflowY: "auto", padding: "24px 20px 40px" },
  modalTitle: { fontSize: 18, fontWeight: 800, marginBottom: 16, color: "#eee" },
  fieldLabel: { display: "block", fontSize: 10, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: "#555", marginBottom: 6 },
  fieldInput: { width: "100%", padding: "10px 14px", background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 10, color: "#ddd", fontSize: 14, outline: "none", fontFamily: "inherit", boxSizing: "border-box" },
  btn: (bg, color) => ({ padding: "10px 20px", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: "pointer", background: bg, color, fontFamily: "inherit" }),
  // Calendar
  calGrid: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 3 },
  calHeader: { fontSize: 9, fontWeight: 700, color: "#333", textAlign: "center", letterSpacing: .5, padding: 4 },
  calCell: (type, isT) => {
    let bg = "transparent", c = "#333", outline = "none";
    if (type === "perfect") { bg = "rgba(249,115,22,.2)"; c = "#f97316"; }
    else if (type === "partial") { bg = "rgba(249,115,22,.06)"; c = "#777"; }
    if (isT) outline = "2px solid #f97316";
    return { aspectRatio: "1", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 600, background: bg, color: c, outline, outlineOffset: -2 };
  },
  // Manage item
  manageItem: { display: "flex", alignItems: "center", gap: 10, padding: 12, borderRadius: 10, background: "rgba(255,255,255,.015)", border: "1px solid rgba(255,255,255,.03)", marginBottom: 6 },
  manageAction: { background: "none", border: "none", cursor: "pointer", fontSize: 14, padding: "4px 6px", borderRadius: 6, fontFamily: "inherit" },
};

// ═══ FONT LOADER ═══
const fontLink = document.createElement("link");
fontLink.href = "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;700&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

// ═══ CHECK SVG ═══
const CheckSvg = ({ visible }) => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ opacity: visible ? 1 : 0, transition: "opacity .15s" }}>
    <path d="M2 6L5 9L10 3" stroke="#000" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

// ═══ MAIN APP ═══
export default function AVOps() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [comp, setComp] = useState({});
  const [tab, setTab] = useState("dashboard");
  const [viewDate, setViewDate] = useState(new Date());
  const [histMonth, setHistMonth] = useState(new Date().getMonth());
  const [histYear, setHistYear] = useState(new Date().getFullYear());
  const [modal, setModal] = useState(null); // null | "manage" | "add" | {edit: task}
  const [manageFilter, setManageFilter] = useState("all");
  const [fbReady, setFbReady] = useState(false);
  const unsubs = useRef([]);

  // Firebase init
  useEffect(() => {
    initFirebase().then(() => setFbReady(true));
    return () => unsubs.current.forEach((u) => u && u());
  }, []);

  // Firebase listeners
  useEffect(() => {
    if (!fbReady || !user) return;
    const tRef = fbDb.ref("tasks_v5");
    const cRef = fbDb.ref("comp_v5");
    const tCb = tRef.on("value", (snap) => {
      const v = snap.val();
      setTasks(v ? JSON.parse(v) : DEFAULT_TASKS.map((t) => ({ ...t, owner: [...t.owner] })));
    });
    const cCb = cRef.on("value", (snap) => {
      setComp(snap.val() || {});
    });
    unsubs.current = [() => tRef.off("value", tCb), () => cRef.off("value", cCb)];
    return () => { tRef.off("value", tCb); cRef.off("value", cCb); };
  }, [fbReady, user]);

  const saveTasks = (newTasks) => { fbDb.ref("tasks_v5").set(JSON.stringify(newTasks)); };
  const saveComp = (newComp) => { fbDb.ref("comp_v5").set(newComp); };

  // Completion
  const compKey = (tid, ds) => `${tid}__${ds}`;
  const isDone = (tid, freq, ds) => !!comp[compKey(tid, getPeriodKey(freq, ds))];
  const toggle = (tid, freq) => {
    const ds = fmt(viewDate);
    const pk = getPeriodKey(freq, ds);
    const key = compKey(tid, pk);
    const nc = { ...comp };
    if (nc[key]) delete nc[key]; else nc[key] = Date.now();
    setComp(nc);
    saveComp(nc);
  };

  // Filters
  const myTasks = (freq, dayFilter) => tasks.filter((t) => {
    if (t.freq !== freq) return false;
    if (!t.owner.includes(user)) return false;
    if (dayFilter && t.day !== "all" && t.day !== dayFilter) return false;
    return true;
  });

  const groupByBlock = (list) => {
    const blocks = {};
    list.forEach((t) => { const b = t.block || "Other"; if (!blocks[b]) blocks[b] = []; blocks[b].push(t); });
    return blocks;
  };

  // Streak
  const calcStreak = () => {
    let streak = 0;
    const check = new Date();
    check.setDate(check.getDate() - 1);
    const ds0 = fmt(new Date());
    while (streak < 365) {
      const cds = fmt(check);
      const cDay = getDayName(check);
      const cTasks = [...myTasks("daily", "all")];
      myTasks("weekly", cDay).forEach((t) => cTasks.push(t));
      if (cTasks.length === 0) { check.setDate(check.getDate() - 1); continue; }
      const allDone = cTasks.every((t) => isDone(t.id, t.freq, cds));
      if (allDone) streak++; else break;
      check.setDate(check.getDate() - 1);
    }
    return streak;
  };

  // ── LOGIN ──
  if (!user) {
    return (
      <div style={S.app}>
        <div style={S.loginWrap}>
          <div style={S.loginLogo}>AV OPS</div>
          <div style={S.loginSub}>Accountability System</div>
          <button style={S.loginBtn} onClick={() => setUser("Andres")}
            onMouseOver={(e) => { e.target.style.background = "rgba(249,115,22,.08)"; e.target.style.borderColor = "rgba(249,115,22,.3)"; e.target.style.color = "#f97316"; }}
            onMouseOut={(e) => { e.target.style.background = "rgba(255,255,255,.02)"; e.target.style.borderColor = "rgba(255,255,255,.06)"; e.target.style.color = "#999"; }}
          >Log in as Andres</button>
          <button style={S.loginBtn} onClick={() => setUser("Esteban")}
            onMouseOver={(e) => { e.target.style.background = "rgba(59,130,246,.08)"; e.target.style.borderColor = "rgba(59,130,246,.3)"; e.target.style.color = "#3b82f6"; }}
            onMouseOut={(e) => { e.target.style.background = "rgba(255,255,255,.02)"; e.target.style.borderColor = "rgba(255,255,255,.06)"; e.target.style.color = "#999"; }}
          >Log in as Esteban</button>
        </div>
      </div>
    );
  }

  // ── COMPONENTS ──
  const CheckRow = ({ t, ds }) => {
    const done = isDone(t.id, t.freq, ds);
    return (
      <div style={S.checkRow} onClick={() => toggle(t.id, t.freq)}
        onMouseOver={(e) => { e.currentTarget.style.background = "rgba(255,255,255,.02)"; }}
        onMouseOut={(e) => { e.currentTarget.style.background = "transparent"; }}>
        <div style={S.checkBox(done)}><CheckSvg visible={done} /></div>
        <div style={{ flex: 1 }}>
          <div style={S.checkLabel(done)}>{t.name}</div>
          <div style={{ display: "flex", gap: 5, marginTop: 4, flexWrap: "wrap" }}>
            {t.owner.map((o) => <span key={o} style={S.ownerChip(o)}>{o}</span>)}
            <span style={S.freqTag(t.freq)}>{t.freq}</span>
            {t.day && t.day !== "all" && <span style={S.dayTag}>{t.day}</span>}
          </div>
        </div>
      </div>
    );
  };

  const BlockGroup = ({ blockName, blockTasks, ds }) => {
    const color = BLOCK_COLORS[blockName] || "#f97316";
    const icon = BLOCK_ICONS[blockName] || "📌";
    const done = blockTasks.filter((t) => isDone(t.id, t.freq, ds)).length;
    return (
      <div style={S.card}>
        <div style={S.blockHeader}>
          <div style={S.blockIcon(color)}>{icon}</div>
          <div>
            <div style={S.blockTitle(color)}>{blockName}</div>
            <div style={S.blockSub}>{done}/{blockTasks.length} complete</div>
          </div>
        </div>
        {blockTasks.map((t) => <CheckRow key={t.id} t={t} ds={ds} />)}
      </div>
    );
  };

  const ProgressCard = ({ label, done, total }) => {
    const pct = total ? Math.round((done / total) * 100) : 0;
    return (
      <div style={S.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#666" }}>{label}</span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, fontWeight: 800, color: "#f97316" }}>{done}/{total}</span>
        </div>
        <div style={S.progressBar}><div style={S.progressFill(pct)} /></div>
      </div>
    );
  };

  // ── TAB CONTENT ──
  const TABS = [
    { id: "dashboard", label: "DASH" },
    { id: "today", label: "TODAY" },
    { id: "weekly", label: "WEEK" },
    { id: "biweekly", label: "2-WEEK" },
    { id: "monthly", label: "MONTH" },
    { id: "history", label: "HISTORY" },
  ];

  const ds = fmt(viewDate);
  const dayName = getDayName(viewDate);

  const renderDashboard = () => {
    const daily = myTasks("daily", "all");
    const weekly = myTasks("weekly", dayName);
    const todayAll = [...daily, ...weekly];
    const done = todayAll.filter((t) => isDone(t.id, t.freq, ds)).length;
    const total = todayAll.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const allWeekly = myTasks("weekly", null);
    const wDone = allWeekly.filter((t) => isDone(t.id, "weekly", ds)).length;
    const streak = calcStreak();
    const blocks = groupByBlock(todayAll);
    return (
      <>
        <div style={S.statGrid}>
          <div style={S.statBox}><div style={S.statNum}>{pct}%</div><div style={S.statLabel}>Today</div></div>
          <div style={S.statBox}><div style={S.statNum}>{wDone}/{allWeekly.length}</div><div style={S.statLabel}>Week</div></div>
          <div style={S.statBox}><div style={S.statNum}>{streak}</div><div style={S.statLabel}>Streak</div></div>
        </div>
        <ProgressCard label="TODAY'S PROGRESS" done={done} total={total} />
        {Object.entries(blocks).map(([bName, bTasks]) => (
          <BlockGroup key={bName} blockName={bName} blockTasks={bTasks} ds={ds} />
        ))}
      </>
    );
  };

  const renderToday = () => {
    const daily = myTasks("daily", "all");
    const weekly = myTasks("weekly", dayName);
    const todayAll = [...daily, ...weekly];
    const blocks = groupByBlock(todayAll);
    return (
      <>
        <div style={S.dayNav}>
          <button style={S.dayNavBtn} onClick={() => setViewDate(new Date(viewDate.getTime() - 86400000))}>‹</button>
          <div>
            <div style={S.dayLabel}>{fmtDisplay(viewDate)}</div>
            {isToday(viewDate) && <div style={S.todayBadge}>TODAY</div>}
          </div>
          <button style={S.dayNavBtn} onClick={() => setViewDate(new Date(viewDate.getTime() + 86400000))}>›</button>
        </div>
        {Object.keys(blocks).length === 0 ? (
          <div style={{ ...S.card, textAlign: "center", padding: 40, color: "#444" }}>
            <div style={{ fontSize: 32, marginBottom: 10 }}>🎉</div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>No tasks for this day</div>
          </div>
        ) : Object.entries(blocks).map(([bName, bTasks]) => (
          <BlockGroup key={bName} blockName={bName} blockTasks={bTasks} ds={ds} />
        ))}
      </>
    );
  };

  const renderFreq = (freq) => {
    const list = myTasks(freq, null);
    const done = list.filter((t) => isDone(t.id, freq, ds)).length;
    const blocks = groupByBlock(list);
    const label = freq === "weekly" ? "This Week" : freq === "biweekly" ? "Biweekly Tasks" : "Monthly Tasks";
    return (
      <>
        <ProgressCard label={label.toUpperCase()} done={done} total={list.length} />
        {Object.entries(blocks).map(([bName, bTasks]) => (
          <BlockGroup key={bName} blockName={bName} blockTasks={bTasks} ds={ds} />
        ))}
        {list.length === 0 && <div style={{ ...S.card, textAlign: "center", padding: 30, color: "#444" }}>No {freq} tasks</div>}
      </>
    );
  };

  const renderHistory = () => {
    const today = new Date();
    const firstDay = new Date(histYear, histMonth, 1).getDay();
    const dim = new Date(histYear, histMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(<div key={`e${i}`} />);
    for (let d = 1; d <= dim; d++) {
      const dateObj = new Date(histYear, histMonth, d);
      const dds = fmt(dateObj);
      const dn = getDayName(dateObj);
      const dTasks = [...myTasks("daily", "all"), ...myTasks("weekly", dn)];
      const done = dTasks.filter((t) => isDone(t.id, t.freq, dds)).length;
      const total = dTasks.length;
      const isFuture = dateObj > today;
      const isT = isToday(dateObj);
      let type = "future";
      if (!isFuture && total > 0 && done === total) type = "perfect";
      else if (!isFuture && total > 0 && done > 0) type = "partial";
      cells.push(<div key={d} style={S.calCell(type, isT)}>{d}</div>);
    }
    return (
      <>
        <div style={S.dayNav}>
          <button style={S.dayNavBtn} onClick={() => { let m = histMonth - 1, y = histYear; if (m < 0) { m = 11; y--; } setHistMonth(m); setHistYear(y); }}>‹</button>
          <div style={S.dayLabel}>{monthFull[histMonth]} {histYear}</div>
          <button style={S.dayNavBtn} onClick={() => { let m = histMonth + 1, y = histYear; if (m > 11) { m = 0; y++; } setHistMonth(m); setHistYear(y); }}>›</button>
        </div>
        <div style={S.card}>
          <div style={S.calGrid}>
            {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <div key={i} style={S.calHeader}>{d}</div>)}
            {cells}
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", padding: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}><div style={{ width: 12, height: 12, borderRadius: 3, background: "rgba(249,115,22,.2)" }} /><span style={{ fontSize: 10, color: "#555" }}>100%</span></div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}><div style={{ width: 12, height: 12, borderRadius: 3, background: "rgba(249,115,22,.06)" }} /><span style={{ fontSize: 10, color: "#555" }}>Partial</span></div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}><div style={{ width: 12, height: 12, borderRadius: 3, outline: "2px solid #f97316", outlineOffset: -2 }} /><span style={{ fontSize: 10, color: "#555" }}>Today</span></div>
        </div>
      </>
    );
  };

  // ── MANAGE MODAL ──
  const TaskForm = ({ task, onSave, onCancel }) => {
    const [name, setName] = useState(task ? task.name : "");
    const [oA, setOA] = useState(task ? task.owner.includes("Andres") : user === "Andres");
    const [oE, setOE] = useState(task ? task.owner.includes("Esteban") : user === "Esteban");
    const [freq, setFreq] = useState(task ? task.freq : "daily");
    const [day, setDay] = useState(task ? task.day : "all");
    const [block, setBlock] = useState(task ? task.block || "" : "");
    const save = () => {
      if (!name.trim()) return alert("Enter a task name");
      const owner = [];
      if (oA) owner.push("Andres");
      if (oE) owner.push("Esteban");
      if (!owner.length) return alert("Select at least one owner");
      onSave({ name: name.trim(), owner, freq, day, block: block.trim() || "Other" });
    };
    return (
      <>
        <div style={{ marginBottom: 16 }}>
          <label style={S.fieldLabel}>Task Name</label>
          <textarea style={{ ...S.fieldInput, minHeight: 50, resize: "vertical" }} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={S.fieldLabel}>Owner</label>
          <div style={{ display: "flex", gap: 16 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontSize: 13, color: "#ccc" }}>
              <input type="checkbox" checked={oA} onChange={(e) => setOA(e.target.checked)} /> Andres
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontSize: 13, color: "#ccc" }}>
              <input type="checkbox" checked={oE} onChange={(e) => setOE(e.target.checked)} /> Esteban
            </label>
          </div>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={S.fieldLabel}>Frequency</label>
          <select style={S.fieldInput} value={freq} onChange={(e) => setFreq(e.target.value)}>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="biweekly">Biweekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={S.fieldLabel}>Day (for weekly)</label>
          <select style={S.fieldInput} value={day} onChange={(e) => setDay(e.target.value)}>
            <option value="all">All / Any Day</option>
            {["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"].map((d) => (
              <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
            ))}
          </select>
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={S.fieldLabel}>Block / Category</label>
          <input style={S.fieldInput} value={block} onChange={(e) => setBlock(e.target.value)} placeholder="e.g. Money Moves" />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={{ ...S.btn("#f97316", "#000"), flex: 1 }} onClick={save}>{task ? "Save Changes" : "Add Task"}</button>
          <button style={S.btn("rgba(255,255,255,.06)", "#888")} onClick={onCancel}>Cancel</button>
        </div>
      </>
    );
  };

  const ManageModal = () => {
    const filtered = tasks.filter((t) => manageFilter === "all" || t.freq === manageFilter);
    return (
      <div style={S.overlay} onClick={() => setModal(null)}>
        <div style={S.modal} onClick={(e) => e.stopPropagation()}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={S.modalTitle}>Manage Tasks</div>
            <button onClick={() => setModal(null)} style={{ background: "none", border: "none", color: "#555", fontSize: 22, cursor: "pointer" }}>✕</button>
          </div>
          <button style={{ ...S.btn("#f97316", "#000"), width: "100%", marginBottom: 14 }} onClick={() => setModal("add")}>+ Add New Task</button>
          <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
            {["all", "daily", "weekly", "biweekly", "monthly"].map((f) => (
              <button key={f} onClick={() => setManageFilter(f)} style={{
                fontSize: 10, fontWeight: 700, letterSpacing: .8, padding: "4px 10px", borderRadius: 6, border: "none", cursor: "pointer", fontFamily: "inherit", textTransform: "uppercase",
                background: manageFilter === f ? "rgba(249,115,22,.15)" : "rgba(255,255,255,.04)",
                color: manageFilter === f ? "#f97316" : "#666",
              }}>{f}</button>
            ))}
          </div>
          <div style={{ maxHeight: "50vh", overflowY: "auto" }}>
            {filtered.map((t) => (
              <div key={t.id} style={S.manageItem}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#bbb", lineHeight: 1.3 }}>{t.name}</div>
                  <div style={{ display: "flex", gap: 4, marginTop: 4, flexWrap: "wrap" }}>
                    {t.owner.map((o) => <span key={o} style={S.ownerChip(o)}>{o}</span>)}
                    <span style={S.freqTag(t.freq)}>{t.freq}</span>
                    {t.day && t.day !== "all" && <span style={S.dayTag}>{t.day}</span>}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 4, marginLeft: "auto" }}>
                  <button style={{ ...S.manageAction, color: "#3b82f6" }} onClick={() => setModal({ edit: t })}>✎</button>
                  <button style={{ ...S.manageAction, color: "#ef4444" }} onClick={() => {
                    if (!confirm("Delete this task?")) return;
                    const nt = tasks.filter((x) => x.id !== t.id);
                    saveTasks(nt);
                  }}>✕</button>
                </div>
              </div>
            ))}
            {filtered.length === 0 && <div style={{ textAlign: "center", padding: 20, color: "#444" }}>No tasks</div>}
          </div>
          <div style={{ marginTop: 20, paddingTop: 14, borderTop: "1px solid rgba(255,255,255,.04)" }}>
            <button style={{ ...S.btn("rgba(239,68,68,.1)", "#ef4444"), width: "100%" }} onClick={() => {
              if (!confirm("Reset ALL tasks to defaults?")) return;
              if (!confirm("Are you sure? This removes custom tasks.")) return;
              saveTasks(DEFAULT_TASKS.map((t) => ({ ...t, owner: [...t.owner] })));
              saveComp({});
            }}>Reset All to Default</button>
          </div>
        </div>
      </div>
    );
  };

  const AddEditModal = ({ task }) => (
    <div style={S.overlay} onClick={() => setModal("manage")}>
      <div style={S.modal} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div style={S.modalTitle}>{task ? "Edit Task" : "Add New Task"}</div>
          <button onClick={() => setModal("manage")} style={{ background: "none", border: "none", color: "#555", fontSize: 22, cursor: "pointer" }}>✕</button>
        </div>
        <TaskForm
          task={task}
          onCancel={() => setModal("manage")}
          onSave={(data) => {
            if (task) {
              const nt = tasks.map((t) => t.id === task.id ? { ...t, ...data } : t);
              saveTasks(nt);
            } else {
              const nt = [...tasks, { id: "c_" + Date.now(), ...data }];
              saveTasks(nt);
            }
            setModal("manage");
          }}
        />
      </div>
    </div>
  );

  // ── RENDER ──
  return (
    <div style={S.app}>
      {/* Header */}
      <div style={S.header}>
        <div style={S.headerRow}>
          <div>
            <div style={S.logo}>AV OPS</div>
            <div style={S.headerMeta}>{user} · {fmtDisplay(new Date())}</div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button style={S.manageBtn} onClick={() => setModal("manage")}>MANAGE</button>
            <button style={S.outBtn} onClick={() => { setUser(null); setTab("dashboard"); }}>OUT</button>
          </div>
        </div>
        <div style={S.tabBar}>
          {TABS.map((t) => (
            <button key={t.id} style={S.tab(tab === t.id)} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={S.content}>
        {!fbReady ? (
          <div style={{ textAlign: "center", padding: 40, color: "#444" }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>Connecting to Firebase...</div>
          </div>
        ) : (
          <>
            {tab === "dashboard" && renderDashboard()}
            {tab === "today" && renderToday()}
            {tab === "weekly" && renderFreq("weekly")}
            {tab === "biweekly" && renderFreq("biweekly")}
            {tab === "monthly" && renderFreq("monthly")}
            {tab === "history" && renderHistory()}
          </>
        )}
      </div>

      {/* Modals */}
      {modal === "manage" && <ManageModal />}
      {modal === "add" && <AddEditModal task={null} />}
      {modal && modal.edit && <AddEditModal task={modal.edit} />}
    </div>
  );
}
