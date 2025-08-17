import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

// =====================================================
// Newborn Baby Tracker — Cloud Sync (v6, compact)
// Features: Feed log • Diaper log • Checklist • Shopping
//           Appointments • Guides (incl. Feeding Cues)
// Auth/Storage: Optional Supabase OAuth + per-user tables
// Fallback: Works fully offline via localStorage
// =====================================================

// ---------- Local constants ----------
const LS_KEY = "nbb_v6_data";
const LS_SB_URL = "nbb_v6_supabase_url";
const LS_SB_ANON = "nbb_v6_supabase_anon";

// ---------- Utils ----------
const nid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const clone = (x) => JSON.parse(JSON.stringify(x));
const sumMl = (list) => list.reduce((a, e) => a + (Number(e.amountMl) || 0), 0);
const groupByDate = (entries) => {
  const map = new Map();
  entries.forEach((e) => {
    const k = new Date(e.tsISO).toLocaleDateString();
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(e);
  });
  return Array.from(map.entries()).sort((a, b) => new Date(b[0]) - new Date(a[0]));
};

// ---------- Guides ----------
const buildGuides = () => ({
  feedingCues: {
    title: "Feeding cues (early → late) & fullness",
    bullets: [
      "Feed responsively; crying is a late hunger sign.",
      "Early: stirring, mouthing, rooting, hands‑to‑mouth, alert.",
      "Active: hand‑sucking, persistent rooting, fussing → start feed.",
      "Late: crying; calm first (skin‑to‑skin), then feed.",
      "Full: slowed/paused sucks, open/relaxed hands, turning away, dozing.",
      "Typical: ~8–12 feeds/24h initially; clinician may advise waking ~q2–3h until weight gain stable.",
    ],
    links: [
      { label: "AAP: Hungry or Full?", href: "https://www.healthychildren.org/English/ages-stages/baby/feeding-nutrition/Pages/Is-Your-Baby-Hungry-or-Full-Responsive-Feeding-Explained.aspx" },
      { label: "AAP: How often & how much", href: "https://www.healthychildren.org/English/ages-stages/baby/feeding-nutrition/Pages/how-often-and-how-much-should-your-baby-eat.aspx" },
      { label: "CDC: Hunger/fullness signs", href: "https://www.cdc.gov/infant-toddler-nutrition/mealtime/signs-your-child-is-hungry-or-full.html" },
      { label: "HealthLink BC: Feeding your baby", href: "https://www.healthlinkbc.ca/living-well/parenting/parenting-babies-0-12-months/feeding-your-baby" },
    ],
  },
  week0: { title: "Week 0 (days 1–7)", bullets: ["8–12 feeds/24h; track diapers","Safe sleep (back, own surface)","Newborn check 24–72h","Cord care: keep dry"], links: [
    { label: "AAP: Bringing Baby Home", href: "https://www.healthychildren.org/English/ages-stages/prenatal/delivery-beyond/Pages/Bringing-Baby-Home.aspx" },
    { label: "CPS: Safe sleep", href: "https://caringforkids.cps.ca/handouts/pregnancy-and-babies/safe_sleep_for_babies" },
  ]},
  week1to2: { title: "Week 1–2", bullets: ["More wet diapers by day 4–5","Adjust nipple flow; burp breaks","Short supervised tummy time"], links: [
    { label: "AAP: Feeding frequency", href: "https://www.healthychildren.org/English/ages-stages/baby/feeding-nutrition/Pages/how-often-and-how-much-should-your-baby-eat.aspx" },
    { label: "CPS: Healthy sleep", href: "https://caringforkids.cps.ca/handouts/healthy-living/healthy_sleep_for_your_baby_and_child" },
  ]},
  month1: { title: "Month 1", bullets: ["Set rhythm; monitor growth","Soothing & bath as needed","Plan well‑child visit + vaccines"], links: [
    { label: "CDC: Immunization schedule", href: "https://www.cdc.gov/vaccines/hcp/imz-schedules/child-adolescent-age.html" },
    { label: "Baby’s Best Chance (BC)", href: "https://www.healthlinkbc.ca/living-well/parenting/parenting-babies-0-12-months/babys-best-chance-parents-handbook-pregnancy-and" },
  ]},
  months2to6: { title: "Months 2–6", bullets: ["Well‑baby visits & shots","Talk/sing/read","Solids ~6mo when ready"], links: [
    { label: "Canada: Healthy Term Infants", href: "https://www.canada.ca/en/health-canada/services/canada-food-guide/resources/nutrition-healthy-term-infants/nutrition-healthy-term-infants-recommendations-birth-six-months/6-24-months.html" },
    { label: "CPS: Feeding first year", href: "https://caringforkids.cps.ca/handouts/healthy-living/feeding_your_baby_in_the_first_year" },
  ]},
  months6to12: { title: "Months 6–12", bullets: ["Iron‑rich foods first","Small sips water in open cup","Keep routines & safe sleep"], links: [
    { label: "Canada: Infant care", href: "https://www.canada.ca/en/health-canada/services/infant-care.html" },
    { label: "NHS: Newborn care", href: "https://www.nhs.uk/baby/caring-for-a-newborn/" },
  ]},
  year1: { title: "Around 12 months", bullets: ["Toward family foods; continue breastmilk as desired","First dental visit; fluoride paste (rice‑size)","Next‑year vaccines & childproofing"], links: [
    { label: "CDC: Schedules (downloads)", href: "https://www.cdc.gov/vaccines/hcp/imz-schedules/index.html" },
    { label: "CPS: Resources", href: "https://caringforkids.cps.ca/resources/resources_and_links" },
  ]},
  popular: [
    { label: "AAP – HealthyChildren", href: "https://www.healthychildren.org/" },
    { label: "Canadian Paediatric Society", href: "https://caringforkids.cps.ca/" },
    { label: "Government of Canada – Infant care", href: "https://www.canada.ca/en/health-canada/services/infant-care.html" },
    { label: "CDC – Immunization schedules", href: "https://www.cdc.gov/vaccines/hcp/imz-schedules/child-adolescent-age.html" },
    { label: "HealthLink BC – Baby’s Best Chance", href: "https://www.healthlinkbc.ca/living-well/parenting/parenting-babies-0-12-months/babys-best-chance-parents-handbook-pregnancy-and" },
    { label: "NHS – Caring for a newborn", href: "https://www.nhs.uk/baby/caring-for-a-newborn/" },
  ],
});

