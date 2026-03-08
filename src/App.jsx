import { useState, useEffect, useCallback } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const fmt = (n, currency = "INR") =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);

const today = () => new Date().toISOString().split("T")[0];
const monthLabel = () => new Date().toLocaleString("default", { month: "long", year: "numeric" });
const monthsUntil = (dateStr) => {
  if (!dateStr) return null;
  const now = new Date(); const target = new Date(dateStr);
  return Math.max(0, (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth()));
};

const CATS = [
  { name: "Housing",       icon: "🏠", color: "#1a535c" },
  { name: "Food",          icon: "🍔", color: "#4ecdc4" },
  { name: "Transport",     icon: "🚗", color: "#ff6b6b" },
  { name: "Entertainment", icon: "🎬", color: "#ffd93d" },
  { name: "Health",        icon: "💊", color: "#6bcb77" },
  { name: "Shopping",      icon: "🛍️", color: "#a855f7" },
  { name: "Utilities",     icon: "⚡", color: "#f97316" },
  { name: "Education",     icon: "📚", color: "#3b82f6" },
  { name: "Other",         icon: "📦", color: "#94a3b8" },
];

const PERSONALITIES = [
  { key: "housing",       label: "The Homebody",     emoji: "🏠", desc: "Your castle is your priority." },
  { key: "food",          label: "The Foodie",        emoji: "🍔", desc: "Life's too short for bad meals." },
  { key: "transport",     label: "The Road Warrior",  emoji: "🚗", desc: "Always on the move." },
  { key: "entertainment", label: "The Entertainer",   emoji: "🎬", desc: "You know how to have fun." },
  { key: "shopping",      label: "The Trendsetter",   emoji: "🛍️", desc: "Style is an investment." },
  { key: "health",        label: "The Wellness Guru", emoji: "💊", desc: "Health is wealth." },
  { key: "education",     label: "The Scholar",       emoji: "📚", desc: "Always investing in yourself." },
  { key: "utilities",     label: "The Pragmatist",    emoji: "⚡", desc: "Keeping the lights on." },
  { key: "other",         label: "The Wildcard",      emoji: "🎲", desc: "Life is full of surprises." },
];

const NAV = [
  { id: "overview",   icon: "⬡", label: "Overview"  },
  { id: "expenses",   icon: "↕", label: "Expenses"  },
  { id: "savings",    icon: "◎", label: "Goals"     },
  { id: "budget",     icon: "⊞", label: "Budget"    },
  { id: "recurring",  icon: "↻", label: "Recurring" },
  { id: "reports",    icon: "▦", label: "Reports"   },
];

const STORAGE_KEY = "finlo_v2";
const blankState = { profile: null, expenses: [], goals: [], budgets: {}, recurring: [], lastRecurringApplied: null };

function load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || blankState; }
  catch { return blankState; }
}
function persist(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

function ProgressRing({ value, max, size = 72, stroke = 6, color = "#4ecdc4" }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / (max || 1), 1);
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.7s cubic-bezier(.4,0,.2,1)" }} />
    </svg>
  );
}

function Bar2({ value, max, color, h = 7 }) {
  const pct = Math.min((value / (max || 1)) * 100, 100);
  return (
    <div style={{ background: "#f1f5f9", borderRadius: 99, height: h, overflow: "hidden" }}>
      <div style={{ width: `${pct}%`, background: color, height: "100%", borderRadius: 99, transition: "width .6s cubic-bezier(.4,0,.2,1)" }} />
    </div>
  );
}

