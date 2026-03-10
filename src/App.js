import { useState, useEffect, useRef, useCallback } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

// ─── PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL HERE ──────────────
const WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbwOy5BPk7_Hxq_954_qUPJWGgA_URmifrLhJtHD0_WB-6lbP-Zn--u6yQK3GnqJpJrtBQ/exec";
// ─────────────────────────────────────────────────────────────────

const B = {
  shadowBlack:  "#11190C",
  foamWhite:    "#F3F1EE",
  amoebaYellow: "#E6FF00",
  coastSand:    "#CAC4B7",
  forestLichen: "#444638",
  surfaceDark:  "#161E10",
  surfaceMid:   "#1C2416",
  borderSubtle: "rgba(68,70,56,0.6)",
  borderFaint:  "rgba(68,70,56,0.3)",
  textMuted:    "#7A7D6E",
  textDim:      "#565948",
};

const SLIDE_NAMES = ["Cover", "Thesis", "Platform", "Traction", "Raise", "Sandbox"];

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400&display=swap');`;

const css = `
* { box-sizing: border-box; margin: 0; padding: 0; }
.app { font-family: 'Archivo', sans-serif; background: ${B.shadowBlack}; color: ${B.foamWhite}; min-height: 100vh; -webkit-font-smoothing: antialiased; }

/* ── GATE ── */
.gate-overlay {
  position: fixed; inset: 0; z-index: 200;
  background: ${B.shadowBlack};
  display: flex; align-items: center; justify-content: center;
  padding: 24px;
}
.gate-box {
  width: 100%; max-width: 440px;
}
.gate-logo {
  font-size: 22px; font-weight: 700; letter-spacing: -0.01em;
  color: ${B.foamWhite}; margin-bottom: 48px;
}
.gate-eyebrow {
  font-size: 10px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase;
  color: ${B.textDim}; margin-bottom: 20px;
}
.gate-heading {
  font-size: 28px; font-weight: 300; letter-spacing: -0.02em; line-height: 1.15;
  color: ${B.foamWhite}; margin-bottom: 36px;
}
.gate-heading em { font-style: italic; color: ${B.amoebaYellow}; }
.gate-field { margin-bottom: 16px; }
.gate-label {
  display: block; font-size: 9px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase;
  color: ${B.textDim}; margin-bottom: 8px;
}
.gate-input {
  width: 100%; padding: 12px 14px;
  background: ${B.surfaceDark}; color: ${B.foamWhite};
  border: 1px solid ${B.borderSubtle}; outline: none;
  font-family: 'Archivo', sans-serif; font-size: 14px; font-weight: 300;
  transition: border-color 0.18s;
}
.gate-input:focus { border-color: ${B.amoebaYellow}; }
.gate-input::placeholder { color: ${B.textDim}; }
.gate-submit {
  width: 100%; margin-top: 8px; padding: 14px;
  background: ${B.amoebaYellow}; color: ${B.shadowBlack};
  border: none; cursor: pointer;
  font-family: 'Archivo', sans-serif; font-size: 11px; font-weight: 700;
  letter-spacing: 0.12em; text-transform: uppercase;
  transition: opacity 0.15s;
}
.gate-submit:hover { opacity: 0.88; }
.gate-submit:disabled { opacity: 0.4; cursor: not-allowed; }
.gate-footer {
  font-size: 11px; font-weight: 300; color: ${B.textDim};
  margin-top: 20px; line-height: 1.6;
}
.gate-error {
  font-size: 12px; color: #C87070; margin-top: 8px;
}
.gate-bar {
  width: 40px; height: 1px; background: ${B.amoebaYellow};
  margin-bottom: 32px;
}

/* ── NAV ── */
.nav { position: fixed; top: 0; left: 0; right: 0; z-index: 100; display: flex; align-items: center; justify-content: space-between; padding: 0 48px; height: 56px; background: ${B.shadowBlack}; border-bottom: 1px solid ${B.borderSubtle}; }
.nav-logo { font-size: 17px; font-weight: 700; letter-spacing: -0.01em; color: ${B.foamWhite}; }
.nav-tabs { display: flex; gap: 2px; }
.nav-tab { font-size: 11px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; padding: 6px 14px; cursor: pointer; border: 1px solid transparent; background: transparent; color: ${B.textMuted}; transition: all 0.18s; }
.nav-tab:hover { color: ${B.foamWhite}; }
.nav-tab.active { color: ${B.shadowBlack}; background: ${B.amoebaYellow}; border-color: ${B.amoebaYellow}; }

/* ── SLIDES ── */
.slides { padding-top: 56px; }
.slide { min-height: 100vh; display: flex; flex-direction: column; justify-content: center; padding: 80px 72px; border-bottom: 1px solid ${B.borderFaint}; position: relative; }
.label { font-size: 10px; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase; color: ${B.textDim}; margin-bottom: 40px; }
.h1 { font-size: clamp(46px, 6vw, 82px); font-weight: 300; line-height: 1.02; letter-spacing: -0.03em; color: ${B.foamWhite}; margin-bottom: 28px; }
.h1 em { font-style: italic; color: ${B.amoebaYellow}; }
.h2 { font-size: clamp(30px, 3.8vw, 50px); font-weight: 300; line-height: 1.05; letter-spacing: -0.025em; color: ${B.foamWhite}; margin-bottom: 20px; }
.h2 em { font-style: italic; color: ${B.amoebaYellow}; }
.body { font-size: 15px; font-weight: 300; line-height: 1.75; color: ${B.coastSand}; max-width: 560px; }
.body-sm { font-size: 13px; font-weight: 300; line-height: 1.7; color: ${B.textMuted}; }
.rule { width: 40px; height: 1px; background: ${B.amoebaYellow}; margin-bottom: 28px; }
.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: start; }
.three-col { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 36px; }

.stat-strip { display: grid; grid-template-columns: repeat(3, 1fr); border: 1px solid ${B.borderSubtle}; margin-top: 52px; }
.stat-cell { padding: 28px 24px; border-right: 1px solid ${B.borderSubtle}; }
.stat-cell:last-child { border-right: none; }
.stat-num { font-size: 38px; font-weight: 300; letter-spacing: -0.03em; color: ${B.amoebaYellow}; line-height: 1; margin-bottom: 8px; }
.stat-label { font-size: 10px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: ${B.textDim}; }

.v-card { padding: 28px; border: 1px solid ${B.borderSubtle}; background: ${B.surfaceDark}; }
.v-card-num { font-size: 10px; font-weight: 700; letter-spacing: 0.12em; color: ${B.amoebaYellow}; margin-bottom: 16px; }
.v-card-title { font-size: 17px; font-weight: 600; letter-spacing: -0.01em; color: ${B.foamWhite}; margin-bottom: 10px; }
.v-card-body { font-size: 13px; line-height: 1.7; color: ${B.textMuted}; }
.v-card-fee { font-size: 11px; font-weight: 500; color: ${B.amoebaYellow}; margin-top: 16px; padding-top: 16px; border-top: 1px solid ${B.borderFaint}; line-height: 1.65; white-space: pre-line; }

.highlight { border-left: 2px solid ${B.amoebaYellow}; padding: 18px 22px; margin: 24px 0; background: rgba(230,255,0,0.025); }
.highlight p { font-size: 17px; font-weight: 300; font-style: italic; color: ${B.foamWhite}; line-height: 1.6; }

.row-list-item { display: flex; justify-content: space-between; align-items: baseline; padding: 11px 0; border-bottom: 1px solid ${B.borderFaint}; }
.row-list-item:first-child { border-top: 1px solid ${B.borderFaint}; }
.row-key { font-size: 13px; font-weight: 300; color: ${B.coastSand}; }
.row-val { font-size: 11px; font-weight: 600; letter-spacing: 0.04em; color: ${B.foamWhite}; }
.row-val.accent { color: ${B.amoebaYellow}; }

.ms-row { display: flex; align-items: center; padding: 10px 0; border-bottom: 1px solid ${B.borderFaint}; }
.ms-dot { width: 6px; height: 6px; border-radius: 50%; margin-right: 10px; flex-shrink: 0; background: ${B.textDim}; }
.ms-dot.done { background: ${B.amoebaYellow}; }
.ms-dot.inprog { background: ${B.coastSand}; }

.project-card { padding: 20px; border: 1px solid ${B.borderSubtle}; background: ${B.surfaceDark}; margin-bottom: 8px; }
.project-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
.project-name { font-size: 16px; font-weight: 600; color: ${B.foamWhite}; }
.tag { font-size: 9px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; padding: 3px 8px; background: rgba(230,255,0,0.1); color: ${B.amoebaYellow}; border: 1px solid rgba(230,255,0,0.2); }
.tag.sand { background: rgba(202,196,183,0.08); color: ${B.coastSand}; border-color: rgba(202,196,183,0.2); }
.project-meta { font-size: 10px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: ${B.textDim}; margin-bottom: 8px; }
.project-desc { font-size: 12px; font-weight: 300; color: ${B.textMuted}; line-height: 1.6; }

.terms-box { border: 1px solid ${B.borderSubtle}; background: ${B.surfaceDark}; padding: 28px; margin-top: 28px; }
.proceeds-table { margin-top: 20px; }
.proceeds-row-item { margin-bottom: 14px; }
.proceeds-top { display: flex; justify-content: space-between; margin-bottom: 6px; }
.proceeds-name { font-size: 12px; font-weight: 300; color: ${B.coastSand}; }
.proceeds-pct { font-size: 11px; font-weight: 600; color: ${B.amoebaYellow}; }
.proceeds-bar { height: 1px; background: ${B.borderSubtle}; position: relative; }
.proceeds-fill { position: absolute; top: 0; left: 0; height: 100%; background: ${B.amoebaYellow}; }

.sandbox { border: 1px solid ${B.borderSubtle}; background: ${B.surfaceDark}; padding: 40px; margin-top: 16px; }
.sandbox-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; padding-bottom: 24px; border-bottom: 1px solid ${B.borderFaint}; }
.sandbox-title { font-size: 12px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: ${B.foamWhite}; }
.scen-tabs { display: flex; gap: 2px; }
.scen-tab { font-size: 10px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; padding: 6px 14px; cursor: pointer; border: 1px solid ${B.borderSubtle}; background: transparent; color: ${B.textMuted}; transition: all 0.18s; }
.scen-tab:hover { color: ${B.foamWhite}; }
.scen-tab.active { background: ${B.amoebaYellow}; color: ${B.shadowBlack}; border-color: ${B.amoebaYellow}; }

.inputs-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 32px; margin-bottom: 32px; }
.input-group { display: flex; flex-direction: column; gap: 6px; }
.input-label { font-size: 9px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: ${B.textDim}; }
.input-value { font-size: 28px; font-weight: 300; letter-spacing: -0.02em; color: ${B.foamWhite}; line-height: 1.1; }
.input-value sup { font-size: 12px; color: ${B.amoebaYellow}; font-weight: 700; margin-left: 2px; }

input[type=range] { -webkit-appearance: none; appearance: none; width: 100%; height: 1px; margin-top: 10px; background: ${B.borderSubtle}; outline: none; cursor: pointer; }
input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; border-radius: 50%; background: ${B.amoebaYellow}; cursor: pointer; border: 2px solid ${B.shadowBlack}; }

.results-grid { display: grid; grid-template-columns: repeat(4, 1fr); border: 1px solid ${B.borderSubtle}; margin-bottom: 32px; }
.result-cell { padding: 20px 18px; border-right: 1px solid ${B.borderFaint}; }
.result-cell:last-child { border-right: none; }
.result-num { font-size: 30px; font-weight: 300; letter-spacing: -0.03em; color: ${B.amoebaYellow}; line-height: 1; margin-bottom: 6px; }
.result-label { font-size: 9px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: ${B.textDim}; }
.badge { display: inline-block; font-size: 9px; font-weight: 700; letter-spacing: 0.08em; padding: 3px 7px; margin-top: 6px; background: rgba(230,255,0,0.1); color: ${B.amoebaYellow}; border: 1px solid rgba(230,255,0,0.25); }
.badge.warn { background: rgba(202,196,183,0.08); color: ${B.coastSand}; border-color: rgba(202,196,183,0.2); }
.badge.danger { background: rgba(180,80,80,0.08); color: #C87070; border-color: rgba(180,80,80,0.2); }

.chart-wrap { width: 100%; height: 200px; margin-bottom: 28px; }
.data-table { width: 100%; border-collapse: collapse; font-size: 11px; }
.data-table th { padding: 8px 10px; text-align: left; font-size: 9px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: ${B.textDim}; border-bottom: 1px solid ${B.borderSubtle}; }
.data-table td { padding: 10px; border-bottom: 1px solid ${B.borderFaint}; color: ${B.coastSand}; font-weight: 300; }
.data-table td.yr { color: ${B.amoebaYellow}; font-weight: 600; }
.data-table td.total { color: ${B.foamWhite}; font-weight: 500; }
.footnote { font-size: 9px; font-weight: 400; letter-spacing: 0.04em; color: ${B.textDim}; margin-top: 20px; line-height: 1.6; }

.cta-wrap { display: flex; gap: 12px; margin-top: 44px; flex-wrap: wrap; }
.btn-primary { font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; padding: 13px 26px; cursor: pointer; background: ${B.amoebaYellow}; color: ${B.shadowBlack}; border: none; transition: opacity 0.15s; }
.btn-primary:hover { opacity: 0.85; }
.btn-secondary { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; padding: 13px 26px; cursor: pointer; background: transparent; color: ${B.foamWhite}; border: 1px solid ${B.borderSubtle}; transition: border-color 0.15s; }
.btn-secondary:hover { border-color: ${B.coastSand}; }

.flywheel { display: flex; align-items: center; flex-wrap: wrap; padding: 22px 24px; border: 1px solid ${B.borderFaint}; background: ${B.shadowBlack}; margin-top: 28px; }
.fw-step { font-size: 13px; font-weight: 300; color: ${B.foamWhite}; }
.fw-arrow { font-size: 11px; font-weight: 700; color: ${B.amoebaYellow}; margin: 2px 10px; }

.bg-grid { position: fixed; inset: 0; pointer-events: none; z-index: 0; background-image: linear-gradient(${B.borderFaint} 1px, transparent 1px), linear-gradient(90deg, ${B.borderFaint} 1px, transparent 1px); background-size: 56px 56px; opacity: 0.35; }
.slide > * { position: relative; z-index: 1; }

@media (max-width: 860px) {
  .slide { padding: 60px 28px; }
  .two-col { grid-template-columns: 1fr; gap: 44px; }
  .three-col { grid-template-columns: 1fr; }
  .inputs-grid { grid-template-columns: 1fr 1fr; }
  .results-grid { grid-template-columns: 1fr 1fr; }
  .stat-strip { grid-template-columns: 1fr; }
  .nav { padding: 0 24px; }
  .nav-tabs { display: none; }
  .sandbox { padding: 24px; }
}
`;