// ---------- Default data ----------
const defaultData = {
  feedingEntries: [],
  diaperEntries: [],
  checklist: [
    { id: nid(), text: "Hand expression", daily: true, done: false },
    { id: nid(), text: "Sterilize bottles", daily: true, done: false },
    { id: nid(), text: "Vitamin D (if advised)", daily: true, done: false },
    { id: nid(), text: "Tummy time", daily: true, done: false },
  ],
  shopping: [
    { id: nid(), name: "Newborn diapers", qty: 1, est: 0, store: "", purchased: false, category: "Diapering" },
    { id: nid(), name: "Water‑based wipes", qty: 1, est: 0, store: "", purchased: false, category: "Diapering" },
  ],
  guides: buildGuides(),
  appointments: [],
};

// ---------- Local storage helpers ----------
const loadLocal = () => { try { const raw = localStorage.getItem(LS_KEY); return raw ? { ...clone(defaultData), ...JSON.parse(raw) } : clone(defaultData); } catch { return clone(defaultData); } };
const saveLocal = (data) => localStorage.setItem(LS_KEY, JSON.stringify(data));

// ---------- Supabase config/auth ----------
function useSupabaseConfig() {
  const [url, setUrl] = useState(localStorage.getItem(LS_SB_URL) || "");
  const [anon, setAnon] = useState(localStorage.getItem(LS_SB_ANON) || "");
  const isConfigured = !!url && !!anon;
  const save = (u, k) => { localStorage.setItem(LS_SB_URL, u); localStorage.setItem(LS_SB_ANON, k); setUrl(u); setAnon(k); };
  return { url, anon, isConfigured, save, setUrl, setAnon };
}

function useSupabaseAuth(cfg) {
  const [supabase, setSupabase] = useState(null);
  const [session, setSession] = useState(null);
  useEffect(() => {
    if (!cfg.isConfigured) { setSupabase(null); setSession(null); return; }
    const client = createClient(cfg.url, cfg.anon, { auth: { persistSession: true, autoRefreshToken: true } });
    setSupabase(client);
    (async () => { const { data } = await client.auth.getSession(); setSession(data?.session || null); })();
    const { data: sub } = client.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub?.subscription?.unsubscribe?.();
  }, [cfg.url, cfg.anon, cfg.isConfigured]);
  return { supabase, session };
}

// ---------- DB helpers ----------
const T = { feeds: "feeds", diapers: "diapers", checklist: "checklist_items", shopping: "shopping_items", appts: "appointments" };
const toDb = {
  feed: (u, e) => ({ id: e.id, user_id: u, ts: e.tsISO, amount_ml: e.amountMl, feed_type: e.feedType, method: e.method, hand_expression: !!e.handExpression, notes: e.notes || null }),
  diaper: (u, e) => ({ id: e.id, user_id: u, ts: e.tsISO, type: e.type, poop_color: e.poopColor || null, consistency: e.consistency || null, amount: e.amount || null, urine_color: e.urineColor || null, rash: !!e.rash, mucus_blood: !!e.mucusBlood, notes: e.notes || null }),
  checklist: (u, e) => ({ id: e.id, user_id: u, text: e.text, daily: !!e.daily, done: !!e.done }),
  shopping: (u, e) => ({ id: e.id, user_id: u, name: e.name, qty: Number(e.qty || 0), est: Number(e.est || 0), store: e.store || null, purchased: !!e.purchased, category: e.category || null }),
  appt: (u, e) => ({ id: e.id, user_id: u, dt: e.dtISO, title: e.title, type: e.type, provider: e.provider || null, location: e.location || null, notes_before: e.notesBefore || null, notes_after: e.notesAfter || null, status: e.status || "Upcoming" }),
};
const fromDb = {
  feed: (r) => ({ id: r.id, tsISO: r.ts, amountMl: r.amount_ml, feedType: r.feed_type, method: r.method, handExpression: !!r.hand_expression, notes: r.notes || "" }),
  diaper: (r) => ({ id: r.id, tsISO: r.ts, type: r.type, poopColor: r.poop_color || "", consistency: r.consistency || "", amount: r.amount || "", urineColor: r.urine_color || "", rash: !!r.rash, mucusBlood: !!r.mucus_blood, notes: r.notes || "" }),
  checklist: (r) => ({ id: r.id, text: r.text, daily: !!r.daily, done: !!r.done }),
  shopping: (r) => ({ id: r.id, name: r.name, qty: r.qty ?? 1, est: r.est ?? 0, store: r.store || "", purchased: !!r.purchased, category: r.category || "General" }),
  appt: (r) => ({ id: r.id, dtISO: r.dt, title: r.title, type: r.type, provider: r.provider || "", location: r.location || "", notesBefore: r.notes_before || "", notesAfter: r.notes_after || "", status: r.status || "Upcoming" }),
};
const dbAll = async (sb, table, userId, order) => { const { data, error } = await sb.from(table).select("*").eq("user_id", userId).order(order, { ascending: table === T.appts }); if (error) throw error; return data; };
const dbUpsert = async (sb, table, rows) => { const { error } = await sb.from(table).upsert(rows, { onConflict: "id" }); if (error) throw error; };
const dbDelete = async (sb, table, id) => { const { error } = await sb.from(table).delete().eq("id", id); if (error) throw error; };

