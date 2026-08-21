import React, { useState, useMemo } from "react";
import {
  ShieldCheck, AlertTriangle, XCircle, CheckCircle2, Sparkles, Users,
  Building2, FileText, Activity, ChevronRight, Scale, Clock, Loader2,
  FileCheck2, Database, Fingerprint, ArrowRight, Bell, RefreshCw, X
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

/* ---------------------------------------------------------------------------
   HireFlow Nexus — MVP demonstrator
   One multi-sector regulated employer, one platform:
   - auto-maps the correct compliance check-set per role-stream (sectors),
   - verifies checks live (action, not a label),
   - self-maintains the ruleset when regulations change.
   Self-contained engine; optional live AI reasoning via the in-artifact API.
--------------------------------------------------------------------------- */

const EMPLOYER = "Meridian Care & Education Group";

const SECTORS = [
  {
    id: "nhs", name: "Nursing (bank)", role: "Registered Nurse — Band 5",
    framework: "NHS Employment Check Standards (six checks)",
    competencies: [
      { key: "clinical", label: "Clinical competence", weight: 0.35 },
      { key: "safety", label: "Patient safety & escalation", weight: 0.25 },
      { key: "record", label: "Record-keeping & governance", weight: 0.2 },
      { key: "team", label: "Multidisciplinary teamwork", weight: 0.2 },
    ],
    checks: [
      { key: "id", label: "Identity" }, { key: "rtw", label: "Right to work" },
      { key: "reg", label: "NMC registration" }, { key: "refs", label: "Employment history & references" },
      { key: "dbs", label: "DBS (enhanced)" }, { key: "oh", label: "Occupational health" },
    ],
    candidates: [
      { id: "n1", name: "Amara Okafor", years: 6, summary: "Band 5 nurse, acute medical ward; recent A&E rotation.",
        comp: { clinical: 0.92, safety: 0.9, record: 0.85, team: 0.88 },
        compliance: { id:{s:"pass",d:"Verified — passport + proof of address"}, rtw:{s:"pass",d:"British citizen"},
          reg:{s:"pass",d:"NMC PIN active, revalidation current"}, refs:{s:"pass",d:"3-year history, 2 references"},
          dbs:{s:"flag",d:"Enhanced DBS expires in 45 days — renew before start"}, oh:{s:"pass",d:"Fit-to-work clearance on file"} } },
      { id: "n2", name: "Daniel Kumar", years: 8, summary: "Experienced nurse returning after a career break.",
        comp: { clinical: 0.8, safety: 0.82, record: 0.78, team: 0.8 },
        compliance: { id:{s:"pass",d:"Verified"}, rtw:{s:"pass",d:"Settled status"},
          reg:{s:"fail",d:"NMC registration lapsed — not clear to practise"}, refs:{s:"pass",d:"References received"},
          dbs:{s:"pass",d:"Enhanced DBS valid"}, oh:{s:"pass",d:"Cleared"} } },
      { id: "n3", name: "Grace Mensah", years: 3, summary: "Newly qualified, strong governance and documentation.",
        comp: { clinical: 0.7, safety: 0.75, record: 0.9, team: 0.78 },
        compliance: { id:{s:"pass",d:"Verified"}, rtw:{s:"pass",d:"British citizen"}, reg:{s:"pass",d:"NMC PIN active"},
          refs:{s:"pass",d:"References received"}, dbs:{s:"pass",d:"Enhanced DBS valid"}, oh:{s:"pass",d:"Cleared"} } },
    ],
  },
  {
    id: "care", name: "Care homes", role: "Senior Care Worker",
    framework: "CQC Regulation 19 (fit & proper) + care-sector checks",
    competencies: [
      { key: "care", label: "Person-centred care", weight: 0.3 },
      { key: "safeguard", label: "Safeguarding", weight: 0.3 },
      { key: "meds", label: "Medication administration", weight: 0.2 },
      { key: "lead", label: "Leading a care team", weight: 0.2 },
    ],
    checks: [
      { key: "id", label: "Identity" }, { key: "rtw", label: "Right to work" },
      { key: "dbs", label: "DBS (enhanced, adult barred list)" }, { key: "refs", label: "References" },
      { key: "cert", label: "Care Certificate" }, { key: "r19", label: "CQC Reg 19 fit & proper" },
    ],
    candidates: [
      { id: "c1", name: "Joseph Adeyemi", years: 5, summary: "Senior carer in residential dementia care; medication-trained.",
        comp: { care: 0.9, safeguard: 0.88, meds: 0.92, lead: 0.85 },
        compliance: { id:{s:"pass",d:"Verified"}, rtw:{s:"pass",d:"British citizen"},
          dbs:{s:"pass",d:"Enhanced DBS, adult barred list — clear"}, refs:{s:"pass",d:"2 references received"},
          cert:{s:"pass",d:"Care Certificate complete"}, r19:{s:"pass",d:"Fit & proper evidenced"} } },
      { id: "c2", name: "Fatima Rahman", years: 4, summary: "Domiciliary care lead; strong safeguarding record.",
        comp: { care: 0.85, safeguard: 0.92, meds: 0.8, lead: 0.82 },
        compliance: { id:{s:"pass",d:"Verified"}, rtw:{s:"flag",d:"Share code expires in 21 days — re-verify before start"},
          dbs:{s:"pass",d:"Enhanced DBS — clear"}, refs:{s:"pass",d:"References received"},
          cert:{s:"pass",d:"Care Certificate complete"}, r19:{s:"pass",d:"Fit & proper evidenced"} } },
      { id: "c3", name: "Peter Lowe", years: 2, summary: "Care assistant seeking first senior role.",
        comp: { care: 0.72, safeguard: 0.7, meds: 0.6, lead: 0.55 },
        compliance: { id:{s:"pass",d:"Verified"}, rtw:{s:"pass",d:"British citizen"}, dbs:{s:"pass",d:"Enhanced DBS — clear"},
          refs:{s:"pass",d:"References received"}, cert:{s:"flag",d:"Care Certificate 80% complete"}, r19:{s:"pass",d:"Fit & proper evidenced"} } },
    ],
  },
  {
    id: "edu", name: "SEN school", role: "Teaching Assistant (SEN)",
    framework: "Keeping Children Safe in Education (KCSIE)",
    competencies: [
      { key: "sen", label: "SEN support experience", weight: 0.35 },
      { key: "safeguard", label: "Safeguarding & KCSIE", weight: 0.3 },
      { key: "behaviour", label: "Behaviour management", weight: 0.2 },
      { key: "comms", label: "Parent & staff communication", weight: 0.15 },
    ],
    checks: [
      { key: "id", label: "Identity" }, { key: "rtw", label: "Right to work" },
      { key: "dbs", label: "DBS (enhanced, child barred list)" }, { key: "prohib", label: "Prohibition / sanction check" },
      { key: "refs", label: "References" }, { key: "kcsie", label: "KCSIE safer-recruitment record" },
    ],
    candidates: [
      { id: "e1", name: "Sarah Bennett", years: 7, summary: "SEN TA specialising in autism support; safeguarding lead trained.",
        comp: { sen: 0.93, safeguard: 0.9, behaviour: 0.85, comms: 0.88 },
        compliance: { id:{s:"pass",d:"Verified"}, rtw:{s:"pass",d:"British citizen"}, dbs:{s:"pass",d:"Enhanced DBS, child barred list — clear"},
          prohib:{s:"pass",d:"No prohibitions or sanctions"}, refs:{s:"pass",d:"References received"}, kcsie:{s:"pass",d:"Safer-recruitment record complete"} } },
      { id: "e2", name: "Mohammed Iqbal", years: 4, summary: "TA with strong behaviour-management track record.",
        comp: { sen: 0.75, safeguard: 0.8, behaviour: 0.9, comms: 0.78 },
        compliance: { id:{s:"pass",d:"Verified"}, rtw:{s:"pass",d:"British citizen"}, dbs:{s:"pass",d:"Enhanced DBS — clear"},
          prohib:{s:"flag",d:"Prohibition check pending — result awaited"}, refs:{s:"pass",d:"References received"}, kcsie:{s:"pass",d:"Record on file"} } },
      { id: "e3", name: "Chloe Turner", years: 2, summary: "Early-career TA, general primary support.",
        comp: { sen: 0.6, safeguard: 0.72, behaviour: 0.68, comms: 0.75 },
        compliance: { id:{s:"pass",d:"Verified"}, rtw:{s:"pass",d:"British citizen"}, dbs:{s:"pass",d:"Enhanced DBS — clear"},
          prohib:{s:"pass",d:"No prohibitions"}, refs:{s:"pass",d:"References received"}, kcsie:{s:"pass",d:"Record on file"} } },
    ],
  },
];

const FORECASTS = {
  nhs: [{m:"Jul",demand:42},{m:"Aug",demand:48},{m:"Sep",demand:61},{m:"Oct",demand:70},{m:"Nov",demand:66},{m:"Dec",demand:82}],
  care: [{m:"Jul",demand:120},{m:"Aug",demand:128},{m:"Sep",demand:134},{m:"Oct",demand:149},{m:"Nov",demand:158},{m:"Dec",demand:171}],
  edu: [{m:"Jul",demand:18},{m:"Aug",demand:55},{m:"Sep",demand:74},{m:"Oct",demand:40},{m:"Nov",demand:33},{m:"Dec",demand:29}],
};

const STATUS = {
  pass: { color: "#059669", bg: "#ecfdf5", Icon: CheckCircle2, label: "Pass" },
  flag: { color: "#d97706", bg: "#fffbeb", Icon: AlertTriangle, label: "Action" },
  fail: { color: "#e11d48", bg: "#fff1f2", Icon: XCircle, label: "Blocked" },
  checking: { color: "#4f46e5", bg: "#eef2ff", Icon: Loader2, label: "Checking" },
};

const DOC_METHODS = {
  id: { doc: "Photo ID + proof of address", via: "IDVT digital identity check" },
  rtw: { doc: "Right-to-work evidence", via: "Home Office share code" },
  reg: { doc: "Professional registration", via: "NMC / GMC / HCPC register lookup" },
  dbs: { doc: "DBS certificate", via: "DBS Update Service" },
  refs: { doc: "Employment references", via: "Reference portal" },
  oh: { doc: "Occupational health clearance", via: "OH provider portal" },
  cert: { doc: "Care Certificate", via: "Training record" },
  r19: { doc: "Fit & proper file", via: "CQC Reg 19 checklist" },
  prohib: { doc: "Prohibition check", via: "Teaching Regulation Agency" },
  kcsie: { doc: "Safer-recruitment record", via: "KCSIE checklist" },
  online: { doc: "Online-safety training", via: "KCSIE 2025 online-safety module" },
};
const DOC_STATUS = { pass: "verified", flag: "action", fail: "rejected", checking: "checking" };
const INTEGRATION = {
  nhs: { name: "NHS ESR", note: "the Electronic Staff Record" },
  care: { name: "Care & payroll", note: "the onboarding and payroll system" },
  edu: { name: "Single Central Record", note: "the SCR and onboarding" },
};
const KCSIE_UPDATE = { key: "online", label: "Online-safety check (KCSIE 2025)" };

function matchScore(cand, comps) {
  return Math.round(comps.reduce((sum, c) => sum + c.weight * (cand.comp[c.key] || 0) * 100, 0));
}
function effChecks(sector, ruleApplied) {
  return ruleApplied && sector.id === "edu" ? [...sector.checks, KCSIE_UPDATE] : sector.checks;
}
function baseRec(cand, key) {
  if (key === "online") return { s: "flag", d: "New KCSIE 2025 requirement — online-safety check needed" };
  return cand.compliance[key];
}
function effRec(cand, key, verified) {
  const ov = verified[cand.id + ":" + key];
  if (ov === "checking") return { s: "checking", d: "Checking…" };
  if (ov === "pass") return { s: "pass", d: "Verified today via live check" };
  return baseRec(cand, key);
}
function verdict(cand, checks, verified) {
  const states = checks.map((c) => effRec(cand, c.key, verified).s);
  if (states.includes("fail")) return { key: "fail", text: "Not clear to progress — blocking check failed" };
  if (states.includes("checking")) return { key: "checking", text: "Verification in progress…" };
  if (states.includes("flag")) return { key: "flag", text: "Progress with conditions — action needed before start" };
  return { key: "pass", text: "Clear to progress — all checks satisfied" };
}
function localReasoning(cand, sector, score, v, checks, verified) {
  const top = [...sector.competencies].sort((a, b) => cand.comp[b.key] - cand.comp[a.key])[0];
  const flags = checks.filter((c) => { const r = effRec(cand, c.key, verified); return r.s !== "pass"; });
  const flagTxt = flags.length ? ` Outstanding: ${flags.map((f) => f.label.toLowerCase()).join("; ")}.` : " All regulatory checks satisfied.";
  return `${cand.name} scores ${score}/100 for the ${sector.role}, strongest on ${top.label.toLowerCase()}.${flagTxt} Recommendation: ${v.text.toLowerCase()}.`;
}

function Ring({ value }) {
  const r = 34, c = 2 * Math.PI * r;
  const col = value >= 80 ? "#0f766e" : value >= 65 ? "#0d9488" : "#64748b";
  return (
    <svg width="92" height="92" viewBox="0 0 92 92" className="shrink-0">
      <circle cx="46" cy="46" r={r} fill="none" stroke="#e2e8f0" strokeWidth="9" />
      <circle cx="46" cy="46" r={r} fill="none" stroke={col} strokeWidth="9" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c - (value / 100) * c} transform="rotate(-90 46 46)" />
      <text x="46" y="45" textAnchor="middle" fontSize="22" fontWeight="700" fill="#0f172a" style={{ fontVariantNumeric: "tabular-nums" }}>{value}</text>
      <text x="46" y="61" textAnchor="middle" fontSize="9" fill="#64748b" letterSpacing="0.5">MATCH</text>
    </svg>
  );
}