const SCENARIOS = {
  bear: { seedAUM:15, revenueGrowth:35, dealsPerYear:1.5, avgDealSize:18, mgmtFeeRate:1.5, devFeeRate:3.5, stewardshipUnits:40 },
  base: { seedAUM:25, revenueGrowth:65, dealsPerYear:2.5, avgDealSize:24, mgmtFeeRate:2.0, devFeeRate:4.0, stewardshipUnits:65 },
  bull: { seedAUM:40, revenueGrowth:95, dealsPerYear:3.5, avgDealSize:30, mgmtFeeRate:2.0, devFeeRate:4.5, stewardshipUnits:90 },
};

function calcModel(p) {
  const { seedAUM, revenueGrowth, dealsPerYear, avgDealSize, mgmtFeeRate, devFeeRate, stewardshipUnits } = p;
  const aumByYear = [1,2,3,4,5].map((y) => Math.min(seedAUM * (1 + (revenueGrowth/100)*0.4*y), 500));
  const data = [1,2,3,4,5].map((y,i) => {
    const aum = aumByYear[i];
    const mgmt = +(aum*mgmtFeeRate/100).toFixed(2);
    const dev  = +(dealsPerYear*avgDealSize*y*0.6*devFeeRate/100).toFixed(2);
    const stew = +((stewardshipUnits*y*0.7*1800*12)/1_000_000).toFixed(2);
    return { year:`Yr ${y}`, "Mgmt Fees":mgmt, "Dev Fees":dev, Stewardship:stew, Total:+(mgmt+dev+stew).toFixed(2), AUM:+aum.toFixed(1) };
  });
  const yr5 = data[4];
  const moic = +((yr5.Total / Math.max(seedAUM*0.01,0.01))).toFixed(2);
  const irr  = +(((Math.max(moic,0.01)**0.2)-1)*100).toFixed(1);
  return { data, yr5, moic, irr, aumByYear };
}