// ---------- Small UI primitives ----------
const Section = ({ title, right, children }) => (
  <section className="bg-white rounded-2xl shadow p-5 mb-5 border border-gray-100">
    <div className="flex items-center justify-between mb-3"><h2 className="text-xl font-semibold">{title}</h2>{right}</div>
    {children}
  </section>
);
const Tab = ({ active, onClick, children }) => (
  <button onClick={onClick} className={`px-3 py-2 rounded-full text-sm border ${active?"bg-black text-white border-black":"bg-white text-gray-800 border-gray-200 hover:bg-gray-50"}`}>{children}</button>
);

// ---------- Feature: Feed ----------
const FeedForm = ({ onAdd }) => {
  const [f, setF] = useState({ tsISO: new Date().toISOString().slice(0,16), amountMl: "", feedType: "Breastmilk", method: "Bottle", handExpression:false, notes:"" });
  const set = (k,v)=>setF((x)=>({...x,[k]:v}));
  return (
    <div className="grid md:grid-cols-5 gap-3">
      <div className="md:col-span-2"><label className="block text-sm mb-1">Date & time</label><input type="datetime-local" className="w-full border rounded px-3 py-2" value={f.tsISO} onChange={(e)=>set("tsISO",e.target.value)} /></div>
      <div><label className="block text-sm mb-1">Amount (mL)</label><input type="number" min={0} className="w-full border rounded px-3 py-2" value={f.amountMl} onChange={(e)=>set("amountMl",e.target.value)} /></div>
      <div><label className="block text-sm mb-1">Feed type</label><select className="w-full border rounded px-3 py-2" value={f.feedType} onChange={(e)=>set("feedType",e.target.value)}><option>Breastmilk</option><option>Formula</option><option>Mixed</option></select></div>
      <div><label className="block text-sm mb-1">Method</label><select className="w-full border rounded px-3 py-2" value={f.method} onChange={(e)=>set("method",e.target.value)}><option>Bottle</option><option>Direct breast</option><option>Syringe</option><option>Other</option></select></div>
      <div className="md:col-span-5 grid md:grid-cols-5 gap-3 items-center">
        <label className="inline-flex items-center gap-2 md:col-span-2"><input type="checkbox" checked={f.handExpression} onChange={(e)=>set("handExpression",e.target.checked)} /><span>Hand expression done</span></label>
        <input className="md:col-span-3 border rounded px-3 py-2" placeholder="Notes (optional)" value={f.notes} onChange={(e)=>set("notes",e.target.value)} />
      </div>
      <div className="md:col-span-5 flex gap-3">
        <button className="px-4 py-2 rounded bg-black text-white" onClick={()=>{ if(!f.tsISO||!f.amountMl) return alert("Add date/time & amount"); onAdd({id:nid(),...f}); setF((x)=>({...x,amountMl:"",notes:""})); }}>Add entry</button>
        <button className="px-4 py-2 rounded bg-gray-200" onClick={()=>setF((x)=>({...x,amountMl:"30"}))}>+30 mL</button>
        <button className="px-4 py-2 rounded bg-gray-200" onClick={()=>setF((x)=>({...x,amountMl:"60"}))}>+60 mL</button>
      </div>
    </div>
  );
};
const FeedList = ({ entries, onDelete }) => {
  const grouped = useMemo(()=>groupByDate(entries),[entries]);
  if(!entries.length) return <p className="text-gray-500">No entries yet.</p>;
  return (<div className="space-y-5">{grouped.map(([d,list])=> (
    <div key={d} className="border rounded-xl">
      <div className="flex justify-between px-4 py-2 bg-gray-50 rounded-t-xl"><div className="font-medium">{d}</div><div className="text-sm text-gray-600">Total: {sumMl(list)} mL • {list.length} feeds</div></div>
      <ul className="divide-y">{list.sort((a,b)=>new Date(b.tsISO)-new Date(a.tsISO)).map(e=> (
        <li key={e.id} className="px-4 py-3 flex items-start justify-between gap-3"><div>
          <div className="font-medium">{new Date(e.tsISO).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})} · {e.amountMl} mL · {e.feedType} ({e.method})</div>
          <div className="text-sm text-gray-600">Hand expression: {e.handExpression?"Yes":"No"}</div>
          {e.notes && <div className="text-sm mt-1">{e.notes}</div>}
        </div>
        <button className="text-xs px-3 py-1 rounded bg-red-100 text-red-700" onClick={()=>onDelete(e.id)}>Delete</button>
      </li>))}</ul>
    </div>))}</div>);
};