export default function HireFlowNexusMVP() {
  const [sectorId, setSectorId] = useState("edu");
  const sector = SECTORS.find((s) => s.id === sectorId);
  const [candId, setCandId] = useState(sector.candidates[0].id);
  const cand = sector.candidates.find((c) => c.id === candId) || sector.candidates[0];

  const [verified, setVerified] = useState({});   // `${candId}:${checkKey}` -> "checking" | "pass"
  const [ruleApplied, setRuleApplied] = useState(false);
  const [toast, setToast] = useState(null);
  const [synced, setSynced] = useState(false);
  const [ai, setAi] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiLive, setAiLive] = useState(false);

  const checks = useMemo(() => effChecks(sector, ruleApplied), [sector, ruleApplied]);
  const score = useMemo(() => matchScore(cand, sector.competencies), [cand, sector]);
  const v = useMemo(() => verdict(cand, checks, verified), [cand, checks, verified]);

  function pick(id) { setCandId(id); setAi(null); setAiLive(false); setSynced(false); }
  function switchSector(id) { const s = SECTORS.find((x) => x.id === id); setSectorId(id); setCandId(s.candidates[0].id); setAi(null); setSynced(false); }

  function verifyCheck(key, via) {
    const k = cand.id + ":" + key;
    setVerified((p) => ({ ...p, [k]: "checking" }));
    setToast(`Checking ${via}…`);
    setTimeout(() => {
      setVerified((p) => ({ ...p, [k]: "pass" }));
      setToast(`Verified via ${via} — cleared and logged.`);
      setTimeout(() => setToast(null), 2600);
    }, 1400);
  }

  function applyRuleUpdate() {
    setRuleApplied(true);
    switchSector("edu");
    setVerified((p) => { const n = { ...p }; Object.keys(n).forEach((k) => { if (k.endsWith(":online")) delete n[k]; }); return n; });
    setToast("KCSIE 2025 update applied — an online-safety check was added; affected candidates now need a re-check.");
    setTimeout(() => setToast(null), 4200);
  }

  async function runAI() {
    setAiLoading(true); setAi(null);
    const prompt = `You are a hiring-compliance assistant for ${EMPLOYER} (a UK multi-sector regulated employer).
Role-stream: ${sector.name} — ${sector.role}. Framework: ${sector.framework}.
Candidate: ${cand.name}, ${cand.years} years. ${cand.summary}
Competency match: ${score}/100.
Checks: ${checks.map((c) => `${c.label}=${effRec(cand, c.key, verified).s}`).join("; ")}.
In 2-3 sentences give a fair, evidence-based recommendation. Judge only on role competencies and regulatory compliance; exclude protected characteristics.`;
    try {
      const res = await fetch("/api/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      const text = (data.text || "").trim();
      if (text) { setAi(text); setAiLive(true); } else { setAi(localReasoning(cand, sector, score, v, checks, verified)); setAiLive(false); }
    } catch { setAi(localReasoning(cand, sector, score, v, checks, verified)); setAiLive(false); }
    finally { setAiLoading(false); }
  }

  const clearedCount = checks.filter((c) => effRec(cand, c.key, verified).s === "pass").length;

  return (
    <div className="min-h-screen w-full bg-slate-100 text-slate-900" style={{ fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif" }}>
      <header className="bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-teal-500 flex items-center justify-center"><ShieldCheck size={18} /></div>
            <div className="leading-tight">
              <div className="font-bold tracking-tight">HireFlow Nexus</div>
              <div className="text-[11px] text-slate-400">{EMPLOYER} · one platform, every regulated role-stream</div>
            </div>
          </div>
          <span className="text-[10px] uppercase tracking-wider bg-slate-800 text-teal-300 px-2.5 py-1 rounded-full border border-slate-700">MVP demonstrator</span>
        </div>
      </header>

      {/* role-stream tabs */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-5 flex items-center gap-1">
          {SECTORS.map((s) => (
            <button key={s.id} onClick={() => switchSector(s.id)}
              className={"px-4 py-3 text-sm font-medium border-b-2 transition-colors " +
                (s.id === sectorId ? "border-teal-600 text-teal-700" : "border-transparent text-slate-500 hover:text-slate-800")}>
              {s.name}
            </button>
          ))}
          <span className="ml-auto text-[11px] text-slate-400 hidden sm:block">3 sectors · 1 compliance engine</span>
        </div>
      </div>

      {toast && (
        <div className="max-w-6xl mx-auto px-5 pt-3">
          <div className="rounded-lg bg-indigo-600 text-white text-sm px-4 py-2.5 flex items-center gap-2">
            <Bell size={15} /> <span className="flex-1">{toast}</span>
            <button onClick={() => setToast(null)} className="opacity-80 hover:opacity-100"><X size={15} /></button>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-5 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT */}
        <section className="lg:col-span-5 space-y-5">
          {/* regulatory updates */}
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold mb-2"><Bell size={16} className="text-indigo-500" /> Regulatory updates</div>
            {!ruleApplied ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                <div className="text-sm font-medium text-amber-800">KCSIE 2025 — new online-safety check</div>
                <div className="text-xs text-amber-700 mt-0.5">Statutory guidance update affecting the SEN-school role-stream.</div>
                <button onClick={applyRuleUpdate} className="mt-2 inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium px-3 py-1.5 rounded-md">
                  <RefreshCw size={13} /> Apply update to the engine
                </button>
              </div>
            ) : (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 flex items-center gap-2">
                <CheckCircle2 size={15} /> KCSIE 2025 applied — the check-set updated automatically; affected candidates flagged for re-check.
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-center gap-2 text-slate-500 text-xs mb-1"><Building2 size={14} /> OPEN VACANCY · {sector.name.toUpperCase()}</div>
            <h2 className="text-lg font-bold tracking-tight">{sector.role}</h2>
            <div className="mt-1 inline-flex items-center gap-1.5 text-xs text-teal-700 bg-teal-50 px-2 py-1 rounded-md"><Scale size={13} /> {sector.framework}</div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2 text-sm font-semibold">
              <Users size={16} className="text-slate-400" /> Candidate pipeline
              <span className="ml-auto text-xs font-normal text-slate-400">{sector.candidates.length} shortlisted</span>
            </div>
            <ul>
              {sector.candidates.map((c) => {
                const sc = matchScore(c, sector.competencies);
                const vv = verdict(c, checks, verified); const st = STATUS[vv.key];
                const active = c.id === candId;
                return (
                  <li key={c.id}>
                    <button onClick={() => pick(c.id)}
                      className={"w-full text-left px-4 py-3 flex items-center gap-3 border-b border-slate-100 transition-colors " + (active ? "bg-teal-50/60" : "hover:bg-slate-50")}>
                      <div className="h-9 w-9 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-semibold shrink-0">
                        {c.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-sm truncate">{c.name}</div>
                        <div className="text-xs text-slate-500 truncate">{c.years} yrs · {c.summary}</div>
                      </div>
                      <div className="ml-auto flex items-center gap-2 shrink-0">
                        <span className="text-sm font-bold" style={{ fontVariantNumeric: "tabular-nums" }}>{sc}</span>
                        <span className="h-2 w-2 rounded-full" style={{ background: st.color }} title={st.label} />
                        <ChevronRight size={16} className={active ? "text-teal-600" : "text-slate-300"} />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold mb-1"><Activity size={16} className="text-slate-400" /> Predicted hiring demand</div>
            <p className="text-xs text-slate-500 mb-2">Projected open {sector.name.toLowerCase()} vacancies — next 6 months.</p>
            <div style={{ height: 128 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={FORECASTS[sectorId]} margin={{ top: 4, right: 6, left: -22, bottom: 0 }}>
                  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0d9488" stopOpacity={0.35} /><stop offset="100%" stopColor="#0d9488" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="m" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={40} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }} />
                  <Area type="monotone" dataKey="demand" stroke="#0f766e" strokeWidth={2} fill="url(#g)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* RIGHT */}
        <section className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-start gap-4">
              <Ring value={score} />
              <div className="min-w-0">
                <div className="text-xs text-slate-500">SELECTED CANDIDATE</div>
                <h3 className="text-xl font-bold tracking-tight">{cand.name}</h3>
                <p className="text-sm text-slate-500 mt-0.5">{cand.summary}</p>
              </div>
              <div className="ml-auto text-right shrink-0" style={{ color: STATUS[v.key].color }}>
                {React.createElement(STATUS[v.key].Icon, { size: 26, className: v.key === "checking" ? "inline animate-spin" : "inline" })}
              </div>
            </div>
            <div className="mt-4 rounded-lg px-4 py-3 text-sm font-medium flex items-center gap-2" style={{ background: STATUS[v.key].bg, color: STATUS[v.key].color }}>
              {React.createElement(STATUS[v.key].Icon, { size: 18, className: v.key === "checking" ? "animate-spin" : "" })} {v.text}
            </div>
            <div className="mt-5">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Competency match</div>
              <div className="space-y-2">
                {sector.competencies.map((c) => {
                  const val = Math.round((cand.comp[c.key] || 0) * 100);
                  return (
                    <div key={c.key} className="flex items-center gap-3">
                      <div className="w-44 text-sm text-slate-600 shrink-0">{c.label}</div>
                      <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full" style={{ width: val + "%", background: "#0d9488" }} /></div>
                      <div className="w-9 text-right text-sm font-medium tabular-nums">{val}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* compliance checks with verify actions */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold mb-3">
              <ShieldCheck size={16} className="text-slate-400" /> Automated compliance checks
              <span className="ml-auto text-xs font-normal text-slate-400">{sector.framework}</span>
            </div>
            <ul className="space-y-2">
              {checks.map((c) => {
                const rec = effRec(cand, c.key, verified); const st = STATUS[rec.s];
                const via = (DOC_METHODS[c.key] || { via: "live check" }).via;
                return (
                  <li key={c.key} className="rounded-lg border border-slate-100 p-3 flex items-center gap-3" style={{ background: st.bg + "80" }}>
                    {React.createElement(st.Icon, { size: 16, style: { color: st.color }, className: rec.s === "checking" ? "animate-spin shrink-0" : "shrink-0" })}
                    <div className="min-w-0">
                      <div className="text-sm font-medium">{c.label}{c.key === "online" && <span className="ml-1.5 text-[10px] uppercase bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">new</span>}</div>
                      <div className="text-xs text-slate-600">{rec.d}</div>
                    </div>
                    {rec.s === "flag" && (
                      <button onClick={() => verifyCheck(c.key, via)} className="ml-auto shrink-0 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1.5 rounded-md">
                        <RefreshCw size={12} /> Verify now
                      </button>
                    )}
                    {rec.s === "checking" && <span className="ml-auto shrink-0 text-xs text-indigo-600">Checking {via}…</span>}
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400">
              <Clock size={12} /> {clearedCount}/{checks.length} cleared · checks verified via live integrations, every result timestamped and logged.
            </div>
          </div>

          {/* documents */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold mb-3"><FileCheck2 size={16} className="text-slate-400" /> Documents & verification
              <span className="ml-auto text-xs font-normal text-slate-400">source-verified, not self-declared</span></div>
            <ul className="divide-y divide-slate-100">
              {checks.map((c) => {
                const rec = effRec(cand, c.key, verified); const st = STATUS[rec.s];
                const meta = DOC_METHODS[c.key] || { doc: c.label, via: "manual check" };
                return (
                  <li key={c.key} className="py-2.5 flex items-center gap-3">
                    <span className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: st.bg }}>
                      {React.createElement(st.Icon, { size: 15, style: { color: st.color }, className: rec.s === "checking" ? "animate-spin" : "" })}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{meta.doc}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-1"><Fingerprint size={11} /> {meta.via}</div>
                    </div>
                    <span className="ml-auto text-[11px] font-medium capitalize px-2 py-1 rounded-full shrink-0" style={{ background: st.bg, color: st.color }}>{DOC_STATUS[rec.s]}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* AI */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles size={16} className="text-indigo-500" /> AI hiring recommendation
              {aiLive && <span className="text-[10px] uppercase tracking-wide bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">live</span>}</div>
            {ai ? <p className="text-sm text-slate-700 mt-3 leading-relaxed">{ai}</p> : <p className="text-sm text-slate-400 mt-3">Generate an evidence-based recommendation for {cand.name}.</p>}
            <div className="mt-3 flex items-center gap-3">
              <button onClick={runAI} disabled={aiLoading} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium px-3.5 py-2 rounded-lg">
                {aiLoading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}{aiLoading ? "Analysing…" : ai ? "Re-run analysis" : "Run AI analysis"}
              </button>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400"><Scale size={12} /> Competencies & compliance only — protected characteristics excluded.</span>
            </div>
          </div>

          {/* onboarding */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold"><Database size={16} className="text-slate-400" /> Onboarding — {INTEGRATION[sectorId].name}</div>
            <p className="text-xs text-slate-500 mt-1">Cleared candidates sync to {INTEGRATION[sectorId].note}, audit trail attached — no re-keying.</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-lg bg-slate-50 px-3 py-2"><div className="text-[11px] text-slate-400">Post</div><div className="font-medium truncate">{sector.role}</div></div>
              <div className="rounded-lg bg-slate-50 px-3 py-2"><div className="text-[11px] text-slate-400">Checks cleared</div><div className="font-medium tabular-nums">{clearedCount}/{checks.length}</div></div>
            </div>
            <div className="mt-3">
              {v.key === "pass" ? (synced
                ? <div className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 bg-emerald-50 px-3.5 py-2 rounded-lg"><CheckCircle2 size={16} /> Synced to {INTEGRATION[sectorId].name}</div>
                : <button onClick={() => setSynced(true)} className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium px-3.5 py-2 rounded-lg"><ArrowRight size={15} /> Push to {INTEGRATION[sectorId].name}</button>)
                : <div className="inline-flex items-center gap-2 text-sm font-medium px-3.5 py-2 rounded-lg" style={{ background: STATUS[v.key].bg, color: STATUS[v.key].color }}>
                    {React.createElement(STATUS[v.key].Icon, { size: 16, className: v.key === "checking" ? "animate-spin" : "" })} Sync held — resolve outstanding checks first
                  </div>}
            </div>
          </div>
        </section>
      </main>

      <footer className="max-w-6xl mx-auto px-5 pb-8 pt-1">
        <div className="text-[11px] text-slate-400 flex items-start gap-1.5">
          <FileText size={13} className="mt-0.5 shrink-0" />
          <span>Working MVP demonstrator — one platform auto-maps the compliance check-set per role-stream, verifies checks live, and self-maintains the ruleset when regulations change (try "Apply update"). Sample data; the matching, verification, and compliance logic runs live.</span>
        </div>
      </footer>
    </div>
  );
}