function Modal({ onClose, title, children }) {
  return (
    <div onClick={onClose} style={{ position:"fixed",inset:0,background:"rgba(15,23,42,.5)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,backdropFilter:"blur(3px)" }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:"#fff",borderRadius:22,padding:32,width:400,boxShadow:"0 20px 60px rgba(0,0,0,.2)",maxHeight:"90vh",overflowY:"auto" }}>
        <div style={{ fontSize:18,fontWeight:700,marginBottom:20,fontFamily:"'Playfair Display',serif",color:"#0f172a" }}>{title}</div>
        {children}
      </div>
    </div>
  );
}

const S = {
  app: { fontFamily:"'Sora','Segoe UI',sans-serif",background:"#f8fafc",minHeight:"100vh",display:"flex",color:"#0f172a" },
  sidebar: { width:220,background:"#0f172a",display:"flex",flexDirection:"column",padding:"28px 0 20px",gap:2,minHeight:"100vh",position:"sticky",top:0,height:"100vh" },
  logo: { padding:"0 22px 24px",borderBottom:"1px solid #1e293b",marginBottom:6 },
  nav: (a) => ({ display:"flex",alignItems:"center",gap:10,padding:"10px 22px",cursor:"pointer",borderRadius:"0 14px 14px 0",marginRight:10,fontWeight:a?600:400,color:a?"#4ecdc4":"#64748b",background:a?"rgba(78,205,196,.08)":"transparent",fontSize:14,transition:"all .15s",borderLeft:`3px solid ${a?"#4ecdc4":"transparent"}` }),
  main: { flex:1,padding:"32px 36px",overflowY:"auto",maxWidth:1080 },
  card: { background:"#fff",border:"1.5px solid #e8f0f7",borderRadius:18,padding:24,boxShadow:"0 1px 6px rgba(0,0,0,.04)" },
  grid4: { display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:22 },
  grid2: { display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:22 },
  btn: { background:"#4ecdc4",color:"#0f172a",border:"none",borderRadius:12,padding:"10px 20px",fontSize:13,fontWeight:700,cursor:"pointer" },
  btnOut: { background:"transparent",color:"#4ecdc4",border:"1.5px solid #4ecdc4",borderRadius:12,padding:"9px 18px",fontSize:13,fontWeight:600,cursor:"pointer" },
  btnDanger: { background:"transparent",color:"#ef4444",border:"none",cursor:"pointer",fontSize:18,padding:0,lineHeight:1 },
  input: { width:"100%",border:"1.5px solid #e2e8f0",borderRadius:12,padding:"10px 14px",fontSize:14,color:"#0f172a",background:"#f8fafc",outline:"none",boxSizing:"border-box" },
  select: { width:"100%",border:"1.5px solid #e2e8f0",borderRadius:12,padding:"10px 14px",fontSize:14,color:"#0f172a",background:"#f8fafc",outline:"none" },
  label: { fontSize:12,fontWeight:600,color:"#64748b",marginBottom:4,display:"block",letterSpacing:.4 },
  tag: (c) => ({ background:c+"22",color:c,borderRadius:8,padding:"2px 10px",fontSize:11,fontWeight:600 }),
  sectionTitle: { fontSize:15,fontWeight:700,color:"#0f172a",marginBottom:16,display:"flex",justifyContent:"space-between",alignItems:"center" },
};

function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name:"", income:"", currency:"INR" });
  const up = (k,v) => setForm(p=>({...p,[k]:v}));

  return (
    <div style={{ minHeight:"100vh",background:"linear-gradient(135deg,#0f172a 0%,#1e3a4a 100%)",display:"flex",alignItems:"center",justifyContent:"center",padding:24 }}>
      <div style={{ background:"#fff",borderRadius:28,padding:"44px 40px",width:440,boxShadow:"0 30px 80px rgba(0,0,0,.3)" }}>
        {step === 0 ? (
          <>
            <div style={{ fontFamily:"'Playfair Display',serif",fontSize:30,color:"#0f172a",marginBottom:6 }}>Welcome to Finlo 👋</div>
            <div style={{ fontSize:14,color:"#64748b",marginBottom:28 }}>Your personal finance companion. Let's get you set up.</div>
            <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
              <div><label style={S.label}>YOUR NAME</label><input style={S.input} placeholder="e.g. Arjun" value={form.name} onChange={e=>up("name",e.target.value)} autoFocus onKeyDown={e=>e.key==="Enter"&&form.name.trim()&&setStep(1)} /></div>
              <button style={{ ...S.btn,marginTop:4 }} disabled={!form.name.trim()} onClick={()=>setStep(1)}>Continue →</button>
            </div>
          </>
        ) : (
          <>
            <div style={{ fontFamily:"'Playfair Display',serif",fontSize:28,color:"#0f172a",marginBottom:6 }}>Hi {form.name}! 💰</div>
            <div style={{ fontSize:14,color:"#64748b",marginBottom:28 }}>Tell us your monthly income to build your plan.</div>
            <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
              <div>
                <label style={S.label}>CURRENCY</label>
                <select style={S.select} value={form.currency} onChange={e=>up("currency",e.target.value)}>
                  <option value="INR">₹ Indian Rupee</option>
                  <option value="USD">$ US Dollar</option>
                  <option value="EUR">€ Euro</option>
                  <option value="GBP">£ British Pound</option>
                </select>
              </div>
              <div><label style={S.label}>MONTHLY INCOME</label><input style={S.input} type="number" placeholder="e.g. 75000" value={form.income} onChange={e=>up("income",e.target.value)} autoFocus /></div>
              {form.income > 0 && (
                <div style={{ background:"#f0fdfa",borderRadius:12,padding:14,fontSize:13,color:"#0f172a",border:"1px solid #99f6e4" }}>
                  <strong>50/30/20 plan:</strong><br/>
                  <span style={{ color:"#1a535c" }}>Needs {fmt(form.income*.5,form.currency)}</span> · <span style={{ color:"#4ecdc4" }}>Wants {fmt(form.income*.3,form.currency)}</span> · <span style={{ color:"#6bcb77" }}>Savings {fmt(form.income*.2,form.currency)}</span>
                </div>
              )}
              <div style={{ display:"flex",gap:10 }}>
                <button style={{ ...S.btnOut,flex:1 }} onClick={()=>setStep(0)}>← Back</button>
                <button style={{ ...S.btn,flex:2 }} disabled={!form.income} onClick={()=>onDone({ ...form, income: Number(form.income) })}>Start Tracking 🚀</button>
              </div>
            </div>
          </>
        )}
        <div style={{ display:"flex",gap:6,justifyContent:"center",marginTop:24 }}>
          {[0,1].map(i=><div key={i} style={{ width:i===step?24:8,height:8,borderRadius:99,background:i===step?"#4ecdc4":"#e2e8f0",transition:"all .2s" }} />)}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState(() => load());
  const [tab, setTab] = useState("overview");
  const [showAddExp, setShowAddExp] = useState(false);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [showAddRec, setShowAddRec] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [newExp, setNewExp] = useState({ amount:"", category:"Food", note:"", date:today() });
  const [newGoal, setNewGoal] = useState({ name:"", target:"", saved:"", icon:"🎯", deadline:"" });
  const [newRec, setNewRec] = useState({ amount:"", category:"Housing", note:"", day:1 });
  const [settingsForm, setSettingsForm] = useState({});
  const [fundInputs, setFundInputs] = useState({});

  const upData = useCallback(fn => {
    setData(prev => { const next = fn(prev); persist(next); return next; });
  }, []);

  useEffect(() => {
    const thisMonth = new Date().toISOString().slice(0,7);
    if (!data.profile || data.lastRecurringApplied === thisMonth || !data.recurring.length) return;
    upData(prev => {
      const added = prev.recurring.map(r => ({
        id: Date.now() + Math.random(), amount: r.amount, category: r.category,
        note: r.note + " (auto)", date: `${thisMonth}-${String(r.day).padStart(2,"0")}`, recurring: true
      }));
      return { ...prev, expenses: [...prev.expenses, ...added], lastRecurringApplied: thisMonth };
    });
  }, [data.profile]);

  if (!data.profile) {
    return <Onboarding onDone={profile => upData(prev => ({ ...prev, profile }))} />;
  }

  const { profile, expenses, goals, budgets, recurring } = data;
  const C = profile.currency;
  const totalExp = expenses.reduce((s,e) => s+e.amount, 0);
  const balance  = profile.income - totalExp;
  const savRate  = profile.income > 0 ? Math.round((balance/profile.income)*100) : 0;
  const catTotals = CATS.map(c => ({ ...c, total: expenses.filter(e=>e.category===c.name).reduce((s,e)=>s+e.amount,0) })).filter(c=>c.total>0);
  const topCat = [...catTotals].sort((a,b)=>b.total-a.total)[0];
  const personality = topCat ? PERSONALITIES.find(p => p.key === topCat.name.toLowerCase()) || { label:"The Saver", emoji:"💰", desc:"You keep a tight grip on spending!" } : null;

  function addExpense() {
    if (!newExp.amount) return;
    upData(prev => ({ ...prev, expenses: [...prev.expenses, { ...newExp, id:Date.now(), amount:Number(newExp.amount) }] }));
    setNewExp({ amount:"", category:"Food", note:"", date:today() });
    setShowAddExp(false);
  }
  function addGoal() {
    if (!newGoal.name || !newGoal.target) return;
    const colors = CATS.map(c=>c.color);
    upData(prev => ({ ...prev, goals: [...prev.goals, { ...newGoal, id:Date.now(), target:Number(newGoal.target), saved:Number(newGoal.saved||0), color:colors[prev.goals.length % colors.length] }] }));
    setNewGoal({ name:"", target:"", saved:"", icon:"🎯", deadline:"" });
    setShowAddGoal(false);
  }
  function addRecurring() {
    if (!newRec.amount) return;
    upData(prev => ({ ...prev, recurring: [...prev.recurring, { ...newRec, id:Date.now(), amount:Number(newRec.amount) }] }));
    setNewRec({ amount:"", category:"Housing", note:"", day:1 });
    setShowAddRec(false);
  }
  function saveSettings() {
    upData(prev => ({ ...prev, profile: { ...prev.profile, ...settingsForm, income:Number(settingsForm.income||prev.profile.income) } }));
    setShowSettings(false);
  }
  function resetAll() {
    if (window.confirm("Reset all data? This cannot be undone.")) { localStorage.removeItem(STORAGE_KEY); setData(blankState); }
  }

  const Overview = () => {
    const alerts = CATS.map(c => {
      const budget = budgets[c.name]; if (!budget) return null;
      const spent = expenses.filter(e=>e.category===c.name).reduce((s,e)=>s+e.amount,0);
      const pct = spent/budget;
      if (pct>=1) return { msg:`🔴 Over budget on ${c.icon} ${c.name}! (${fmt(spent,C)} / ${fmt(budget,C)})`, level:"over" };
      if (pct>=.8) return { msg:`🟡 80% of ${c.icon} ${c.name} budget used`, level:"warn" };
      return null;
    }).filter(Boolean);

    return (
      <div>
        {alerts.map((a,i) => (
          <div key={i} style={{ background:a.level==="over"?"#fef2f2":"#fffbeb",border:`1px solid ${a.level==="over"?"#fca5a5":"#fcd34d"}`,borderRadius:12,padding:"10px 16px",fontSize:13,color:a.level==="over"?"#dc2626":"#92400e",marginBottom:10 }}>{a.msg}</div>
        ))}
        <div style={S.grid4}>
          {[
            { label:"Monthly Income", val:fmt(profile.income,C), icon:"💰", accent:"#0f172a" },
            { label:"Total Spent",    val:fmt(totalExp,C),       icon:"📤", accent:"#ef4444" },
            { label:"Balance Left",  val:fmt(balance,C),        icon:"🏦", accent:balance>=0?"#10b981":"#ef4444" },
            { label:"Goals Saved",   val:fmt(goals.reduce((s,g)=>s+g.saved,0),C), icon:"🎯", accent:"#4ecdc4" },
          ].map(s => (
            <div key={s.label} style={{ ...S.card, borderTop:`3px solid ${s.accent}` }}>
              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:8 }}><span style={{ fontSize:12,color:"#64748b",fontWeight:500 }}>{s.label}</span><span style={{ fontSize:20 }}>{s.icon}</span></div>
              <div style={{ fontSize:22,fontWeight:700,color:s.accent,fontFamily:"'Playfair Display',serif" }}>{s.val}</div>
            </div>
          ))}
        </div>

        <div style={S.grid2}>
          <div style={S.card}>
            <div style={S.sectionTitle}>Spending Breakdown</div>
            {catTotals.length === 0 ? (
              <div style={{ color:"#94a3b8",fontSize:14,textAlign:"center",padding:"40px 0" }}>No expenses yet — add your first one!</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={170}>
                  <PieChart><Pie data={catTotals} dataKey="total" nameKey="name" cx="50%" cy="50%" outerRadius={72} innerRadius={40}>
                    {catTotals.map((e,i) => <Cell key={i} fill={e.color} />)}
                  </Pie><Tooltip formatter={v=>fmt(v,C)} /></PieChart>
                </ResponsiveContainer>
                <div style={{ display:"flex",flexWrap:"wrap",gap:8,marginTop:8 }}>
                  {catTotals.map(c => <span key={c.name} style={{ display:"flex",alignItems:"center",gap:4,fontSize:11,color:"#64748b" }}><span style={{ width:8,height:8,borderRadius:2,background:c.color,display:"inline-block" }}/>{c.icon} {c.name}</span>)}
                </div>
              </>
            )}
          </div>

          <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
            {personality ? (
              <div style={{ ...S.card,background:"linear-gradient(135deg,#0f172a,#1e3a4a)",color:"#fff",flex:1 }}>
                <div style={{ fontSize:11,color:"#4ecdc4",fontWeight:600,marginBottom:8,letterSpacing:.6 }}>YOUR SPENDING PERSONALITY</div>
                <div style={{ fontSize:40,marginBottom:6 }}>{personality.emoji}</div>
                <div style={{ fontFamily:"'Playfair Display',serif",fontSize:20,marginBottom:4 }}>{personality.label}</div>
                <div style={{ fontSize:13,color:"#94a3b8",marginBottom:8 }}>{personality.desc}</div>
                <div style={{ fontSize:12,color:"#4ecdc4" }}>Top: {topCat.icon} {topCat.name} — {fmt(topCat.total,C)}</div>
              </div>
            ) : (
              <div style={{ ...S.card,flex:1,display:"flex",alignItems:"center",justifyContent:"center",color:"#94a3b8",flexDirection:"column",gap:8,padding:"30px 0" }}>
                <div style={{ fontSize:36 }}>💡</div>
                <div style={{ fontSize:13,textAlign:"center" }}>Add expenses to discover your spending personality!</div>
              </div>
            )}
            <div style={{ ...S.card,flex:1 }}>
              <div style={{ fontSize:12,fontWeight:600,color:"#64748b",marginBottom:10,letterSpacing:.4 }}>50/30/20 RULE</div>
              {[{l:"Needs 50%",v:Math.round(profile.income*.5),c:"#4ecdc4"},{l:"Wants 30%",v:Math.round(profile.income*.3),c:"#ffd93d"},{l:"Savings 20%",v:Math.round(profile.income*.2),c:"#6bcb77"}].map(r=>(
                <div key={r.l} style={{ marginBottom:10 }}>
                  <div style={{ display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:4 }}><span style={{ color:"#64748b" }}>{r.l}</span><strong>{fmt(r.v,C)}</strong></div>
                  <Bar2 value={r.v} max={profile.income} color={r.c} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const Expenses = () => (
    <div>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20 }}>
        <div style={{ fontSize:14,color:"#64748b" }}>Total: <strong style={{ color:"#0f172a" }}>{fmt(totalExp,C)}</strong></div>
        <button style={S.btn} onClick={()=>setShowAddExp(true)}>+ Add Expense</button>
      </div>
      {catTotals.length > 0 && (
        <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:20 }}>
          {catTotals.map(c => (
            <div key={c.name} style={{ ...S.card,padding:"12px 14px",borderLeft:`3px solid ${c.color}` }}>
              <div style={{ fontSize:17,marginBottom:2 }}>{c.icon}</div>
              <div style={{ fontSize:11,color:"#64748b" }}>{c.name}</div>
              <div style={{ fontWeight:700,color:c.color,fontSize:16,fontFamily:"'Playfair Display',serif" }}>{fmt(c.total,C)}</div>
            </div>
          ))}
        </div>
      )}
      <div style={S.card}>
        <div style={S.sectionTitle}>All Transactions</div>
        {expenses.length === 0 ? (
          <div style={{ color:"#94a3b8",textAlign:"center",padding:"40px 0",fontSize:14 }}>No expenses yet. Hit "+ Add Expense" to get started!</div>
        ) : (
          <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
            {[...expenses].reverse().map(exp => {
              const cat = CATS.find(c=>c.name===exp.category)||CATS[8];
              return (
                <div key={exp.id} style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 14px",background:"#f8fafc",borderRadius:12 }}>
                  <div style={{ display:"flex",alignItems:"center",gap:12 }}>
                    <div style={{ width:38,height:38,borderRadius:10,background:cat.color+"22",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18 }}>{cat.icon}</div>
                    <div>
                      <div style={{ fontWeight:500,fontSize:14 }}>{exp.note||exp.category}</div>
                      <div style={{ fontSize:11,color:"#94a3b8" }}>{exp.date} · <span style={S.tag(cat.color)}>{exp.category}</span>{exp.recurring&&<span style={{ marginLeft:4,...S.tag("#f97316") }}>↻ auto</span>}</div>
                    </div>
                  </div>
                  <div style={{ display:"flex",alignItems:"center",gap:12 }}>
                    <span style={{ fontWeight:700,fontSize:15,color:"#ef4444" }}>−{fmt(exp.amount,C)}</span>
                    <button style={S.btnDanger} onClick={()=>upData(prev=>({...prev,expenses:prev.expenses.filter(e=>e.id!==exp.id)}))}>×</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  const Goals = () => (
    <div>
      <div style={{ display:"flex",justifyContent:"flex-end",marginBottom:20 }}>
        <button style={S.btn} onClick={()=>setShowAddGoal(true)}>+ New Goal</button>
      </div>
      {goals.length === 0 ? (
        <div style={{ ...S.card,textAlign:"center",padding:"60px 0",color:"#94a3b8" }}>
          <div style={{ fontSize:48,marginBottom:12 }}>🎯</div>
          <div style={{ fontSize:16,fontWeight:600,marginBottom:6 }}>No goals yet</div>
          <div style={{ fontSize:13 }}>Set your first savings goal to start your journey!</div>
        </div>
      ) : (
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:20 }}>
          {goals.map(goal => {
            const pct = Math.round((goal.saved/goal.target)*100);
            const rem = goal.target - goal.saved;
            const months = monthsUntil(goal.deadline);
            const monthlyNeeded = months && months > 0 ? Math.ceil(rem/months) : null;
            return (
              <div key={goal.id} style={{ ...S.card,position:"relative" }}>
                <button style={{ ...S.btnDanger,position:"absolute",top:16,right:16 }} onClick={()=>upData(prev=>({...prev,goals:prev.goals.filter(g=>g.id!==goal.id)}))}>×</button>
                <div style={{ display:"flex",gap:14,alignItems:"center",marginBottom:14 }}>
                  <div style={{ position:"relative",width:72,height:72,flexShrink:0 }}>
                    <ProgressRing value={goal.saved} max={goal.target} color={goal.color} />
                    <div style={{ position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:goal.color }}>{pct}%</div>
                  </div>
                  <div>
                    <div style={{ fontSize:22,marginBottom:2 }}>{goal.icon}</div>
                    <div style={{ fontWeight:700,fontSize:16,fontFamily:"'Playfair Display',serif" }}>{goal.name}</div>
                    <div style={{ fontSize:12,color:"#94a3b8" }}>Target: {fmt(goal.target,C)}</div>
                  </div>
                </div>
                <Bar2 value={goal.saved} max={goal.target} color={goal.color} h={8} />
                <div style={{ display:"flex",justifyContent:"space-between",fontSize:13,marginTop:8 }}>
                  <span style={{ color:goal.color,fontWeight:600 }}>{fmt(goal.saved,C)} saved</span>
                  <span style={{ color:"#94a3b8" }}>{fmt(rem,C)} left</span>
                </div>
                {goal.deadline && (
                  <div style={{ marginTop:8,background:"#f8fafc",borderRadius:10,padding:"8px 12px",fontSize:12 }}>
                    📅 Deadline: <strong>{goal.deadline}</strong>{months!==null&&<span style={{ color:"#64748b" }}> · {months} months left</span>}
                    {monthlyNeeded && <div style={{ color:"#4ecdc4",fontWeight:600,marginTop:2 }}>Save {fmt(monthlyNeeded,C)}/month to reach this</div>}
                  </div>
                )}
                {pct >= 100 && <div style={{ marginTop:8,background:"#f0fdf4",border:"1px solid #86efac",borderRadius:10,padding:"8px 12px",fontSize:13,color:"#15803d",fontWeight:600 }}>🎉 Goal achieved!</div>}
                <div style={{ marginTop:12,display:"flex",gap:8 }}>
                  <input style={{ ...S.input,flex:1 }} type="number" placeholder="Add funds…" value={fundInputs[goal.id]||""}
                    onChange={e=>setFundInputs(p=>({...p,[goal.id]:e.target.value}))}
                    onKeyDown={e=>{ if(e.key==="Enter"&&fundInputs[goal.id]){ upData(prev=>({...prev,goals:prev.goals.map(g=>g.id===goal.id?{...g,saved:Math.min(g.saved+Number(fundInputs[goal.id]),g.target)}:g)})); setFundInputs(p=>({...p,[goal.id]:""})); }}} />
                  <button style={S.btn} onClick={()=>{ if(fundInputs[goal.id]){ upData(prev=>({...prev,goals:prev.goals.map(g=>g.id===goal.id?{...g,saved:Math.min(g.saved+Number(fundInputs[goal.id]),g.target)}:g)})); setFundInputs(p=>({...p,[goal.id]:""})); }}}>Add</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const Budget = () => (
    <div>
      <div style={{ ...S.card,marginBottom:20 }}>
        <div style={S.sectionTitle}>Monthly Income</div>
        <div style={{ display:"flex",gap:14,alignItems:"center" }}>
          <input style={{ ...S.input,maxWidth:200 }} type="number" value={profile.income}
            onChange={e=>upData(prev=>({...prev,profile:{...prev.profile,income:Number(e.target.value)}}))} />
          <span style={{ fontSize:14,color:"#64748b" }}>Remaining: <strong style={{ color:balance>=0?"#10b981":"#ef4444" }}>{fmt(balance,C)}</strong></span>
        </div>
      </div>
      <div style={S.card}>
        <div style={S.sectionTitle}>Budget Limits per Category</div>
        <div style={{ display:"flex",flexDirection:"column",gap:18 }}>
          {CATS.map(cat => {
            const spent = expenses.filter(e=>e.category===cat.name).reduce((s,e)=>s+e.amount,0);
            const budget = budgets[cat.name]||0;
            const over = budget>0 && spent>budget;
            return (
              <div key={cat.name}>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6 }}>
                  <span style={{ fontSize:14,fontWeight:500,display:"flex",alignItems:"center",gap:8 }}>{cat.icon} {cat.name}</span>
                  <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                    {over && <span style={{ background:"#fef2f2",color:"#dc2626",borderRadius:8,padding:"2px 10px",fontSize:11,fontWeight:600 }}>⚠️ Over!</span>}
                    <span style={{ fontSize:12,color:"#94a3b8" }}>Spent {fmt(spent,C)}</span>
                    <input style={{ ...S.input,width:110,padding:"5px 10px",fontSize:13 }} type="number" value={budget||""} placeholder="Set limit"
                      onChange={e=>upData(prev=>({...prev,budgets:{...prev.budgets,[cat.name]:Number(e.target.value)}}))} />
                  </div>
                </div>
                <Bar2 value={spent} max={budget||spent||1} color={over?"#ef4444":cat.color} h={6} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const Recurring = () => (
    <div>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20 }}>
        <div style={{ fontSize:14,color:"#64748b" }}>Auto-added to expenses every month.</div>
        <button style={S.btn} onClick={()=>setShowAddRec(true)}>+ Add Recurring</button>
      </div>
      {recurring.length === 0 ? (
        <div style={{ ...S.card,textAlign:"center",padding:"60px 0",color:"#94a3b8" }}>
          <div style={{ fontSize:48,marginBottom:12 }}>↻</div>
          <div style={{ fontSize:16,fontWeight:600,marginBottom:6 }}>No recurring expenses</div>
          <div style={{ fontSize:13 }}>Add rent, subscriptions, EMIs etc.</div>
        </div>
      ) : (
        <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
          {recurring.map(r => {
            const cat = CATS.find(c=>c.name===r.category)||CATS[8];
            return (
              <div key={r.id} style={{ ...S.card,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 20px" }}>
                <div style={{ display:"flex",alignItems:"center",gap:14 }}>
                  <div style={{ width:42,height:42,borderRadius:12,background:cat.color+"22",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20 }}>{cat.icon}</div>
                  <div>
                    <div style={{ fontWeight:600,fontSize:15 }}>{r.note||r.category}</div>
                    <div style={{ fontSize:12,color:"#94a3b8" }}>Every month on day {r.day} · <span style={S.tag(cat.color)}>{r.category}</span></div>
                  </div>
                </div>
                <div style={{ display:"flex",alignItems:"center",gap:14 }}>
                  <span style={{ fontWeight:700,fontSize:16,fontFamily:"'Playfair Display',serif" }}>{fmt(r.amount,C)}</span>
                  <button style={S.btnDanger} onClick={()=>upData(prev=>({...prev,recurring:prev.recurring.filter(x=>x.id!==r.id)}))}>×</button>
                </div>
              </div>
            );
          })}
          <div style={{ ...S.card,background:"#f0fdfa",border:"1.5px solid #99f6e4",display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 20px" }}>
            <span style={{ fontWeight:600 }}>Total Monthly Recurring</span>
            <span style={{ fontFamily:"'Playfair Display',serif",fontSize:18,fontWeight:700,color:"#0d9488" }}>{fmt(recurring.reduce((s,r)=>s+r.amount,0),C)}</span>
          </div>
        </div>
      )}
    </div>
  );

  const Reports = () => {
    const top5 = [...expenses].sort((a,b)=>b.amount-a.amount).slice(0,5);
    return (
      <div>
        <div style={S.grid2}>
          <div style={S.card}>
            <div style={S.sectionTitle}>Category Breakdown</div>
            {catTotals.length === 0 ? <div style={{ color:"#94a3b8",fontSize:13,textAlign:"center",padding:"30px 0" }}>No data yet</div> : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={catTotals} layout="vertical" barSize={12}>
                  <XAxis type="number" tick={{ fontSize:11 }} tickFormatter={v=>`${(v/1000).toFixed(0)}k`} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize:11 }} width={90} />
                  <Tooltip formatter={v=>fmt(v,C)} />
                  <Bar dataKey="total" radius={[0,8,8,0]}>{catTotals.map((e,i)=><Cell key={i} fill={e.color} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          <div style={S.card}>
            <div style={S.sectionTitle}>Financial Health</div>
            <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
              {[
                { label:"Savings Rate",      value:`${savRate}%`,         ok:savRate>=20, hint:savRate>=20?"✅ On track":"⚠️ Below 20% target" },
                { label:"Top Category",      value:topCat?`${topCat.icon} ${topCat.name}`:"—", ok:true, hint:topCat?fmt(topCat.total,C):"" },
                { label:"Goals Complete",    value:`${goals.filter(g=>g.saved>=g.target).length}/${goals.length}`, ok:true, hint:"Keep going!" },
                { label:"Recurring / Month", value:fmt(recurring.reduce((s,r)=>s+r.amount,0),C), ok:true, hint:`${Math.round(recurring.reduce((s,r)=>s+r.amount,0)/(profile.income||1)*100)}% of income` },
              ].map(r => (
                <div key={r.label} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 14px",background:"#f8fafc",borderRadius:12 }}>
                  <div><div style={{ fontSize:13,fontWeight:600 }}>{r.label}</div><div style={{ fontSize:11,color:"#94a3b8" }}>{r.hint}</div></div>
                  <span style={{ fontWeight:700,fontSize:15,color:r.ok?"#10b981":"#ef4444",fontFamily:"'Playfair Display',serif" }}>{r.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={S.card}>
          <div style={S.sectionTitle}>Top 5 Expenses</div>
          {top5.length === 0 ? <div style={{ color:"#94a3b8",fontSize:13,textAlign:"center",padding:"20px 0" }}>No expenses yet</div> : (
            <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
              {top5.map((exp,i) => {
                const cat = CATS.find(c=>c.name===exp.category)||CATS[8];
                return (
                  <div key={exp.id} style={{ display:"flex",alignItems:"center",gap:14,padding:"10px 14px",background:"#f8fafc",borderRadius:12 }}>
                    <div style={{ width:28,height:28,borderRadius:8,background:"#e2e8f0",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,color:"#64748b" }}>#{i+1}</div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:14,fontWeight:500 }}>{exp.note||exp.category}</div>
                      <div style={{ fontSize:11,color:"#94a3b8" }}>{exp.date} · {cat.icon} {exp.category}</div>
                    </div>
                    <span style={{ fontWeight:700,color:"#ef4444" }}>{fmt(exp.amount,C)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={S.app}>
      <div style={S.sidebar}>
        <div style={S.logo}>
          <div style={{ fontFamily:"'Playfair Display',serif",fontSize:22,color:"#4ecdc4" }}>Finlo</div>
          <div style={{ fontSize:11,color:"#475569",marginTop:1 }}>Hi, {profile.name} 👋</div>
        </div>
        {NAV.map(n => <div key={n.id} style={S.nav(tab===n.id)} onClick={()=>setTab(n.id)}><span style={{ fontSize:15 }}>{n.icon}</span>{n.label}</div>)}
        <div style={{ flex:1 }} />
        <div style={{ padding:"0 18px" }}>
          <div style={{ background:"rgba(78,205,196,.08)",border:"1px solid rgba(78,205,196,.2)",borderRadius:14,padding:"12px 14px",marginBottom:10 }}>
            <div style={{ fontSize:11,color:"#4ecdc4",fontWeight:600,letterSpacing:.4,marginBottom:4 }}>SAVINGS RATE</div>
            <div style={{ fontFamily:"'Playfair Display',serif",fontSize:22,color:"#fff",marginBottom:6 }}>{savRate}%</div>
            <Bar2 value={Math.max(savRate,0)} max={100} color="#4ecdc4" h={5} />
            <div style={{ fontSize:10,color:"#475569",marginTop:4 }}>Target: 20%</div>
          </div>
          <button onClick={()=>{ setSettingsForm({name:profile.name,income:profile.income,currency:profile.currency}); setShowSettings(true); }}
            style={{ width:"100%",background:"transparent",border:"1px solid #1e293b",color:"#64748b",borderRadius:10,padding:8,fontSize:12,cursor:"pointer" }}>
            ⚙ Settings
          </button>
        </div>
      </div>

      <div style={S.main}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:26 }}>
          <div>
            <div style={{ fontFamily:"'Playfair Display',serif",fontSize:22,color:"#0f172a" }}>{NAV.find(n=>n.id===tab)?.label}</div>
            <div style={{ fontSize:13,color:"#94a3b8",marginTop:2 }}>{monthLabel()}</div>
          </div>
        </div>
        {tab==="overview"  && <Overview />}
        {tab==="expenses"  && <Expenses />}
        {tab==="savings"   && <Goals />}
        {tab==="budget"    && <Budget />}
        {tab==="recurring" && <Recurring />}
        {tab==="reports"   && <Reports />}
      </div>

      {showAddExp && (
        <Modal onClose={()=>setShowAddExp(false)} title="Add Expense">
          <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
            <div><label style={S.label}>AMOUNT</label><input style={S.input} type="number" placeholder="0" value={newExp.amount} onChange={e=>setNewExp(p=>({...p,amount:e.target.value}))} autoFocus /></div>
            <div><label style={S.label}>CATEGORY</label><select style={S.select} value={newExp.category} onChange={e=>setNewExp(p=>({...p,category:e.target.value}))}>{CATS.map(c=><option key={c.name}>{c.name}</option>)}</select></div>
            <div><label style={S.label}>NOTE</label><input style={S.input} placeholder="e.g. Dinner with friends" value={newExp.note} onChange={e=>setNewExp(p=>({...p,note:e.target.value}))} /></div>
            <div><label style={S.label}>DATE</label><input style={S.input} type="date" value={newExp.date} onChange={e=>setNewExp(p=>({...p,date:e.target.value}))} /></div>
            <div style={{ display:"flex",gap:10,marginTop:4 }}>
              <button style={{ ...S.btn,flex:1 }} onClick={addExpense}>Add Expense</button>
              <button style={{ ...S.btnOut,flex:1 }} onClick={()=>setShowAddExp(false)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}

      {showAddGoal && (
        <Modal onClose={()=>setShowAddGoal(false)} title="New Savings Goal">
          <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
            <div><label style={S.label}>GOAL NAME</label><input style={S.input} placeholder="e.g. Emergency Fund" value={newGoal.name} onChange={e=>setNewGoal(p=>({...p,name:e.target.value}))} autoFocus /></div>
            <div><label style={S.label}>TARGET AMOUNT</label><input style={S.input} type="number" placeholder="0" value={newGoal.target} onChange={e=>setNewGoal(p=>({...p,target:e.target.value}))} /></div>
            <div><label style={S.label}>ALREADY SAVED</label><input style={S.input} type="number" placeholder="0" value={newGoal.saved} onChange={e=>setNewGoal(p=>({...p,saved:e.target.value}))} /></div>
            <div><label style={S.label}>DEADLINE (optional)</label><input style={S.input} type="date" value={newGoal.deadline} onChange={e=>setNewGoal(p=>({...p,deadline:e.target.value}))} /></div>
            <div><label style={S.label}>ICON</label><input style={S.input} placeholder="🎯" value={newGoal.icon} onChange={e=>setNewGoal(p=>({...p,icon:e.target.value}))} /></div>
            <div style={{ display:"flex",gap:10 }}>
              <button style={{ ...S.btn,flex:1 }} onClick={addGoal}>Create Goal</button>
              <button style={{ ...S.btnOut,flex:1 }} onClick={()=>setShowAddGoal(false)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}

      {showAddRec && (
        <Modal onClose={()=>setShowAddRec(false)} title="Add Recurring Expense">
          <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
            <div><label style={S.label}>AMOUNT</label><input style={S.input} type="number" placeholder="0" value={newRec.amount} onChange={e=>setNewRec(p=>({...p,amount:e.target.value}))} autoFocus /></div>
            <div><label style={S.label}>CATEGORY</label><select style={S.select} value={newRec.category} onChange={e=>setNewRec(p=>({...p,category:e.target.value}))}>{CATS.map(c=><option key={c.name}>{c.name}</option>)}</select></div>
            <div><label style={S.label}>LABEL</label><input style={S.input} placeholder="e.g. Rent, Netflix" value={newRec.note} onChange={e=>setNewRec(p=>({...p,note:e.target.value}))} /></div>
            <div><label style={S.label}>DAY OF MONTH</label><input style={S.input} type="number" min="1" max="28" value={newRec.day} onChange={e=>setNewRec(p=>({...p,day:Number(e.target.value)}))} /></div>
            <div style={{ display:"flex",gap:10 }}>
              <button style={{ ...S.btn,flex:1 }} onClick={addRecurring}>Add</button>
              <button style={{ ...S.btnOut,flex:1 }} onClick={()=>setShowAddRec(false)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}

      {showSettings && (
        <Modal onClose={()=>setShowSettings(false)} title="⚙ Settings">
          <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
            <div><label style={S.label}>YOUR NAME</label><input style={S.input} value={settingsForm.name||""} onChange={e=>setSettingsForm(p=>({...p,name:e.target.value}))} /></div>
            <div><label style={S.label}>MONTHLY INCOME</label><input style={S.input} type="number" value={settingsForm.income||""} onChange={e=>setSettingsForm(p=>({...p,income:e.target.value}))} /></div>
            <div><label style={S.label}>CURRENCY</label>
              <select style={S.select} value={settingsForm.currency||"INR"} onChange={e=>setSettingsForm(p=>({...p,currency:e.target.value}))}>
                <option value="INR">₹ Indian Rupee</option>
                <option value="USD">$ US Dollar</option>
                <option value="EUR">€ Euro</option>
                <option value="GBP">£ British Pound</option>
              </select>
            </div>
            <button style={S.btn} onClick={saveSettings}>Save Changes</button>
            <button onClick={resetAll} style={{ ...S.btnOut,color:"#ef4444",borderColor:"#ef4444",marginTop:4 }}>🗑 Reset All Data</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