// ---------- Feature: Diapers ----------
const DiaperForm = ({ onAdd }) => {
  const [f,setF]=useState({ tsISO:new Date().toISOString().slice(0,16), type:"pee", poopColor:"Mustard/Yellow (seedy)", consistency:"Seedy/loose", amount:"Medium", urineColor:"Pale yellow", rash:false, mucusBlood:false, notes:"" });
  const set=(k,v)=>setF((x)=>({...x,[k]:v}));
  return (
    <div className="grid md:grid-cols-6 gap-3">
      <div className="md:col-span-2"><label className="block text-sm mb-1">Date & time</label><input type="datetime-local" className="w-full border rounded px-3 py-2" value={f.tsISO} onChange={(e)=>set("tsISO",e.target.value)} /></div>
      <div><label className="block text-sm mb-1">Type</label><select className="w-full border rounded px-3 py-2" value={f.type} onChange={(e)=>set("type",e.target.value)}><option value="pee">Pee</option><option value="poop">Poop</option><option value="both">Both</option></select></div>
      {(f.type==="poop"||f.type==="both") && (<>
        <div><label className="block text-sm mb-1">Poop color</label><select className="w-full border rounded px-3 py-2" value={f.poopColor} onChange={(e)=>set("poopColor",e.target.value)}><option>Meconium (black/green)</option><option>Mustard/Yellow (seedy)</option><option>Brown</option><option>Green</option><option>Tan</option><option>Other</option></select></div>
        <div><label className="block text-sm mb-1">Consistency</label><select className="w-full border rounded px-3 py-2" value={f.consistency} onChange={(e)=>set("consistency",e.target.value)}><option>Seedy/loose</option><option>Soft/pasty</option><option>Watery</option><option>Firm</option><option>Mucus present</option></select></div>
        <div><label className="block text-sm mb-1">Amount</label><select className="w-full border rounded px-3 py-2" value={f.amount} onChange={(e)=>set("amount",e.target.value)}><option>Small</option><option>Medium</option><option>Large</option></select></div>
      </>)}
      {f.type!=="poop" && (<div><label className="block text-sm mb-1">Urine color</label><select className="w-full border rounded px-3 py-2" value={f.urineColor} onChange={(e)=>set("urineColor",e.target.value)}><option>Pale yellow</option><option>Clear</option><option>Dark yellow</option><option>Pink/orange crystals</option></select></div>)}
      <div className="md:col-span-6 grid md:grid-cols-3 gap-3 items-center">
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={f.rash} onChange={(e)=>set("rash",e.target.checked)} /><span className="text-sm">Rash noted</span></label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={f.mucusBlood} onChange={(e)=>set("mucusBlood",e.target.checked)} /><span className="text-sm">Mucus/blood seen</span></label>
        <input className="md:col-span-3 border rounded px-3 py-2" placeholder="Notes (odor, blowout, fed just before)" value={f.notes} onChange={(e)=>set("notes",e.target.value)} />
      </div>
      <div className="md:col-span-6 flex gap-3">
        <button className="px-4 py-2 rounded bg-black text-white" onClick={()=>{ if(!f.tsISO) return alert("Add date/time"); onAdd({id:nid(),...f}); }}>Add diaper</button>
        <button className="px-4 py-2 rounded bg-gray-200" onClick={()=>onAdd({id:nid(),tsISO:new Date().toISOString().slice(0,16),type:"pee",urineColor:"Pale yellow",poopColor:"",consistency:"",amount:"",rash:false,mucusBlood:false,notes:"Quick add"})}>+ Pee now</button>
        <button className="px-4 py-2 rounded bg-gray-200" onClick={()=>onAdd({id:nid(),tsISO:new Date().toISOString().slice(0,16),type:"poop",poopColor:"Mustard/Yellow (seedy)",consistency:"Seedy/loose",amount:"Medium",urineColor:"",rash:false,mucusBlood:false,notes:"Quick add"})}>+ Poop now</button>
      </div>
    </div>
  );
};
const DiaperList = ({ entries, onDelete }) => {
  const grouped = useMemo(()=>groupByDate(entries),[entries]);
  if(!entries.length) return <p className="text-gray-500">No diaper entries yet.</p>;
  return (<div className="space-y-5">{grouped.map(([d,list])=> (
    <div key={d} className="border rounded-xl">
      <div className="flex justify-between px-4 py-2 bg-gray-50 rounded-t-xl"><div className="font-medium">{d}</div>
        <div className="text-sm text-gray-600">{(()=>{const wet=list.filter(e=>e.type==="pee"||e.type==="both").length; const dirty=list.filter(e=>e.type==="poop"||e.type==="both").length; return `Wet: ${wet} • Dirty: ${dirty} • Total: ${list.length}`;})()}</div>
      </div>
      <ul className="divide-y">{list.sort((a,b)=>new Date(b.tsISO)-new Date(a.tsISO)).map(e=> (
        <li key={e.id} className="px-4 py-3 flex items-start justify-between gap-3"><div>
          <div className="font-medium">{new Date(e.tsISO).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})} · {e.type.toUpperCase()}{e.type==="both"?" (pee+poop)":""}</div>
          <div className="text-sm text-gray-700">{(e.type==="poop"||e.type==="both")? (<span>Color: {e.poopColor||"—"} • Consistency: {e.consistency||"—"} • Amount: {e.amount||"—"}</span>) : (<span>Urine: {e.urineColor||"—"}</span>)}</div>
          <div className="text-xs text-gray-600 mt-1">{e.rash && <span className="mr-2">Rash noted</span>}{e.mucusBlood && <span>Mucus/blood observed</span>}</div>
          {e.notes && <div className="text-sm mt-1">{e.notes}</div>}
        </div>
        <button className="text-xs px-3 py-1 rounded bg-red-100 text-red-700" onClick={()=>onDelete(e.id)}>Delete</button>
      </li>))}</ul>
    </div>))}</div>);
};

// ---------- Feature: Checklist ----------
const Checklist = ({ items, onToggle, onAdd, onResetDaily, onDelete }) => {
  const [text,setText]=useState(""); const [daily,setDaily]=useState(true);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center">
        <input className="border rounded px-3 py-2 flex-1 min-w-[220px]" placeholder="Add a task" value={text} onChange={(e)=>setText(e.target.value)} />
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={daily} onChange={(e)=>setDaily(e.target.checked)} /><span className="text-sm">Daily</span></label>
        <button className="px-4 py-2 rounded bg-black text-white" onClick={()=>{ if(!text.trim())return; onAdd({id:nid(),text:text.trim(),daily,done:false}); setText(""); }}>Add</button>
        <button className="px-3 py-2 rounded bg-gray-200" onClick={onResetDaily}>Reset daily</button>
      </div>
      <ul className="space-y-2">{items.map(it=> (
        <li key={it.id} className="flex items-center justify-between bg-gray-50 rounded px-3 py-2">
          <label className="flex items-center gap-3"><input type="checkbox" checked={!!it.done} onChange={()=>onToggle(it.id)} /><span className={it.done?"line-through text-gray-500":""}>{it.text}</span>{it.daily && <span className="text-xs ml-2 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">Daily</span>}</label>
          <button className="text-xs px-2 py-1 rounded bg-red-100 text-red-700" onClick={()=>onDelete(it.id)}>Delete</button>
        </li>))}</ul>
    </div>
  );
};