const fmt    = (n) => `$${n.toFixed(1)}M`;
const fmtPct = (n) => `${n.toFixed(1)}%`;

// ── tiny analytics helper ─────────────────────────────────────────
function track(payload) {
  if (!WEBHOOK_URL || WEBHOOK_URL.startsWith("YOUR_")) return;
  fetch(WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {});
}

function genSessionId() {
  return "s_" + Math.random().toString(36).slice(2,10) + Date.now().toString(36);
}

const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload) return null;
  return (
    <div style={{ background:B.surfaceMid, border:`1px solid ${B.borderSubtle}`, padding:"12px 16px" }}>
      <p style={{ fontSize:10, fontWeight:700, letterSpacing:"0.1em", color:B.amoebaYellow, marginBottom:8 }}>{label}</p>
      {payload.map((p) => <p key={p.name} style={{ fontSize:10, color:p.color, marginBottom:3 }}>{p.name}: ${p.value}M</p>)}
    </div>
  );
};

// ── INVESTOR GATE ─────────────────────────────────────────────────
function InvestorGate({ onEnter }) {
  const [form, setForm] = useState({ name:"", email:"", company:"" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const valid = form.name.trim() && form.email.includes("@") && form.company.trim();

  const handleSubmit = async () => {
    if (!valid) { setError("Please fill in all fields."); return; }
    setLoading(true);
    const sessionId = genSessionId();
    const payload = {
      type: "entry",
      timestamp: new Date().toISOString(),
      sessionId,
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      company: form.company.trim(),
      referrer: document.referrer || "",
      userAgent: navigator.userAgent,
    };
    track(payload);
    setTimeout(() => { onEnter({ ...form, sessionId }); }, 300);
  };

  return (
    <div className="gate-overlay">
      <div className="gate-box">
        <div className="gate-logo">Sysoma</div>
        <div className="gate-eyebrow">Confidential Materials</div>
        <div className="gate-heading">
          Seed Round<br /><em>Investor Deck</em>
        </div>
        <div className="gate-bar" />
        {["name","email","company"].map((field) => (
          <div className="gate-field" key={field}>
            <label className="gate-label">{field === "name" ? "Full Name" : field === "email" ? "Email Address" : "Company / Organization"}</label>
            <input
              className="gate-input"
              type={field === "email" ? "email" : "text"}
              placeholder={field === "name" ? "Jane Smith" : field === "email" ? "jane@firm.com" : "Acme Capital"}
              value={form[field]}
              onChange={(e) => { setForm((f) => ({ ...f, [field]: e.target.value })); setError(""); }}
              onKeyDown={(e) => e.key === "Enter" && valid && handleSubmit()}
            />
          </div>
        ))}
        {error && <div className="gate-error">{error}</div>}
        <button className="gate-submit" disabled={!valid || loading} onClick={handleSubmit}>
          {loading ? "Entering…" : "View Investor Deck →"}
        </button>
        <p className="gate-footer">
          Your information is held in strict confidence and used solely to track access to these materials. By entering you confirm you are a prospective accredited investor.
        </p>
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────
export default function App() {
  const [investor, setInvestor] = useState(null);
  const [active, setActive]     = useState(0);
  const [scenario, setScenario] = useState("base");
  const [params, setParams]     = useState({ ...SCENARIOS.base });
  const refs         = useRef([]);
  const slideEntered = useRef(null);
  const sandboxTimer = useRef(null);

  useEffect(() => { if (SCENARIOS[scenario]) setParams({ ...SCENARIOS[scenario] }); }, [scenario]);

  const model    = calcModel(params);
  const moicClass = model.moic >= 4 ? "" : model.moic >= 2 ? "warn" : "danger";

  // ── slide time tracking ──
  useEffect(() => {
    if (!investor) return;
    slideEntered.current = Date.now();
  }, [active, investor]);

  const logSlideExit = useCallback((slideIdx) => {
    if (!investor || slideEntered.current === null) return;
    const duration = Math.round((Date.now() - slideEntered.current) / 1000);
    if (duration < 1) return;
    track({
      type: "slide",
      timestamp: new Date().toISOString(),
      sessionId: investor.sessionId,
      name: investor.name,
      email: investor.email,
      company: investor.company,
      slideIndex: slideIdx,
      slideName: SLIDE_NAMES[slideIdx],
      duration,
    });
  }, [investor]);

  useEffect(() => {
    if (!investor) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const i = refs.current.indexOf(e.target);
          if (i !== -1) {
            logSlideExit(active);
            setActive(i);
            slideEntered.current = Date.now();
          }
        }
      });
    }, { threshold: 0.4 });
    refs.current.forEach((r) => r && obs.observe(r));
    return () => obs.disconnect();
  }, [investor, logSlideExit]);

  // ── sandbox debounced tracking ──
  const logSandbox = useCallback((currentParams, currentModel, currentScenario) => {
    if (!investor) return;
    clearTimeout(sandboxTimer.current);
    sandboxTimer.current = setTimeout(() => {
      track({
        type: "sandbox",
        timestamp: new Date().toISOString(),
        sessionId: investor.sessionId,
        name: investor.name,
        email: investor.email,
        company: investor.company,
        scenario: currentScenario,
        params: currentParams,
        results: {
          yr5Revenue: currentModel.yr5.Total,
          irr: currentModel.irr,
          moic: currentModel.moic,
        },
      });
    }, 2000); // fires 2s after last slider movement
  }, [investor]);

  const setParam = (key, val) => {
    const newScenario = "custom";
    const newParams   = { ...params, [key]: val };
    setScenario(newScenario);
    setParams(newParams);
    const newModel = calcModel(newParams);
    logSandbox(newParams, newModel, newScenario);
  };

  const scrollTo = (i) => {
    logSlideExit(active);
    refs.current[i]?.scrollIntoView({ behavior:"smooth" });
    setActive(i);
    slideEntered.current = Date.now();
  };

  if (!investor) return (
    <>
      <style>{FONTS}{css}</style>
      <div className="app">
        <div className="bg-grid" />
        <InvestorGate onEnter={(data) => { setInvestor(data); slideEntered.current = Date.now(); }} />
      </div>
    </>
  );

  return (
    <>
      <style>{FONTS}{css}</style>
      <div className="app">
        <div className="bg-grid" />

        <nav className="nav">
          <div className="nav-logo">Sysoma</div>
          <div className="nav-tabs">
            {SLIDE_NAMES.map((s,i) => (
              <button key={s} className={`nav-tab ${active===i?"active":""}`} onClick={() => scrollTo(i)}>{s}</button>
            ))}
          </div>
        </nav>

        <div className="slides">

          {/* 0 COVER */}
          <div className="slide" ref={(el) => (refs.current[0]=el)}>
            <div className="label">Seed Round · Post-Money SAFE</div>
            <div className="h1">Building the infrastructure<br />for <em>regenerative</em><br />real estate.</div>
            <p className="body">Sysoma Partners is a vertically integrated development, fund management, and property stewardship platform. We build for soul, soil, and society — in supply-constrained West Coast markets where aligned capital is starved for an operator.</p>
            <div className="stat-strip">
              {[["$1,000,000","Raise Amount"],["$10M","Valuation Cap"],["20%","Discount Rate"]].map(([n,l]) => (
                <div className="stat-cell" key={l}><div className="stat-num">{n}</div><div className="stat-label">{l}</div></div>
              ))}
            </div>
            <div className="cta-wrap">
              <button className="btn-primary" onClick={() => scrollTo(5)}>Test the Numbers →</button>
              <button className="btn-secondary" onClick={() => scrollTo(1)}>Read the Thesis</button>
            </div>
          </div>

          {/* 1 THESIS */}
          <div className="slide" ref={(el) => (refs.current[1]=el)}>
            <div className="label">01 — Investment Thesis</div>
            <div className="two-col">
              <div>
                <div className="h2">The market is<br /><em>broken by design.</em></div>
                <div className="rule" />
                <p className="body" style={{ marginBottom:20 }}>West Coast infill markets face a structural paradox: chronic housing undersupply meets capital that refuses to move without institutional scale. Most operators chase trophy assets or ignore the middle entirely.</p>
                <div className="highlight"><p>"How we build determines how we live — and right now, we're building for extraction, not endurance."</p></div>
                <p className="body">Sysoma enters at the intersection of unmet demand, aligned capital, and operational depth — building for the long arc, not the quick flip.</p>
              </div>
              <div>
                <div className="label" style={{ marginBottom:16 }}>The Structural Opportunity</div>
                {[
                  ["Pacific Northwest housing deficit","~200,000 units"],
                  ["Infill land — constrained supply","High moat, low competition"],
                  ["Mass timber / regenerative premium","+8–12% rent over conventional"],
                  ["Impact-aligned capital seeking deployment","$B under-allocated"],
                  ["Institutional operators ignoring sub-$100M","Blue ocean below the line"],
                ].map(([k,v]) => (
                  <div className="row-list-item" key={k}>
                    <span className="row-key">{k}</span>
                    <span className="row-val accent">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 2 PLATFORM */}
          <div className="slide" ref={(el) => (refs.current[2]=el)}>
            <div className="label">02 — The Platform</div>
            <div className="h2">Three verticals.<br /><em>One integrated stack.</em></div>
            <p className="body">Each vertical generates independent revenue while feeding compounding value to the others — a self-reinforcing flywheel, not a single-bet developer.</p>
            <div className="three-col">
              {[
                { n:"01", title:"Development", body:"Regenerative mixed-use and multifamily infill. Mass timber. Supply-constrained PNW corridors. In-house design & construction management lineage (Gensler + field).", fee:"Dev Fee: 3.5–5% of project value\nPromoted Interest: 20–30%" },
                { n:"02", title:"Fund Management", body:"Targeting $425M cumulative AUM across four funds. Fund I as proof-of-concept vehicle anchored to active projects. Impact-first mandate with institutional-grade reporting.", fee:"Mgmt Fee: 1.5–2% AUM/yr\nCarried Interest: 20% above hurdle" },
                { n:"03", title:"Sysoma Stewardship", body:"Property management arm retaining portfolio relationships post-completion. Recurring revenue. Data flywheel for future fund underwriting. Community stewardship as brand differentiator.", fee:"Revenue: ~$1,800–2,400/unit/yr\nGross Margin: 40–55%" },
              ].map((c) => (
                <div className="v-card" key={c.n}>
                  <div className="v-card-num">{c.n}</div>
                  <div className="v-card-title">{c.title}</div>
                  <div className="v-card-body">{c.body}</div>
                  <div className="v-card-fee">{c.fee}</div>
                </div>
              ))}
            </div>
            <div className="flywheel">
              {["Develop assets","→","Fund owns assets","→","Stewardship manages","→","Data informs next fund","→","Develop more assets"].map((s,i) => (
                <span key={i} className={s==="→"?"fw-arrow":"fw-step"}>{s}</span>
              ))}
            </div>
          </div>

          {/* 3 TRACTION */}
          <div className="slide" ref={(el) => (refs.current[3]=el)}>
            <div className="label">03 — Traction & Proof Points</div>
            <div className="two-col">
              <div>
                <div className="h2"><em>Grounded</em> in<br />real projects.</div>
                <div className="rule" />
                <p className="body" style={{ marginBottom:28 }}>Sysoma is not pre-revenue speculation. Two flagship projects are active. The platform is operational. The seed round accelerates what's already in motion.</p>
                <div className="project-card">
                  <div className="project-header"><div className="project-name">Fieldlight Row</div><div className="tag">Broke Ground Jan 2026</div></div>
                  <div className="project-meta">605 Maple Ave · La Conner, WA · ~25% Projected IRR</div>
                  <div className="project-desc">Four architecturally driven townhomes at the edge of La Conner's pastoral farmland. Full-height atriums channeling natural light. Proof-of-concept for the Sysoma development model.</div>
                </div>
                <div className="project-card">
                  <div className="project-header"><div className="project-name">West Holly Street</div><div className="tag sand">Pre-Development</div></div>
                  <div className="project-meta">Downtown Bellingham, WA · 79,000 SF · Mass Timber</div>
                  <div className="project-desc">65 residential doors. Mixed-use. Flagship regenerative project demonstrating the full Sysoma thesis at institutional scale.</div>
                </div>
              </div>
              <div>
                <div className="label" style={{ marginBottom:16 }}>Platform Milestones</div>
                {[
                  ["Founding team assembled","done"],["Legal entity & structure complete","done"],
                  ["Investment memorandum published","done"],["Fieldlight Row: construction started","done"],
                  ["West Holly Street: site control","done"],["Investor pipeline: 40+ contacts","done"],
                  ["Fund I term sheet in progress","inprog"],["$1M seed round close","open"],
                  ["Fund I first close ($15–25M)","open"],["Stewardship: first 50 units under mgmt","open"],
                ].map(([label,status]) => (
                  <div className="ms-row" key={label}>
                    <span className={`ms-dot ${status}`} />
                    <span style={{ fontSize:13, fontWeight:300, color:status==="done"?B.foamWhite:B.textMuted, flex:1 }}>{label}</span>
                    {status==="done" && <span style={{ fontSize:9, fontWeight:700, color:B.amoebaYellow }}>✓</span>}
                    {status==="open" && <span style={{ fontSize:9, fontWeight:600, letterSpacing:"0.08em", color:B.textDim }}>RAISING</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4 RAISE */}
          <div className="slide" ref={(el) => (refs.current[4]=el)}>
            <div className="label">04 — The Raise</div>
            <div className="two-col">
              <div>
                <div className="h2">$1M seed.<br /><em>Platform capital.</em></div>
                <div className="rule" />
                <p className="body">This is not project capital. The seed round builds the operating infrastructure enabling Sysoma to execute at institutional scale: core team, Fund I launch, systems, and market activation.</p>
                <div className="highlight"><p>Seed investors access Sysoma's platform growth at a $10M cap — before Fund I closes and before the flywheel is fully visible to the market.</p></div>
                <div className="terms-box">
                  <div className="label" style={{ marginBottom:16 }}>SAFE Terms</div>
                  {[["Instrument","Post-Money SAFE"],["Amount","$1,000,000"],["Valuation Cap","$10,000,000"],["Discount","20%"],["Minimum Check","$25,000"],["Contact","joel@sysomapartners.com"]].map(([k,v]) => (
                    <div className="row-list-item" key={k}><span className="row-key">{k}</span><span className="row-val">{v}</span></div>
                  ))}
                </div>
              </div>
              <div>
                <div className="label" style={{ marginBottom:16 }}>Use of Proceeds</div>
                <div className="proceeds-table">
                  {[["Team & Operations (18 mo runway)","40%"],["Fund I Launch & Legal","25%"],["Technology & Systems","15%"],["Market Development & IR","12%"],["Reserve","8%"]].map(([label,pct]) => (
                    <div className="proceeds-row-item" key={label}>
                      <div className="proceeds-top"><span className="proceeds-name">{label}</span><span className="proceeds-pct">{pct}</span></div>
                      <div className="proceeds-bar"><div className="proceeds-fill" style={{ width:pct }} /></div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop:28, padding:"20px", border:`1px solid ${B.borderFaint}`, background:B.shadowBlack }}>
                  <div className="label" style={{ marginBottom:10 }}>Path to Conversion</div>
                  <p className="body-sm">SAFE converts at Series A or qualified financing event tied to Fund I close ($15M+). Full equity conversion at seed cap or 20% discount — whichever is more favorable to the investor.</p>
                </div>
              </div>
            </div>
          </div>

          {/* 5 SANDBOX */}
          <div className="slide" ref={(el) => (refs.current[5]=el)} style={{ minHeight:"auto", paddingBottom:80 }}>
            <div className="label">05 — Financial Sandbox</div>
            <div className="h2"><em>Test</em> our assumptions.</div>
            <p className="body" style={{ marginBottom:28 }}>Adjust inputs and watch projected platform revenue update in real time. All figures USD millions across three revenue streams: fund management fees, development fees, and Stewardship.</p>

            <div className="sandbox">
              <div className="sandbox-head">
                <div className="sandbox-title">Platform Revenue Model · 5-Year Projection</div>
                <div className="scen-tabs">
                  {["bear","base","bull"].map((s) => (
                    <button key={s} className={`scen-tab ${scenario===s?"active":""}`} onClick={() => setScenario(s)}>{s.charAt(0).toUpperCase()+s.slice(1)}</button>
                  ))}
                </div>
              </div>

              <div className="inputs-grid">
                {[
                  { key:"seedAUM",           label:"Fund I Target AUM",       min:10,  max:60,  step:1,   pre:"$", suf:"M" },
                  { key:"revenueGrowth",     label:"Annual Rev Growth",       min:20,  max:120, step:5,   pre:"",  suf:"%" },
                  { key:"dealsPerYear",      label:"New Deals / Year",        min:1,   max:6,   step:0.5, pre:"",  suf:""  },
                  { key:"avgDealSize",       label:"Avg Deal Size",           min:8,   max:60,  step:2,   pre:"$", suf:"M" },
                  { key:"mgmtFeeRate",       label:"Mgmt Fee Rate",           min:1,   max:2.5, step:0.1, pre:"",  suf:"%" },
                  { key:"stewardshipUnits",  label:"Stewardship Units Yr 5",  min:20,  max:200, step:5,   pre:"",  suf:""  },
                ].map(({ key,label,min,max,step,pre,suf }) => (
                  <div className="input-group" key={key}>
                    <div className="input-label">{label}</div>
                    <div className="input-value">{pre}{step<1?params[key].toFixed(1):params[key]}{suf&&<sup>{suf}</sup>}</div>
                    <input type="range" min={min} max={max} step={step} value={params[key]} onChange={(e) => setParam(key,parseFloat(e.target.value))} />
                  </div>
                ))}
              </div>

              <div className="results-grid">
                <div className="result-cell"><div className="result-num">{fmt(model.yr5.Total)}</div><div className="result-label">Year 5 Platform Revenue</div></div>
                <div className="result-cell"><div className="result-num">{fmt(model.aumByYear[4])}</div><div className="result-label">Est. AUM Year 5</div></div>
                <div className="result-cell"><div className="result-num">{fmt(model.yr5["Mgmt Fees"])}</div><div className="result-label">Recurring Mgmt Fees</div></div>
                <div className="result-cell">
                  <div className="result-num">{fmtPct(model.irr)}</div>
                  <div className="result-label">Implied Seed IRR</div>
                  <div className={`badge ${moicClass}`}>{model.moic.toFixed(1)}x MOIC</div>
                </div>
              </div>

              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={model.data} margin={{ top:8, right:8, bottom:0, left:0 }}>
                    <defs>
                      {[["gM",B.amoebaYellow],["gD",B.coastSand],["gS",B.forestLichen]].map(([id,c]) => (
                        <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="10%" stopColor={c} stopOpacity={0.4} />
                          <stop offset="90%" stopColor={c} stopOpacity={0.02} />
                        </linearGradient>
                      ))}
                    </defs>
                    <CartesianGrid strokeDasharray="2 4" stroke={B.borderFaint} />
                    <XAxis dataKey="year" tick={{ fontFamily:"Archivo", fontSize:10, fill:B.textDim }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontFamily:"Archivo", fontSize:10, fill:B.textDim }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}M`} />
                    <Tooltip content={<ChartTip />} />
                    <Legend wrapperStyle={{ fontFamily:"Archivo", fontSize:10, color:B.textDim, paddingTop:8 }} />
                    <Area type="monotone" dataKey="Mgmt Fees"   stackId="1" stroke={B.amoebaYellow} fill="url(#gM)" strokeWidth={1.5} />
                    <Area type="monotone" dataKey="Dev Fees"    stackId="1" stroke={B.coastSand}    fill="url(#gD)" strokeWidth={1.5} />
                    <Area type="monotone" dataKey="Stewardship" stackId="1" stroke={B.forestLichen} fill="url(#gS)" strokeWidth={1.5} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div style={{ overflowX:"auto" }}>
                <table className="data-table">
                  <thead><tr>{["Year","AUM","Mgmt Fees","Dev Fees","Stewardship","Total Revenue"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {model.data.map((row,i) => (
                      <tr key={i}>
                        <td className="yr">{row.year}</td>
                        <td>${row.AUM}M</td>
                        <td>${row["Mgmt Fees"]}M</td>
                        <td>${row["Dev Fees"]}M</td>
                        <td>${row.Stewardship}M</td>
                        <td className="total">${row.Total}M</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="footnote">Projections are illustrative and for discussion purposes only. Not inclusive of promoted interest, carried interest, or project-level equity returns. Past performance of comparable projects does not guarantee future results.</p>
            </div>

            <div className="cta-wrap">
              <button className="btn-primary" onClick={() => window.open("mailto:joel@sysomapartners.com?subject=Sysoma%20Partners%20%E2%80%94%20Seed%20Round%20Inquiry","_blank")}>Request Investment Memo →</button>
              <button className="btn-secondary" onClick={() => scrollTo(0)}>↑ Back to Top</button>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
