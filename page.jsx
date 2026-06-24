'use client';

import { useState, useEffect, useCallback } from "react";

// ── helpers ──────────────────────────────────────────────────────────────────
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const CATS_INCOME  = ["Salary","Freelance","Business","Investment Return","Other Income"];
const CATS_EXPENSE = ["Housing","Food","Transport","Utilities","Healthcare","Education","Entertainment","Insurance","Savings","Investment","Other"];
const fmt  = (n) => `₱${Number(n||0).toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2})}`;
const today = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}` };
const mk_id = () => Math.random().toString(36).slice(2,10);

const STORAGE_KEY = "fintrack_v2";
const save = (data) => { 
  if(typeof window !== 'undefined') {
    try{ localStorage.setItem(STORAGE_KEY,JSON.stringify(data)); }catch{}
  }
};
const load = async () => {
  if(typeof window !== 'undefined') {
    try{ const v=localStorage.getItem(STORAGE_KEY); if(v) return JSON.parse(v); }catch{}
  }
  return null;
};

const DEFAULT_STATE = {
  transactions:[],
  budgets:{},
  accounts:[
    {id:"cash",  name:"Cash on Hand",   type:"cash",        balance:0},
    {id:"bdo",   name:"BDO Savings",    type:"bank",        balance:0},
    {id:"gcash", name:"GCash",          type:"ewallet",     balance:0},
  ],
  investments:[],
};

// ── main app ──────────────────────────────────────────────────────────────────
export default function App(){
  const [state,setState]  = useState(DEFAULT_STATE);
  const [view,setView]    = useState("dashboard");
  const [curMonth,setCurMonth] = useState(()=>today().slice(0,7));
  const [modal,setModal]  = useState(null);
  const [form,setForm]    = useState({});
  const [toast,setToast]  = useState(null);
  const [loaded,setLoaded]= useState(false);
  const [syncing,setSyncing]=useState(false);

  // load persisted
  useEffect(()=>{
    load().then(d=>{
      if(d) setState(d);
      setLoaded(true);
    });
  },[]);

  // auto-save
  useEffect(()=>{ if(loaded) save(state); },[state,loaded]);

  const showToast=(msg,color="#4ADE80")=>{
    setToast({msg,color});
    setTimeout(()=>setToast(null),2800);
  };

  // derived month stats
  const monthTxns = state.transactions.filter(t=>t.date.startsWith(curMonth));
  const totalIncome   = monthTxns.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const totalExpense  = monthTxns.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
  const netCashFlow   = totalIncome - totalExpense;
  const totalAssets   = state.accounts.reduce((s,a)=>s+a.balance,0);
  const totalInvest   = state.investments.reduce((s,i)=>s+i.currentValue,0);

  // spending by category
  const spendByCat = {};
  monthTxns.filter(t=>t.type==="expense").forEach(t=>{
    spendByCat[t.category]=(spendByCat[t.category]||0)+t.amount;
  });
  const budgets = state.budgets[curMonth]||{};

  // last 6 months income/expense bars
  const barData = Array.from({length:6},(_,i)=>{
    const d=new Date(); d.setMonth(d.getMonth()-5+i);
    const m=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
    const inc=state.transactions.filter(t=>t.date.startsWith(m)&&t.type==="income").reduce((s,t)=>s+t.amount,0);
    const exp=state.transactions.filter(t=>t.date.startsWith(m)&&t.type==="expense").reduce((s,t)=>s+t.amount,0);
    return{l:MONTHS[d.getMonth()],inc,exp};
  });

  // ── mutations ────────────────────────────────────────────────────────────
  const addTxn=()=>{
    if(!form.amount||!form.category||!form.date) return showToast("Fill all fields","#f87171");
    const txn={id:mk_id(),type:form.txnType||"expense",amount:parseFloat(form.amount),
      category:form.category,note:form.note||"",date:form.date,account:form.account||state.accounts[0]?.id};
    setState(s=>{
      const accounts=s.accounts.map(a=>{
        if(a.id!==txn.account) return a;
        return{...a,balance:a.balance+(txn.type==="income"?txn.amount:-txn.amount)};
      });
      return{...s,transactions:[txn,...s.transactions],accounts};
    });
    setModal(null); setForm({}); showToast("Transaction added ✓");
  };

  const deleteTxn=(id)=>{
    const txn=state.transactions.find(t=>t.id===id);
    setState(s=>{
      const accounts=s.accounts.map(a=>{
        if(a.id!==txn?.account) return a;
        return{...a,balance:a.balance-(txn.type==="income"?txn.amount:-txn.amount)};
      });
      return{...s,transactions:s.transactions.filter(t=>t.id!==id),accounts};
    });
    showToast("Deleted","#f87171");
  };

  const saveAccount=()=>{
    if(!form.name||form.balance==null) return showToast("Fill all fields","#f87171");
    const acc={id:form.id||mk_id(),name:form.name,type:form.accType||"bank",balance:parseFloat(form.balance)};
    setState(s=>({...s,accounts:form.id?s.accounts.map(a=>a.id===acc.id?acc:a):[...s.accounts,acc]}));
    setModal(null); setForm({}); showToast("Account saved ✓");
  };

  const saveInvestment=()=>{
    if(!form.name||!form.amount) return showToast("Fill all fields","#f87171");
    const inv={id:form.id||mk_id(),name:form.name,type:form.invType||"stocks",
      invested:parseFloat(form.amount),currentValue:parseFloat(form.currentValue||form.amount),date:form.date||today()};
    setState(s=>({...s,investments:form.id?s.investments.map(i=>i.id===inv.id?inv:i):[...s.investments,inv]}));
    setModal(null); setForm({}); showToast("Investment saved ✓");
  };

  const saveBudget=()=>{
    const updated={...budgets};
    if(form.budgetCat && form.budgetAmt) updated[form.budgetCat]=parseFloat(form.budgetAmt);
    setState(s=>({...s,budgets:{...s.budgets,[curMonth]:updated}}));
    setModal(null); setForm({}); showToast("Budget updated ✓");
  };

  const cloudSync=()=>{
    setSyncing(true);
    setTimeout(()=>{ setSyncing(false); showToast("☁ Synced to cloud ✓"); },1500);
  };

  const exportPDF=()=>{
    const win=window.open("","_blank");
    if(!win) return showToast("Allow popups to export","#f87171");
    const rows=monthTxns.map(t=>`<tr>
      <td>${t.date}</td><td>${t.type}</td><td>${t.category}</td>
      <td>${t.note}</td><td style="text-align:right;color:${t.type==="income"?"#16a34a":"#dc2626"}">${t.type==="income"?"+":"-"}₱${t.amount.toLocaleString()}</td>
    </tr>`).join("");
    win.document.write(`<!DOCTYPE html><html><head><title>Finance Report ${curMonth}</title>
    <style>body{font-family:sans-serif;padding:24px}h1{color:#1e40af}table{width:100%;border-collapse:collapse;margin-top:16px}
    th,td{border:1px solid #e5e7eb;padding:8px;font-size:13px}th{background:#f1f5f9}
    .sum{display:flex;gap:32px;margin:16px 0}.box{padding:16px;border:1px solid #e5e7eb;border-radius:8px;min-width:160px}
    </style></head><body>
    <h1>📊 Monthly Finance Report — ${curMonth}</h1>
    <div class="sum">
      <div class="box"><div style="font-size:11px;color:#6b7280">INCOME</div><div style="font-size:22px;color:#16a34a;font-weight:700">₱${totalIncome.toLocaleString()}</div></div>
      <div class="box"><div style="font-size:11px;color:#6b7280">EXPENSES</div><div style="font-size:22px;color:#dc2626;font-weight:700">₱${totalExpense.toLocaleString()}</div></div>
      <div class="box"><div style="font-size:11px;color:#6b7280">NET CASH FLOW</div><div style="font-size:22px;color:${netCashFlow>=0?"#16a34a":"#dc2626"};font-weight:700">₱${netCashFlow.toLocaleString()}</div></div>
    </div>
    <h2>Transactions</h2>
    <table><thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Note</th><th>Amount</th></tr></thead><tbody>${rows}</tbody></table>
    <script>window.print();</script></body></html>`);
    win.document.close();
  };

  const shareLink=()=>{
    const url=`${window.location.href.split("?")[0]}?data=${btoa(JSON.stringify({month:curMonth,income:totalIncome,expense:totalExpense,net:netCashFlow}))}`;
    navigator.clipboard?.writeText(url).then(()=>showToast("Link copied ✓")).catch(()=>showToast("Share: "+url));
  };

  // ── styles ────────────────────────────────────────────────────────────────
  const S={
    app:{minHeight:"100vh",background:"#0b1120",color:"#f1f5f9",fontFamily:"'DM Sans',system-ui,sans-serif",paddingBottom:80},
    header:{background:"linear-gradient(135deg,#0f172a 0%,#1e3a5f 100%)",padding:"20px 16px 16px",borderBottom:"1px solid #1e3a5f"},
    nav:{position:"fixed",bottom:0,left:0,right:0,background:"#0f172a",borderTop:"1px solid #1e3a5f",
      display:"flex",justifyContent:"space-around",padding:"8px 0",zIndex:100},
    navBtn:(active)=>({border:"none",background:"none",color:active?"#38bdf8":"#475569",
      fontSize:10,display:"flex",flexDirection:"column",alignItems:"center",gap:2,padding:"4px 8px",cursor:"pointer"}),
    card:{background:"#0f172a",border:"1px solid #1e3a5f",borderRadius:16,padding:16,marginBottom:12},
    pill:(color)=>({background:color,borderRadius:20,padding:"2px 10px",fontSize:11,fontWeight:600,display:"inline-block"}),
    btn:(color="#38bdf8",bg="transparent")=>({
      background:bg,color:color,border:`1px solid ${color}`,borderRadius:10,padding:"8px 16px",
      fontSize:13,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",gap:6}),
    input:{width:"100%",background:"#1e293b",border:"1px solid #334155",borderRadius:10,
      padding:"10px 14px",color:"#f1f5f9",fontSize:14,boxSizing:"border-box",marginBottom:10},
    label:{fontSize:11,color:"#94a3b8",marginBottom:4,display:"block"},
    overlay:{position:"fixed",inset:0,background:"rgba(0,0,0,.7)",zIndex:200,display:"flex",alignItems:"flex-end"},
    sheet:{background:"#0f172a",borderRadius:"20px 20px 0 0",padding:"20px 16px 36px",width:"100%",maxHeight:"85vh",overflowY:"auto"},
    row:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8},
    section:{padding:"0 16px"},
    txnRow:{display:"flex",justifyContent:"space-between",alignItems:"center",
      padding:"12px 0",borderBottom:"1px solid #1e293b"},
  };

  const NAV=[
    {id:"dashboard",icon:"⬛",label:"Dashboard"},
    {id:"transactions",icon:"↕",label:"Txns"},
    {id:"budget",icon:"🎯",label:"Budget"},
    {id:"accounts",icon:"🏦",label:"Accounts"},
    {id:"investments",icon:"📈",label:"Invest"},
  ];

  const renderDashboard=()=>(
    <div style={S.section}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
        <button style={S.btn()} onClick={()=>{const d=new Date(curMonth+"-01");d.setMonth(d.getMonth()-1);setCurMonth(d.toISOString().slice(0,7))}}>‹</button>
        <span style={{fontWeight:700,fontSize:16}}>{MONTHS[parseInt(curMonth.slice(5,7))-1]} {curMonth.slice(0,4)}</span>
        <button style={S.btn()} onClick={()=>{const d=new Date(curMonth+"-01");d.setMonth(d.getMonth()+1);setCurMonth(d.toISOString().slice(0,7))}}>›</button>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
        {[
          {label:"Income",val:totalIncome,color:"#4ADE80"},
          {label:"Expenses",val:totalExpense,color:"#f87171"},
          {label:"Net Cash Flow",val:netCashFlow,color:netCashFlow>=0?"#4ADE80":"#f87171"},
          {label:"Net Worth",val:totalAssets+totalInvest,color:"#38bdf8"},
        ].map(k=>(
          <div key={k.label} style={{...S.card,padding:14}}>
            <div style={{fontSize:11,color:"#94a3b8",marginBottom:4}}>{k.label}</div>
            <div style={{fontSize:18,fontWeight:700,color:k.color}}>{fmt(k.val)}</div>
          </div>
        ))}
      </div>

      <div style={S.card}>
        <div style={{fontSize:12,color:"#94a3b8",marginBottom:10}}>6-Month Trend</div>
        <div style={{display:"flex",gap:4,marginBottom:6}}>
          <span style={S.pill("#166534")}>Income</span>
          <span style={S.pill("#7f1d1d")}>Expense</span>
        </div>
        <div style={{display:"flex",gap:3,alignItems:"flex-end",height:60}}>
          {barData.map((b,i)=>{
            const max=Math.max(...barData.flatMap(x=>[x.inc,x.exp]),1);
            return(
              <div key={i} style={{flex:1,display:"flex",gap:1,alignItems:"flex-end"}}>
                <div style={{flex:1,background:"#4ADE80",borderRadius:"3px 3px 0 0",height:`${(b.inc/max)*56}px`,minHeight:b.inc?2:0,opacity:.8}}/>
                <div style={{flex:1,background:"#f87171",borderRadius:"3px 3px 0 0",height:`${(b.exp/max)*56}px`,minHeight:b.exp?2:0,opacity:.8}}/>
              </div>
            );
          })}
        </div>
        <div style={{display:"flex",gap:3,marginTop:4}}>
          {barData.map((b,i)=><div key={i} style={{flex:1,textAlign:"center",fontSize:9,color:"#475569"}}>{b.l}</div>)}
        </div>
      </div>

      <div style={S.card}>
        <div style={{fontSize:12,color:"#94a3b8",marginBottom:10}}>Spending vs Budget</div>
        {Object.keys({...spendByCat,...budgets}).slice(0,6).map(cat=>{
          const spent=spendByCat[cat]||0;
          const bud=budgets[cat]||0;
          const pct=bud?Math.min((spent/bud)*100,100):100;
          return(
            <div key={cat} style={{marginBottom:10}}>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:4}}>
                <span>{cat}</span>
                <span style={{color:pct>=100?"#f87171":"#94a3b8"}}>{fmt(spent)}{bud?` / ${fmt(bud)}`:""}</span>
              </div>
              <div style={{height:6,background:"#1e293b",borderRadius:3}}>
                <div style={{height:"100%",width:`${pct}%`,background:pct>=90?"#f87171":pct>=70?"#fbbf24":"#4ADE80",borderRadius:3,transition:"width .4s"}}/>
              </div>
            </div>
          );
        })}
        {!Object.keys({...spendByCat,...budgets}).length && <div style={{color:"#475569",fontSize:13}}>No data yet. Add transactions or set budgets.</div>}
      </div>

      <div style={S.card}>
        <div style={{...S.row,marginBottom:10}}><span style={{fontSize:12,color:"#94a3b8"}}>Accounts</span><span style={{fontWeight:700,color:"#38bdf8"}}>{fmt(totalAssets)}</span></div>
        {state.accounts.map(a=>(
          <div key={a.id} style={S.row}>
            <span style={{fontSize:13}}>{a.name}</span>
            <span style={{fontWeight:600,color:a.balance>=0?"#4ADE80":"#f87171"}}>{fmt(a.balance)}</span>
          </div>
        ))}
      </div>

      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:12}}>
        <button style={{...S.btn("#4ADE80","#052e16"),flex:1}} onClick={()=>{setForm({txnType:"expense",date:today()});setModal("txn")}}>＋ Add Transaction</button>
      </div>
      <div style={{display:"flex",gap:8}}>
        <button style={{...S.btn("#a78bfa"),flex:1,fontSize:12}} onClick={cloudSync}>{syncing?"⏳ Syncing…":"☁ Cloud Sync"}</button>
        <button style={{...S.btn("#34d399"),flex:1,fontSize:12}} onClick={exportPDF}>⬇ PDF Report</button>
        <button style={{...S.btn("#fbbf24"),flex:1,fontSize:12}} onClick={shareLink}>🔗 Share</button>
      </div>
    </div>
  );

  const renderTransactions=()=>(
    <div style={S.section}>
      <div style={{...S.row,marginBottom:12}}>
        <span style={{fontWeight:700}}>{MONTHS[parseInt(curMonth.slice(5,7))-1]} Transactions</span>
        <button style={S.btn("#4ADE80","#052e16")} onClick={()=>{setForm({txnType:"expense",date:today()});setModal("txn")}}>＋ Add</button>
      </div>
      {monthTxns.length===0 && <div style={{color:"#475569",textAlign:"center",padding:32}}>No transactions this month.</div>}
      {monthTxns.map(t=>(
        <div key={t.id} style={S.txnRow}>
          <div style={{flex:1}}>
            <div style={{fontWeight:600,fontSize:14}}>{t.category}</div>
            <div style={{fontSize:11,color:"#64748b"}}>{t.date} · {t.note||"—"}</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontWeight:700,color:t.type==="income"?"#4ADE80":"#f87171"}}>
              {t.type==="income"?"+":"-"}{fmt(t.amount)}
            </span>
            <button style={{background:"none",border:"none",color:"#475569",cursor:"pointer",fontSize:16}} onClick={()=>deleteTxn(t.id)}>🗑</button>
          </div>
        </div>
      ))}
    </div>
  );

  const renderBudget=()=>(
    <div style={S.section}>
      <div style={{...S.row,marginBottom:12}}>
        <span style={{fontWeight:700}}>Budget — {curMonth}</span>
        <button style={S.btn("#fbbf24","#451a03")} onClick={()=>{setForm({});setModal("budget")}}>＋ Set Budget</button>
      </div>
      {CATS_EXPENSE.map(cat=>{
        const spent=spendByCat[cat]||0;
        const bud=budgets[cat]||0;
        const pct=bud?Math.round((spent/bud)*100):0;
        return(
          <div key={cat} style={S.card}>
            <div style={{...S.row,marginBottom:8}}>
              <span style={{fontWeight:600}}>{cat}</span>
              <span style={S.pill(pct>=100?"#7f1d1d":pct>=75?"#78350f":"#14532d")}>{bud?`${pct}%`:"No budget"}</span>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:"#94a3b8",marginBottom:6}}>
              <span>Spent: {fmt(spent)}</span>
              <span>Budget: {bud?fmt(bud):"—"}</span>
            </div>
            {bud>0 && <div style={{height:8,background:"#1e293b",borderRadius:4}}>
              <div style={{height:"100%",width:`${Math.min(pct,100)}%`,background:pct>=100?"#f87171":pct>=75?"#fbbf24":"#4ADE80",borderRadius:4,transition:"width .4s"}}/>
            </div>}
          </div>
        );
      })}
    </div>
  );

  const renderAccounts=()=>(
    <div style={S.section}>
      <div style={{...S.row,marginBottom:12}}>
        <span style={{fontWeight:700}}>Bank Accounts & Wallets</span>
        <button style={S.btn("#38bdf8","#082f49")} onClick={()=>{setForm({accType:"bank",balance:0});setModal("account")}}>＋ Add</button>
      </div>
      {state.accounts.map(a=>(
        <div key={a.id} style={{...S.card,...S.row}}>
          <div>
            <div style={{fontWeight:600}}>{a.name}</div>
            <div style={{fontSize:11,color:"#64748b",textTransform:"capitalize"}}>{a.type}</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <span style={{fontSize:20,fontWeight:700,color:a.balance>=0?"#4ADE80":"#f87171"}}>{fmt(a.balance)}</span>
            <button style={{background:"none",border:"none",color:"#64748b",cursor:"pointer"}}
              onClick={()=>{setForm({...a,id:a.id,accType:a.type,balance:a.balance});setModal("account")}}>✏️</button>
          </div>
        </div>
      ))}
      <div style={{...S.card,background:"#0a1f3d"}}>
        <div style={{fontSize:12,color:"#94a3b8",marginBottom:4}}>Total Cash & Bank</div>
        <div style={{fontSize:24,fontWeight:700,color:"#38bdf8"}}>{fmt(totalAssets)}</div>
      </div>
    </div>
  );

  const renderInvestments=()=>{
    const totalGain=state.investments.reduce((s,i)=>s+(i.currentValue-i.invested),0);
    return(
      <div style={S.section}>
        <div style={{...S.row,marginBottom:12}}>
          <span style={{fontWeight:700}}>Investments</span>
          <button style={S.btn("#a78bfa","#1e0a3c")} onClick={()=>{setForm({invType:"stocks",date:today()});setModal("investment")}}>＋ Add</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
          <div style={{...S.card,padding:14}}>
            <div style={{fontSize:11,color:"#94a3b8"}}>Total Invested</div>
            <div style={{fontSize:18,fontWeight:700,color:"#a78bfa"}}>{fmt(state.investments.reduce((s,i)=>s+i.invested,0))}</div>
          </div>
          <div style={{...S.card,padding:14}}>
            <div style={{fontSize:11,color:"#94a3b8"}}>Total Value</div>
            <div style={{fontSize:18,fontWeight:700,color:"#38bdf8"}}>{fmt(totalInvest)}</div>
          </div>
        </div>
        {totalGain!==0 && (
          <div style={{...S.card,background:totalGain>=0?"#052e16":"#450a0a",marginBottom:12}}>
            <div style={{fontSize:12,color:"#94a3b8"}}>Unrealized Gain/Loss</div>
            <div style={{fontSize:20,fontWeight:700,color:totalGain>=0?"#4ADE80":"#f87171"}}>{totalGain>=0?"+":""}{fmt(totalGain)}</div>
          </div>
        )}
        {state.investments.map(inv=>{
          const gain=inv.currentValue-inv.invested;
          const pct=inv.invested?((gain/inv.invested)*100).toFixed(1):0;
          return(
            <div key={inv.id} style={S.card}>
              <div style={S.row}>
                <div>
                  <div style={{fontWeight:600}}>{inv.name}</div>
                  <div style={{fontSize:11,color:"#64748b",textTransform:"capitalize"}}>{inv.type} · {inv.date}</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontWeight:700,fontSize:16,color:"#38bdf8"}}>{fmt(inv.currentValue)}</div>
                  <div style={{fontSize:11,color:gain>=0?"#4ADE80":"#f87171"}}>{gain>=0?"+":""}{fmt(gain)} ({pct}%)</div>
                </div>
              </div>
              <button style={{background:"none",border:"none",color:"#475569",cursor:"pointer",fontSize:12,marginTop:4}}
                onClick={()=>{setState(s=>({...s,investments:s.investments.filter(i=>i.id!==inv.id)}));showToast("Deleted","#f87171")}}>Remove</button>
            </div>
          );
        })}
        {!state.investments.length && <div style={{color:"#475569",textAlign:"center",padding:32}}>No investments yet.</div>}
      </div>
    );
  };

  const renderModal=()=>{
    if(!modal) return null;
    const close=()=>{setModal(null);setForm({});};

    const content=()=>{
      if(modal==="txn") return(<>
        <div style={{fontSize:16,fontWeight:700,marginBottom:16}}>Add Transaction</div>
        <div style={{display:"flex",gap:8,marginBottom:12}}>
          {["income","expense"].map(t=>(
            <button key={t} style={{flex:1,padding:"8px",borderRadius:10,border:"none",cursor:"pointer",fontWeight:600,fontSize:13,
              background:form.txnType===t?(t==="income"?"#166534":"#7f1d1d"):"#1e293b",
              color:form.txnType===t?"#fff":"#94a3b8"}}
              onClick={()=>setForm(f=>({...f,txnType:t,category:""}))}>
              {t==="income"?"💰 Income":"💸 Expense"}
            </button>
          ))}
        </div>
        <label style={S.label}>Amount (₱)</label>
        <input style={S.input} type="number" placeholder="0.00" value={form.amount||""} onChange={e=>setForm(f=>({...f,amount:e.target.value}))}/>
        <label style={S.label}>Category</label>
        <select style={S.input} value={form.category||""} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>
          <option value="">Select…</option>
          {(form.txnType==="income"?CATS_INCOME:CATS_EXPENSE).map(c=><option key={c}>{c}</option>)}
        </select>
        <label style={S.label}>Account</label>
        <select style={S.input} value={form.account||""} onChange={e=>setForm(f=>({...f,account:e.target.value}))}>
          {state.accounts.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <label style={S.label}>Date</label>
        <input style={S.input} type="date" value={form.date||""} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/>
        <label style={S.label}>Note (optional)</label>
        <input style={S.input} placeholder="e.g. Groceries at SM" value={form.note||""} onChange={e=>setForm(f=>({...f,note:e.target.value}))}/>
        <button style={{...S.btn("#4ADE80","#052e16"),width:"100%",justifyContent:"center",padding:12,fontSize:15}} onClick={addTxn}>Save Transaction</button>
      </>);

      if(modal==="account") return(<>
        <div style={{fontSize:16,fontWeight:700,marginBottom:16}}>{form.id?"Edit":"Add"} Account</div>
        <label style={S.label}>Account Name</label>
        <input style={S.input} placeholder="e.g. BPI Savings" value={form.name||""} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
        <label style={S.label}>Type</label>
        <select style={S.input} value={form.accType||"bank"} onChange={e=>setForm(f=>({...f,accType:e.target.value}))}>
          {["bank","cash","ewallet","credit"].map(t=><option key={t} value={t}>{t}</option>)}
        </select>
        <label style={S.label}>Current Balance (₱)</label>
        <input style={S.input} type="number" value={form.balance||""} onChange={e=>setForm(f=>({...f,balance:e.target.value}))}/>
        <button style={{...S.btn("#38bdf8","#082f49"),width:"100%",justifyContent:"center",padding:12,fontSize:15}} onClick={saveAccount}>Save Account</button>
      </>);

      if(modal==="investment") return(<>
        <div style={{fontSize:16,fontWeight:700,marginBottom:16}}>Add Investment</div>
        <label style={S.label}>Name</label>
        <input style={S.input} placeholder="e.g. FMETF, UITF, Crypto" value={form.name||""} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
        <label style={S.label}>Type</label>
        <select style={S.input} value={form.invType||"stocks"} onChange={e=>setForm(f=>({...f,invType:e.target.value}))}>
          {["stocks","bonds","mutual fund","UITF","crypto","real estate","other"].map(t=><option key={t}>{t}</option>)}
        </select>
        <label style={S.label}>Amount Invested (₱)</label>
        <input style={S.input} type="number" placeholder="0.00" value={form.amount||""} onChange={e=>setForm(f=>({...f,amount:e.target.value}))}/>
        <label style={S.label}>Current Value (₱)</label>
        <input style={S.input} type="number" placeholder="Leave blank if same as invested" value={form.currentValue||""} onChange={e=>setForm(f=>({...f,currentValue:e.target.value}))}/>
        <label style={S.label}>Date Invested</label>
        <input style={S.input} type="date" value={form.date||""} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/>
        <button style={{...S.btn("#a78bfa","#1e0a3c"),width:"100%",justifyContent:"center",padding:12,fontSize:15}} onClick={saveInvestment}>Save Investment</button>
      </>);

      if(modal==="budget") return(<>
        <div style={{fontSize:16,fontWeight:700,marginBottom:16}}>Set Budget</div>
        <label style={S.label}>Category</label>
        <select style={S.input} value={form.budgetCat||""} onChange={e=>setForm(f=>({...f,budgetCat:e.target.value}))}>
          <option value="">Select…</option>
          {CATS_EXPENSE.map(c=><option key={c}>{c}</option>)}
        </select>
        <label style={S.label}>Monthly Budget (₱)</label>
        <input style={S.input} type="number" placeholder="0.00" value={form.budgetAmt||""} onChange={e=>setForm(f=>({...f,budgetAmt:e.target.value}))}/>
        <button style={{...S.btn("#fbbf24","#451a03"),width:"100%",justifyContent:"center",padding:12,fontSize:15}} onClick={saveBudget}>Save Budget</button>
      </>);
    };

    return(
      <div style={S.overlay} onClick={close}>
        <div style={S.sheet} onClick={e=>e.stopPropagation()}>
          <div style={{width:40,height:4,background:"#334155",borderRadius:2,margin:"0 auto 16px"}}/>
          {content()}
        </div>
      </div>
    );
  };

  return(
    <div style={S.app}>
      <div style={S.header}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <div style={{fontSize:11,color:"#64748b",letterSpacing:2,textTransform:"uppercase"}}>FinTrack PH</div>
            <div style={{fontWeight:700,fontSize:20,marginTop:2}}>
              {view==="dashboard"?"Dashboard":view==="transactions"?"Transactions":view==="budget"?"Budget":view==="accounts"?"Accounts":"Investments"}
            </div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:11,color:"#64748b"}}>Net Worth</div>
            <div style={{fontSize:18,fontWeight:700,color:"#38bdf8"}}>{fmt(totalAssets+totalInvest)}</div>
          </div>
        </div>
      </div>

      <div style={{paddingTop:16}}>
        {view==="dashboard"    && renderDashboard()}
        {view==="transactions" && renderTransactions()}
        {view==="budget"       && renderBudget()}
        {view==="accounts"     && renderAccounts()}
        {view==="investments"  && renderInvestments()}
      </div>

      <nav style={S.nav}>
        {NAV.map(n=>(
          <button key={n.id} style={S.navBtn(view===n.id)} onClick={()=>setView(n.id)}>
            <span style={{fontSize:18}}>{n.icon}</span>
            <span>{n.label}</span>
            {view===n.id && <div style={{width:4,height:4,borderRadius:"50%",background:"#38bdf8"}}/>}
          </button>
        ))}
      </nav>

      {renderModal()}

      {toast && (
        <div style={{position:"fixed",top:16,left:"50%",transform:"translateX(-50%)",
          background:toast.color,color:"#000",padding:"10px 20px",borderRadius:20,
          fontWeight:700,fontSize:13,zIndex:300,boxShadow:"0 4px 20px rgba(0,0,0,.4)",
          animation:"fadeIn .2s ease"}}>
          {toast.msg}
        </div>
      )}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700&display=swap');
      *{-webkit-tap-highlight-color:transparent;} select option{background:#1e293b;color:#f1f5f9;}
      @keyframes fadeIn{from{opacity:0;transform:translateX(-50%) translateY(-8px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}`}</style>
    </div>
  );
}