// ---------- Feature: Shopping ----------
const Shopping = ({ items, onAdd, onToggle, onDelete, onUpdate }) => {
  const [name,setName]=useState(""); const [qty,setQty]=useState(1); const [est,setEst]=useState(0); const [store,setStore]=useState(""); const [category,setCategory]=useState("General");
  const totals = useMemo(()=>({ estTotal: items.reduce((a,i)=>a+Number(i.est||0),0), estPurchased: items.filter(i=>i.purchased).reduce((a,i)=>a+Number(i.est||0),0) }),[items]);
  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-6 gap-3">
        <input className="border rounded px-3 py-2" placeholder="Item" value={name} onChange={(e)=>setName(e.target.value)} />
        <input className="border rounded px-3 py-2" type="number" min={1} value={qty} onChange={(e)=>setQty(Number(e.target.value))} />
        <input className="border rounded px-3 py-2" type="number" min={0} placeholder="Est. $" value={est} onChange={(e)=>setEst(Number(e.target.value))} />
        <input className="border rounded px-3 py-2" placeholder="Store" value={store} onChange={(e)=>setStore(e.target.value)} />
        <input className="border rounded px-3 py-2" placeholder="Category" value={category} onChange={(e)=>setCategory(e.target.value)} />
        <button className="px-4 py-2 rounded bg-black text-white" onClick={()=>{ if(!name.trim())return; onAdd({id:nid(),name:name.trim(),qty,est,store,purchased:false,category}); setName(""); setQty(1); setEst(0); setStore(""); setCategory("General"); }}>Add</button>
      </div>
      <div className="flex gap-4 text-sm text-gray-700"><div className="px-3 py-2 bg-gray-100 rounded">Estimated total: ${totals.estTotal.toFixed(2)}</div><div className="px-3 py-2 bg-gray-100 rounded">Purchased: ${totals.estPurchased.toFixed(2)}</div></div>
      <ul className="space-y-2">{items.map(it=> (
        <li key={it.id} className="grid md:grid-cols-8 gap-2 items-center bg-gray-50 rounded px-3 py-2">
          <label className="flex items-center gap-2 md:col-span-3"><input type="checkbox" checked={it.purchased} onChange={()=>onToggle(it.id)} /><span className={it.purchased?"line-through text-gray-500":"font-medium"}>{it.name}</span></label>
          <input className="border rounded px-2 py-1 w-20" type="number" value={it.qty} onChange={(e)=>onUpdate(it.id,{qty:Number(e.target.value)})} />
          <input className="border rounded px-2 py-1 w-24" type="number" value={it.est} onChange={(e)=>onUpdate(it.id,{est:Number(e.target.value)})} />
          <input className="border rounded px-2 py-1" value={it.store} onChange={(e)=>onUpdate(it.id,{store:e.target.value})} />
          <input className="border rounded px-2 py-1" value={it.category} onChange={(e)=>onUpdate(it.id,{category:e.target.value})} />
          <button className="justify-self-end text-xs px-3 py-1 rounded bg-red-100 text-red-700" onClick={()=>onDelete(it.id)}>Delete</button>
        </li>))}</ul>
    </div>
  );
};

// ---------- Feature: Appointments ----------
const AppointmentForm = ({ onAdd }) => {
  const [f,setF]=useState({ dtISO:new Date().toISOString().slice(0,16), title:"Well-baby visit", type:"Checkup", provider:"", location:"", notesBefore:"Questions: feeds, diapers, sleep" });
  const set=(k,v)=>setF((x)=>({...x,[k]:v}));
  return (
    <div className="grid md:grid-cols-6 gap-3">
      <div className="md:col-span-2"><label className="block text-sm mb-1">Date & time</label><input type="datetime-local" className="w-full border rounded px-3 py-2" value={f.dtISO} onChange={(e)=>set("dtISO",e.target.value)} /></div>
      <div className="md:col-span-2"><label className="block text-sm mb-1">Title</label><input className="w-full border rounded px-3 py-2" value={f.title} onChange={(e)=>set("title",e.target.value)} /></div>
      <div><label className="block text-sm mb-1">Type</label><select className="w-full border rounded px-3 py-2" value={f.type} onChange={(e)=>set("type",e.target.value)}><option>Checkup</option><option>Vaccination</option><option>Lactation</option><option>Specialist</option><option>Other</option></select></div>
      <div><label className="block text-sm mb-1">Provider</label><input className="w-full border rounded px-3 py-2" value={f.provider} onChange={(e)=>set("provider",e.target.value)} /></div>
      <div className="md:col-span-3"><label className="block text-sm mb-1">Location</label><input className="w-full border rounded px-3 py-2" value={f.location} onChange={(e)=>set("location",e.target.value)} /></div>
      <div className="md:col-span-6"><label className="block text-sm mb-1">Notes (before)</label><textarea className="w-full border rounded px-3 py-2 min-h-[80px]" value={f.notesBefore} onChange={(e)=>set("notesBefore",e.target.value)} /></div>
      <div className="md:col-span-6"><button className="px-4 py-2 rounded bg-black text-white" onClick={()=>{ if(!f.dtISO||!f.title.trim()) return alert("Add date/time & title"); onAdd({ id:nid(), status:"Upcoming", notesAfter:"", ...f }); }}>Add appointment</button></div>
    </div>
  );
};
const AppointmentList = ({ items, onUpdate, onDelete }) => {
  const upcoming = items.filter(a=>a.status!=="Done").sort((a,b)=>new Date(a.dtISO)-new Date(b.dtISO));
  const past = items.filter(a=>a.status==="Done").sort((a,b)=>new Date(b.dtISO)-new Date(a.dtISO));
  return (
    <div className="grid md:grid-cols-2 gap-5">
      <div>
        <h4 className="font-semibold mb-2">Upcoming</h4>
        <ul className="space-y-2">{upcoming.length? upcoming.map(a=> (
          <li key={a.id} className="bg-gray-50 rounded p-3 border"><div className="flex items-start justify-between gap-3">
            <div><div className="font-medium">{a.title} • <span className="text-gray-600">{a.type}</span></div><div className="text-sm text-gray-600">{new Date(a.dtISO).toLocaleString()} {a.provider&&`• ${a.provider}`} {a.location&&`• ${a.location}`}</div></div>
            <button className="text-xs px-3 py-1 rounded bg-red-100 text-red-700" onClick={()=>onDelete(a.id)}>Delete</button>
          </div>
          {a.notesBefore && <div className="text-sm mt-2"><span className="font-medium">Before:</span> {a.notesBefore}</div>}
          <div className="flex gap-2 mt-3"><button className="text-xs px-3 py-1 rounded bg-gray-200" onClick={()=>onUpdate(a.id,{status:"Done"})}>Mark done</button><button className="text-xs px-3 py-1 rounded bg-gray-200" onClick={()=>{ const nb=prompt("Edit pre-visit notes",a.notesBefore||""); if(nb!==null) onUpdate(a.id,{notesBefore:nb}); }}>Edit notes</button></div>
        </li>)) : <li className="text-gray-500">No upcoming appointments.</li>}</ul>
      </div>
      <div>
        <h4 className="font-semibold mb-2">Completed</h4>
        <ul className="space-y-2">{past.length? past.map(a=> (
          <li key={a.id} className="bg-white rounded p-3 border"><div className="flex items-start justify-between gap-3">
            <div><div className="font-medium">{a.title} • <span className="text-gray-600">{a.type}</span></div><div className="text-sm text-gray-600">{new Date(a.dtISO).toLocaleString()} {a.provider&&`• ${a.provider}`} {a.location&&`• ${a.location}`}</div></div>
            <button className="text-xs px-3 py-1 rounded bg-red-100 text-red-700" onClick={()=>onDelete(a.id)}>Delete</button>
          </div>
          {a.notesBefore && <div className="text-sm mt-2"><span className="font-medium">Before:</span> {a.notesBefore}</div>}
          <div className="text-sm mt-2"><span className="font-medium">After:</span><div className="mt-1 whitespace-pre-wrap">{a.notesAfter||"(What happened, advice, next steps)"}</div></div>
          <div className="flex gap-2 mt-3"><button className="text-xs px-3 py-1 rounded bg-gray-200" onClick={()=>{ const na=prompt("Edit after-visit notes",a.notesAfter||""); if(na!==null) onUpdate(a.id,{notesAfter:na}); }}>Edit notes (after)</button><button className="text-xs px-3 py-1 rounded bg-gray-200" onClick={()=>onUpdate(a.id,{status:"Upcoming"})}>Move back</button></div>
        </li>)) : <li className="text-gray-500">No completed appointments yet.</li>}</ul>
      </div>
    </div>
  );
};

// ---------- Guides renderer ----------
const Guides = ({ guides }) => {
  const sections = [guides.feedingCues, guides.week0, guides.week1to2, guides.month1, guides.months2to6, guides.months6to12, guides.year1];
  return (
    <div className="space-y-5">
      <div className="grid md:grid-cols-3 gap-4">{sections.map(s=> (
        <div key={s.title} className="bg-gray-50 rounded p-4 border"><h3 className="font-semibold mb-2">{s.title}</h3>
          <ul className="list-disc pl-5 text-sm space-y-1">{s.bullets.map((b,i)=><li key={i}>{b}</li>)}</ul>
          {s.links?.length>0 && (<div className="mt-3 text-sm"><div className="font-medium mb-1">Read more:</div><ul className="list-disc pl-5 space-y-1">{s.links.map(l=> (<li key={l.href}><a className="underline" href={l.href} target="_blank" rel="noreferrer">{l.label}</a></li>))}</ul></div>)}
        </div>))}</div>
      <div className="bg-white rounded p-4 border"><h3 className="font-semibold mb-2">Popular trusted resources</h3>
        <ul className="list-disc pl-5 text-sm space-y-1">{guides.popular.map(l=> (<li key={l.href}><a className="underline" href={l.href} target="_blank" rel="noreferrer">{l.label}</a></li>))}</ul>
      </div>
    </div>
  );
};

// ---------- Import/Export ----------
const ImportExport = ({ data, onImport, onClear }) => {
  const [json,setJson]=useState(""); const [copied,setCopied]=useState(false);
  useEffect(()=>{ if(!copied) return; const t=setTimeout(()=>setCopied(false),1200); return ()=>clearTimeout(t); },[copied]);
  return (
    <div className="space-y-3">
      <div className="flex gap-2 flex-wrap">
        <button className="px-4 py-2 rounded bg-gray-200" onClick={async()=>{ const text=JSON.stringify(data,null,2); try{ await navigator.clipboard.writeText(text); setCopied(true);}catch{ setJson(text); alert("Copy failed; see JSON below."); }}}>{copied?"Copied!":"Copy data"}</button>
        <button className="px-4 py-2 rounded bg-gray-200" onClick={()=>setJson(JSON.stringify(data,null,2))}>Show JSON</button>
        <button className="px-4 py-2 rounded bg-red-100 text-red-700" onClick={onClear}>Clear all</button>
      </div>
      <textarea className="w-full min-h-[140px] border rounded p-3 font-mono text-xs" placeholder="Paste JSON here to import…" value={json} onChange={(e)=>setJson(e.target.value)} />
      <button className="px-4 py-2 rounded bg-black text-white" onClick={()=>{ try{ onImport(JSON.parse(json)); }catch{ alert("Invalid JSON"); }}}>Import</button>
    </div>
  );
};

// ---------- Root ----------
export default function NewbornBabyTracker() {
  // Config + Auth
  const cfg = useSupabaseConfig();
  const { supabase, session } = useSupabaseAuth(cfg);
  const userId = session?.user?.id || null;
  const cloud = !!(supabase && userId);

  // Data
  const [data, setData] = useState(loadLocal());
  const [tab, setTab] = useState("feed");
  const todayKey = new Date().toLocaleDateString();
  const todayMl = useMemo(()=> sumMl(data.feedingEntries.filter(e=>new Date(e.tsISO).toLocaleDateString()===todayKey)), [data.feedingEntries, todayKey]);
  const diaperToday = useMemo(()=>{ const list=data.diaperEntries.filter(e=>new Date(e.tsISO).toLocaleDateString()===todayKey); const wet=list.filter(e=>e.type==="pee"||e.type==="both").length; const dirty=list.filter(e=>e.type==="poop"||e.type==="both").length; const last=list.sort((a,b)=>new Date(b.tsISO)-new Date(a.tsISO))[0]; return {wet,dirty,total:list.length,last: last? new Date(last.tsISO).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) : null}; }, [data.diaperEntries,todayKey]);

  // Persist to local on changes when not in cloud mode
  useEffect(()=>{ if(!cloud) saveLocal(data); }, [data, cloud]);

  // Load from cloud when signed in
  useEffect(()=>{ if(!cloud) return; let cancelled=false; (async()=>{
    try {
      const [feeds, diapers, checklist, shopping, appts] = await Promise.all([
        dbAll(supabase, T.feeds, userId, "ts"),
        dbAll(supabase, T.diapers, userId, "ts"),
        dbAll(supabase, T.checklist, userId, "text"),
        dbAll(supabase, T.shopping, userId, "name"),
        dbAll(supabase, T.appts, userId, "dt"),
      ]);
      if(!cancelled) setData({
        feedingEntries: feeds.map(fromDb.feed).sort((a,b)=>new Date(b.tsISO)-new Date(a.tsISO)),
        diaperEntries: diapers.map(fromDb.diaper).sort((a,b)=>new Date(b.tsISO)-new Date(a.tsISO)),
        checklist: checklist.map(fromDb.checklist),
        shopping: shopping.map(fromDb.shopping),
        guides: buildGuides(),
        appointments: appts.map(fromDb.appt),
      });
    } catch (e) { console.error(e); alert("Cloud load failed; using local data this session."); }
  })(); return ()=>{cancelled=true}; }, [cloud, supabase, userId]);

  // Unified update helper
  const update = (fn) => setData((d)=>{ const next=clone(d); fn(next); return next; });

  // CRUD wrappers that also write to cloud when signed in
  const addFeed = async (e)=>{ update(n=>n.feedingEntries.unshift(e)); if(cloud) await dbUpsert(supabase,T.feeds,[toDb.feed(userId,e)]); };
  const delFeed = async (id)=>{ update(n=>n.feedingEntries=n.feedingEntries.filter(x=>x.id!==id)); if(cloud) await dbDelete(supabase,T.feeds,id); };
  const addDiaper = async (e)=>{ update(n=>n.diaperEntries.unshift(e)); if(cloud) await dbUpsert(supabase,T.diapers,[toDb.diaper(userId,e)]); };
  const delDiaper = async (id)=>{ update(n=>n.diaperEntries=n.diaperEntries.filter(x=>x.id!==id)); if(cloud) await dbDelete(supabase,T.diapers,id); };
  const addChecklist = async (it)=>{ update(n=>n.checklist.push(it)); if(cloud) await dbUpsert(supabase,T.checklist,[toDb.checklist(userId,it)]); };
  const toggleChecklist = async (id)=>{ update(n=>n.checklist=n.checklist.map(it=>it.id===id?{...it,done:!it.done}:it)); if(cloud){ const it=data.checklist.find(i=>i.id===id); if(it) await dbUpsert(supabase,T.checklist,[toDb.checklist(userId,{...it,done:!it.done})]); } };
  const resetDaily = async ()=>{ update(n=>n.checklist=n.checklist.map(it=>it.daily?{...it,done:false}:it)); if(cloud){ const rows=data.checklist.filter(i=>i.daily).map(i=>toDb.checklist(userId,{...i,done:false})); if(rows.length) await dbUpsert(supabase,T.checklist,rows); } };
  const delChecklist = async (id)=>{ update(n=>n.checklist=n.checklist.filter(i=>i.id!==id)); if(cloud) await dbDelete(supabase,T.checklist,id); };
  const addShop = async (it)=>{ update(n=>n.shopping.push(it)); if(cloud) await dbUpsert(supabase,T.shopping,[toDb.shopping(userId,it)]); };
  const toggleShop = async (id)=>{ update(n=>n.shopping=n.shopping.map(it=>it.id===id?{...it,purchased:!it.purchased}:it)); if(cloud){ const it=data.shopping.find(i=>i.id===id); if(it) await dbUpsert(supabase,T.shopping,[toDb.shopping(userId,{...it,purchased:!it.purchased})]); } };
  const updateShop = async (id,patch)=>{ update(n=>n.shopping=n.shopping.map(it=>it.id===id?{...it,...patch}:it)); if(cloud){ const it={...data.shopping.find(i=>i.id===id),...patch}; if(it) await dbUpsert(supabase,T.shopping,[toDb.shopping(userId,it)]); } };
  const delShop = async (id)=>{ update(n=>n.shopping=n.shopping.filter(i=>i.id!==id)); if(cloud) await dbDelete(supabase,T.shopping,id); };
  const addAppt = async (a)=>{ update(n=>n.appointments.push(a)); if(cloud) await dbUpsert(supabase,T.appts,[toDb.appt(userId,a)]); };
  const updAppt = async (id,patch)=>{ update(n=>n.appointments=n.appointments.map(a=>a.id===id?{...a,...patch}:a)); if(cloud){ const a={...data.appointments.find(x=>x.id===id),...patch}; if(a) await dbUpsert(supabase,T.appts,[toDb.appt(userId,a)]); } };
  const delAppt = async (id)=>{ update(n=>n.appointments=n.appointments.filter(a=>a.id!==id)); if(cloud) await dbDelete(supabase,T.appts,id); };

  const clearAll = async ()=>{ if(!confirm("Clear ALL data?")) return; setData(clone(defaultData)); if(!cloud) return; // quick client-side clear only; consider SQL maintenance separately
  };

  // Header auth panel (compact)
  const AuthPanel = () => (
    <div className="flex flex-col md:flex-row gap-2 md:items-center text-xs">
      <div>Mode: {cloud? <span className="font-semibold text-emerald-700">Cloud</span> : cfg.isConfigured? <span className="font-semibold text-amber-700">Configured (sign in)</span> : <span className="font-semibold text-gray-700">Local</span>}</div>
      {!cfg.isConfigured && (
        <div className="flex gap-2 flex-wrap">
          <input className="border rounded px-2 py-1" placeholder="Supabase URL" value={cfg.url} onChange={(e)=>cfg.setUrl(e.target.value)} />
          <input className="border rounded px-2 py-1" placeholder="Supabase Anon Key" value={cfg.anon} onChange={(e)=>cfg.setAnon(e.target.value)} />
          <button className="px-3 py-1 rounded bg-black text-white" onClick={()=>cfg.save(cfg.url,cfg.anon)}>Save</button>
        </div>
      )}
      {cfg.isConfigured && !cloud && (
        <div className="flex gap-2 flex-wrap">
          <button className="px-3 py-1 rounded bg-black text-white" onClick={()=>supabase?.auth.signInWithOAuth({ provider:"google" })}>Sign in with Google</button>
          <button className="px-3 py-1 rounded bg-gray-800 text-white" onClick={()=>supabase?.auth.signInWithOAuth({ provider:"github" })}>GitHub</button>
        </div>
      )}
      {cloud && (
        <div className="flex gap-2 items-center"><span>{session?.user?.email||session?.user?.id}</span><button className="px-3 py-1 rounded bg-gray-200" onClick={()=>supabase.auth.signOut()}>Sign out</button></div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="sticky top-0 z-10 backdrop-blur bg-white/80 border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between"><div><h1 className="text-2xl font-bold">Newborn Baby Tracker</h1><p className="text-sm text-gray-600">Shared organizer for your family</p></div><AuthPanel /></div>
        <div className="max-w-6xl mx-auto px-4 pb-3 flex gap-2 flex-wrap">
          <Tab active={tab==="feed"} onClick={()=>setTab("feed")}>Feed</Tab>
          <Tab active={tab==="diapers"} onClick={()=>setTab("diapers")}>Diapers</Tab>
          <Tab active={tab==="checklist"} onClick={()=>setTab("checklist")}>Checklist</Tab>
          <Tab active={tab==="shopping"} onClick={()=>setTab("shopping")}>Shopping</Tab>
          <Tab active={tab==="appointments"} onClick={()=>setTab("appointments")}>Appointments</Tab>
          <Tab active={tab==="guides"} onClick={()=>setTab("guides")}>Guides</Tab>
          <Tab active={tab==="share"} onClick={()=>setTab("share")}>Export/Import</Tab>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {tab==="feed" && (<>
          <Section title="Add feed" right={<div className="text-sm text-gray-600">Today: {todayMl} mL</div>}><FeedForm onAdd={addFeed} /></Section>
          <Section title="Feed history"><FeedList entries={data.feedingEntries} onDelete={delFeed} /></Section>
        </>)}

        {tab==="diapers" && (<>
          <Section title="Add diaper" right={<div className="text-sm text-gray-600">Wet {diaperToday.wet} • Dirty {diaperToday.dirty} • Total {diaperToday.total}{diaperToday.last?` • Last ${diaperToday.last}`:""}</div>}><DiaperForm onAdd={addDiaper} /></Section>
          <Section title="Diaper history"><DiaperList entries={data.diaperEntries} onDelete={delDiaper} /></Section>
        </>)}

        {tab==="checklist" && (
          <Section title="Daily & one‑off tasks" right={<span className="text-sm text-gray-600">Tap to complete</span>}>
            <Checklist items={data.checklist} onToggle={toggleChecklist} onAdd={addChecklist} onResetDaily={resetDaily} onDelete={delChecklist} />
          </Section>
        )}

        {tab==="shopping" && (
          <Section title="Items & budget">
            <Shopping items={data.shopping} onAdd={addShop} onToggle={toggleShop} onDelete={delShop} onUpdate={updateShop} />
          </Section>
        )}

        {tab==="appointments" && (<>
          <Section title="Add appointment"><AppointmentForm onAdd={addAppt} /></Section>
          <Section title="Appointments"><AppointmentList items={data.appointments} onUpdate={updAppt} onDelete={delAppt} /></Section>
        </>)}

        {tab==="guides" && (
          <Section title="What to expect & where to read more"><Guides guides={data.guides} /></Section>
        )}

        {tab==="share" && (
          <Section title="Share data across devices (manual)">
            <ImportExport data={data} onImport={(obj)=>setData({ ...defaultData, ...obj })} onClear={clearAll} />
            <div className="mt-6 text-sm text-gray-700"><h3 className="font-semibold mb-1">Real‑time sharing?</h3><ol className="list-decimal pl-5 space-y-1"><li>Create a free Supabase project.</li><li>Paste URL + Anon Key above, sign in with Google/GitHub.</li><li>Run the SQL from the README/snippet to create tables + RLS.</li></ol></div>
          </Section>
        )}

        <footer className="text-center text-xs text-gray-500 mt-10">For education only. Always follow your clinician’s advice.</footer>
      </main>
    </div>
  );
}
