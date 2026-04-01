import { useEffect, useState } from 'react';
import { Users, UserCog, School, BookOpen, FilePenLine, UserPlus, Backpack, BarChart3, Zap, LayoutDashboard, DollarSign, TrendingUp, AlertCircle, Clock, CheckCircle } from "lucide-react";
import api from '../../services/api';
import { Link } from 'react-router-dom';

const avatarGrads = [
  { bg:'linear-gradient(135deg,#4F46E5,#818CF8)', shadow:'rgba(79,70,229,0.45)',  ring:'rgba(129,140,248,0.3)' },
  { bg:'linear-gradient(135deg,#059669,#34D399)', shadow:'rgba(5,150,105,0.45)',  ring:'rgba(52,211,153,0.3)'  },
  { bg:'linear-gradient(135deg,#D97706,#FCD34D)', shadow:'rgba(217,119,6,0.45)',  ring:'rgba(252,211,77,0.3)'  },
  { bg:'linear-gradient(135deg,#DB2777,#F472B6)', shadow:'rgba(219,39,119,0.45)', ring:'rgba(244,114,182,0.3)' },
  { bg:'linear-gradient(135deg,#2563EB,#60A5FA)', shadow:'rgba(37,99,235,0.45)',  ring:'rgba(96,165,250,0.3)'  },
  { bg:'linear-gradient(135deg,#0D9488,#2DD4BF)', shadow:'rgba(13,148,136,0.45)', ring:'rgba(45,212,191,0.3)'  },
  { bg:'linear-gradient(135deg,#7C3AED,#A78BFA)', shadow:'rgba(124,58,237,0.45)', ring:'rgba(167,139,250,0.3)' },
];

const fmt = n => `₹${(n||0).toLocaleString('en-IN')}`;

export default function AdminDashboard() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/admin')
      .then(r => { setData(r.data.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="spinner-wrap">
      <div className="spinner"/>
      <p style={{ fontSize:13, color:'var(--text-muted)', fontWeight:500 }}>Loading dashboard…</p>
    </div>
  );

  const stats   = data?.stats || {};
  const fees    = data?.fees  || {};
  const attPct  = stats?.attendancePercentage || 0;
  const dateStr = new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' });

  // Fee donut arcs
  const fTotal = fees.total || 0;
  const circ   = 2 * Math.PI * 44;
  let cum = 0;
  const arcs = [
    { val:fees.paid||0, color:'#34D399' },
    { val:fees.pending||0, color:'#FCD34D' },
    { val:fees.overdue||0, color:'#F87171' },
  ].map(seg => {
    const pct  = fTotal > 0 ? seg.val/fTotal : 0;
    const dash = pct * circ;
    const off  = -(cum/Math.max(fTotal,1)) * circ;
    cum += seg.val;
    return { ...seg, dash, gap:circ-dash, off };
  });

  const maxBar = Math.max(...(fees.monthlyCollection||[]).map(m=>m.amount), 1);

  const Card = ({ style, children }) => (
    <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, ...style }}>
      {children}
    </div>
  );

  const SectionLabel = ({ children }) => (
    <div style={{ fontSize:10.5, fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif", marginBottom:14 }}>{children}</div>
  );

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

      {/* ── ROW 1: Hero header ── */}
      <div style={{ position:'relative', overflow:'hidden', borderRadius:22, padding:'28px 32px',
        background:'linear-gradient(135deg,#0C0E14 0%,#111420 50%,#0C0E14 100%)',
        border:'1px solid rgba(129,140,248,0.12)' }}>
        <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(129,140,248,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(129,140,248,0.03) 1px,transparent 1px)', backgroundSize:'28px 28px', pointerEvents:'none' }}/>
        <div style={{ position:'absolute', width:300, height:300, borderRadius:'50%', top:-120, right:-80, background:'radial-gradient(circle,rgba(129,140,248,0.15),transparent 65%)', filter:'blur(40px)', pointerEvents:'none' }}/>
        <div style={{ position:'relative', zIndex:2, display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:20 }}>
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
              <div style={{ width:8, height:8, borderRadius:'50%', background:'#34D399', boxShadow:'0 0 10px rgba(52,211,153,0.8)', animation:'pulseDot 2s ease-in-out infinite' }}/>
              <span style={{ fontSize:11, fontWeight:700, letterSpacing:'.08em', textTransform:'uppercase', color:'rgba(110,231,183,0.7)', fontFamily:"'DM Sans',sans-serif" }}>Live Dashboard</span>
            </div>
            <h1 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:28, color:'rgba(255,255,255,0.95)', letterSpacing:'-.04em', margin:0 }}>Admin Dashboard</h1>
            <p style={{ fontSize:13, color:'rgba(255,255,255,0.35)', marginTop:6, fontFamily:"'DM Sans',sans-serif" }}>{dateStr}</p>
          </div>
          {/* Quick summary pills */}
          <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
            {[
              { val:stats.totalStudents||0, label:'Students', color:'#818CF8' },
              { val:stats.totalTeachers||0, label:'Teachers',  color:'#34D399' },
              { val:stats.totalClasses||0,  label:'Classes',   color:'#FCD34D' },
              { val:stats.totalSubjects||0, label:'Subjects',  color:'#F472B6' },
            ].map((s,i) => (
              <div key={i} style={{ textAlign:'center', padding:'10px 18px', borderRadius:14, background:'rgba(255,255,255,0.05)', border:`1px solid ${s.color}25` }}>
                <div style={{ fontSize:22, fontWeight:800, color:s.color, fontFamily:"'Bricolage Grotesque',sans-serif", letterSpacing:'-.04em', lineHeight:1 }}>{s.val}</div>
                <div style={{ fontSize:10.5, fontWeight:600, color:'rgba(255,255,255,0.3)', marginTop:4, fontFamily:"'DM Sans',sans-serif", textTransform:'uppercase', letterSpacing:'.06em' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── ROW 2: Attendance + Quick Actions ── */}
      <div style={{ display:'grid', gridTemplateColumns:'280px 1fr', gap:20 }}>

        {/* Attendance ring */}
        <Card style={{ padding:'22px' }}>
          <SectionLabel>Today's Attendance</SectionLabel>
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:16 }}>
            <div style={{ position:'relative', width:120, height:120 }}>
              <svg width="120" height="120" viewBox="0 0 120 120" style={{ transform:'rotate(-90deg)' }}>
                <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12"/>
                <circle cx="60" cy="60" r="50" fill="none" stroke="url(#attG)" strokeWidth="12"
                  strokeDasharray={`${attPct * 3.1416} 314.16`} strokeLinecap="round"
                  style={{ filter:'drop-shadow(0 0 8px rgba(129,140,248,0.5))', transition:'stroke-dasharray .8s ease' }}/>
                <defs>
                  <linearGradient id="attG" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#818CF8"/><stop offset="100%" stopColor="#F472B6"/>
                  </linearGradient>
                </defs>
              </svg>
              <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
                <span style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:24, color:'#818CF8' }}>{attPct}%</span>
              </div>
            </div>
            <div style={{ textAlign:'center' }}>
              <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:32, fontWeight:800, color:'var(--text-primary)', letterSpacing:'-.05em', lineHeight:1 }}>{stats.presentToday||0}</div>
              <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:4, fontFamily:"'DM Sans',sans-serif" }}>of {stats.totalAttendanceToday||0} students present</div>
            </div>
            <div style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'6px 14px', borderRadius:99, fontSize:12, fontWeight:600, fontFamily:"'DM Sans',sans-serif",
              background: attPct>=75?'rgba(52,211,153,0.1)':'rgba(245,158,11,0.1)',
              color:       attPct>=75?'#6EE7B7':'#FDE68A',
              border:      `1px solid ${attPct>=75?'rgba(52,211,153,0.25)':'rgba(245,158,11,0.25)'}` }}>
              {attPct>=75 ? <CheckCircle size={13}/> : <AlertCircle size={13}/>}
              {attPct>=75 ? 'Good attendance rate' : 'Needs attention'}
            </div>
          </div>
        </Card>

        {/* Quick Actions */}
        <Card style={{ padding:'22px' }}>
          <SectionLabel>Quick Actions</SectionLabel>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:12 }}>
            {[
              { href:'/admin/admission', icon:<FilePenLine size={22}/>, label:'New Admission', color:'#818CF8', bg:'rgba(129,140,248,0.12)', border:'rgba(129,140,248,0.25)' },
              { href:'/admin/teachers',  icon:<UserPlus size={22}/>,    label:'Add Teacher',   color:'#34D399', bg:'rgba(52,211,153,0.12)',  border:'rgba(52,211,153,0.25)'  },
              { href:'/admin/classes',   icon:<School size={22}/>,      label:'New Class',     color:'#FCD34D', bg:'rgba(252,211,77,0.12)',  border:'rgba(252,211,77,0.25)'  },
              { href:'/admin/subjects',  icon:<BookOpen size={22}/>,    label:'Add Subject',   color:'#F472B6', bg:'rgba(244,114,182,0.12)', border:'rgba(244,114,182,0.25)' },
              { href:'/admin/students',  icon:<Backpack size={22}/>,    label:'All Students',  color:'#60A5FA', bg:'rgba(96,165,250,0.12)',  border:'rgba(96,165,250,0.25)'  },
            ].map(a => (
              <Link to={a.href} key={a.href} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:10, padding:'18px 10px', borderRadius:16, border:`1px solid ${a.border}`, background:a.bg, textDecoration:'none', transition:'all .2s', cursor:'pointer' }}
                onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-4px)';e.currentTarget.style.boxShadow=`0 12px 28px ${a.border}`;}}
                onMouseLeave={e=>{e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='none';}}>
                <div style={{ width:48, height:48, borderRadius:14, background:`${a.bg}`, border:`1px solid ${a.border}`, display:'flex', alignItems:'center', justifyContent:'center', color:a.color }}>
                  {a.icon}
                </div>
                <span style={{ fontSize:11.5, fontWeight:700, color:a.color, textAlign:'center', fontFamily:"'DM Sans',sans-serif", lineHeight:1.3 }}>{a.label}</span>
              </Link>
            ))}
          </div>

          {/* Mini stats row under quick actions */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginTop:16, paddingTop:16, borderTop:'1px solid rgba(255,255,255,0.06)' }}>
            {[
              { key:'totalStudents', label:'Students', color:'#818CF8', icon:<Users size={14}/> },
              { key:'totalTeachers', label:'Teachers', color:'#34D399', icon:<UserCog size={14}/> },
              { key:'totalClasses',  label:'Classes',  color:'#FCD34D', icon:<School size={14}/> },
              { key:'totalSubjects', label:'Subjects', color:'#F472B6', icon:<BookOpen size={14}/> },
            ].map((s,i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 12px', borderRadius:11, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ color:s.color }}>{s.icon}</div>
                <div>
                  <div style={{ fontSize:16, fontWeight:800, color:s.color, fontFamily:"'Bricolage Grotesque',sans-serif", letterSpacing:'-.03em', lineHeight:1 }}>{stats[s.key]||0}</div>
                  <div style={{ fontSize:10.5, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif", marginTop:1 }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ── ROW 3: Fee Analytics ── */}
      <div>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
          <div style={{ width:28, height:28, borderRadius:8, background:'rgba(52,211,153,0.1)', border:'1px solid rgba(52,211,153,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <DollarSign size={14} color="#34D399"/>
          </div>
          <span style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, color:'var(--text-primary)', letterSpacing:'-.02em' }}>Fee Collection Analytics</span>
          <Link to="/admin/fees" style={{ marginLeft:'auto', fontSize:12, fontWeight:600, color:'#34D399', textDecoration:'none', padding:'4px 12px', borderRadius:7, border:'1px solid rgba(52,211,153,0.25)', background:'rgba(52,211,153,0.06)' }}>View All →</Link>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'200px 1fr 1fr', gap:16 }}>

          {/* Donut */}
          <Card style={{ padding:'20px', display:'flex', flexDirection:'column', alignItems:'center', gap:14 }}>
            <SectionLabel>By Status</SectionLabel>
            <div style={{ position:'relative', width:120, height:120 }}>
              <svg width="120" height="120" viewBox="0 0 120 120" style={{ transform:'rotate(-90deg)' }}>
                {fTotal === 0
                  ? <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="20"/>
                  : arcs.map((arc,i) => arc.val > 0 && (
                    <circle key={i} cx="60" cy="60" r="44" fill="none"
                      stroke={arc.color} strokeWidth="20"
                      strokeDasharray={`${arc.dash} ${arc.gap}`}
                      strokeDashoffset={arc.off}/>
                  ))
                }
              </svg>
              <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
                <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:20,
                  color:fTotal===0?'rgba(255,255,255,0.2)':(fees.collectionRate||0)>=75?'#34D399':(fees.collectionRate||0)>=50?'#FCD34D':'#F87171' }}>
                  {fees.collectionRate||0}%
                </div>
                <div style={{ fontSize:8, fontWeight:700, letterSpacing:'.08em', color:'rgba(255,255,255,0.25)', fontFamily:"'DM Sans',sans-serif" }}>COLLECTED</div>
              </div>
            </div>
            <div style={{ width:'100%', display:'flex', flexDirection:'column', gap:7 }}>
              {[
                { label:'Paid',    val:fees.paid||0,    pct:fTotal>0?Math.round((fees.paid||0)/fTotal*100):0,    color:'#34D399' },
                { label:'Pending', val:fees.pending||0, pct:fTotal>0?Math.round((fees.pending||0)/fTotal*100):0, color:'#FCD34D' },
                { label:'Overdue', val:fees.overdue||0, pct:fTotal>0?Math.round((fees.overdue||0)/fTotal*100):0, color:'#F87171' },
              ].map((s,i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:7 }}>
                  <div style={{ width:8, height:8, borderRadius:2, background:s.color, flexShrink:0 }}/>
                  <span style={{ flex:1, fontSize:12, fontWeight:600, color:'rgba(255,255,255,0.45)', fontFamily:"'DM Sans',sans-serif" }}>{s.label}</span>
                  <span style={{ fontSize:12, fontWeight:800, color:s.color, fontFamily:"'JetBrains Mono',monospace" }}>{s.val}</span>
                  <span style={{ fontSize:10, color:'rgba(255,255,255,0.2)', fontFamily:"'JetBrains Mono',monospace" }}>{s.pct}%</span>
                </div>
              ))}
              {fTotal===0 && <div style={{ fontSize:11, color:'rgba(255,255,255,0.2)', textAlign:'center', fontFamily:"'DM Sans',sans-serif" }}>No records yet</div>}
            </div>
          </Card>

          {/* Amount tracker */}
          <Card style={{ padding:'20px' }}>
            <SectionLabel>Amount Tracker</SectionLabel>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {[
                { label:'Total Billed', amount:fees.totalAmount,    color:'#C4B5FD', bg:'rgba(139,92,246,0.08)', icon:<DollarSign size={14}/> },
                { label:'Collected',    amount:fees.collectedAmount, color:'#34D399', bg:'rgba(52,211,153,0.08)', icon:<TrendingUp size={14}/> },
                { label:'Pending',      amount:fees.pendingAmount,   color:'#FCD34D', bg:'rgba(252,211,77,0.08)', icon:<Clock size={14}/> },
                { label:'Overdue',      amount:fees.overdueAmount,   color:'#F87171', bg:'rgba(239,68,68,0.08)',  icon:<AlertCircle size={14}/> },
              ].map((s,i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 14px', borderRadius:12, background:s.bg, border:`1px solid ${s.color}20` }}>
                  <div style={{ color:s.color, flexShrink:0 }}>{s.icon}</div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:10.5, fontWeight:600, color:'rgba(255,255,255,0.3)', textTransform:'uppercase', letterSpacing:'.06em', fontFamily:"'DM Sans',sans-serif" }}>{s.label}</div>
                    <div style={{ fontSize:17, fontWeight:800, color:s.color, fontFamily:"'Bricolage Grotesque',sans-serif", letterSpacing:'-.02em', lineHeight:1.2, marginTop:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{fmt(s.amount)}</div>
                  </div>
                  <div style={{ fontSize:11, fontWeight:700, color:`${s.color}99`, fontFamily:"'JetBrains Mono',monospace", flexShrink:0 }}>
                    {fees.totalAmount>0?Math.round(((s.amount||0)/fees.totalAmount)*100):0}%
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Monthly bar chart */}
          <Card style={{ padding:'20px' }}>
            <SectionLabel>Monthly Collection</SectionLabel>
            <div style={{ display:'flex', alignItems:'flex-end', gap:6, height:100, marginBottom:8 }}>
              {(fees.monthlyCollection||[]).map((m,i) => {
                const h      = m.amount>0 ? Math.max((m.amount/maxBar)*100,8) : 3;
                const isLast = i===(fees.monthlyCollection||[]).length-1;
                return (
                  <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'flex-end', height:'100%', position:'relative' }}>
                    {isLast && m.amount>0 && (
                      <div style={{ position:'absolute', top:0, fontSize:9, fontWeight:700, color:'#34D399', fontFamily:"'JetBrains Mono',monospace", whiteSpace:'nowrap' }}>
                        ₹{(m.amount/1000).toFixed(1)}k
                      </div>
                    )}
                    <div style={{ width:'100%', height:`${h}%`, borderRadius:'5px 5px 0 0', transition:'height .6s ease',
                      background: isLast ? 'linear-gradient(180deg,#34D399,#059669)' : 'rgba(52,211,153,0.18)',
                      boxShadow:  isLast && m.amount>0 ? '0 4px 14px rgba(52,211,153,0.25)' : 'none' }}/>
                  </div>
                );
              })}
            </div>
            <div style={{ display:'flex', gap:6, marginBottom:14 }}>
              {(fees.monthlyCollection||[]).map((m,i) => (
                <div key={i} style={{ flex:1, textAlign:'center', fontSize:9, color:'rgba(255,255,255,0.22)', fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>{m.label}</div>
              ))}
            </div>
            {/* Collection rate bar */}
            <div style={{ paddingTop:14, borderTop:'1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                <span style={{ fontSize:11, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif" }}>Collection rate</span>
                <span style={{ fontSize:13, fontWeight:800, fontFamily:"'Bricolage Grotesque',sans-serif",
                  color:(fees.collectionRate||0)>=75?'#34D399':(fees.collectionRate||0)>=50?'#FCD34D':'#F87171' }}>
                  {fees.collectionRate||0}%
                </span>
              </div>
              <div style={{ height:8, borderRadius:99, background:'rgba(255,255,255,0.06)', overflow:'hidden', display:'flex' }}>
                {fTotal>0 ? [
                  { pct:(fees.paid||0)/fTotal*100,    color:'#34D399' },
                  { pct:(fees.pending||0)/fTotal*100, color:'#FCD34D' },
                  { pct:(fees.overdue||0)/fTotal*100, color:'#F87171' },
                ].map((s,i) => s.pct>0 && <div key={i} style={{ width:`${s.pct}%`, background:s.color, transition:'width .5s' }}/>) :
                <div style={{ width:'100%', background:'rgba(255,255,255,0.04)', borderRadius:99 }}/>}
              </div>
              <div style={{ display:'flex', gap:12, marginTop:8 }}>
                {[{l:'Paid',c:'#34D399',v:fees.paid||0},{l:'Pending',c:'#FCD34D',v:fees.pending||0},{l:'Overdue',c:'#F87171',v:fees.overdue||0}].map((s,i)=>(
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:4 }}>
                    <div style={{ width:7, height:7, borderRadius:2, background:s.c }}/>
                    <span style={{ fontSize:11, color:'rgba(255,255,255,0.35)', fontFamily:"'DM Sans',sans-serif" }}>{s.l}: <strong style={{ color:s.c }}>{s.v}</strong></span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* ── ROW 4: Recent Admissions ── */}
      <Card>
        <div style={{ padding:'18px 22px', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, color:'var(--text-primary)' }}>Recent Admissions</div>
            <div style={{ fontSize:12, color:'var(--text-muted)', fontFamily:"'DM Sans',sans-serif", marginTop:2 }}>Newly enrolled students</div>
          </div>
          <Link to="/admin/students" style={{ fontSize:12, fontWeight:600, color:'var(--accent-text)', textDecoration:'none', padding:'5px 13px', borderRadius:8, border:'1px solid var(--border-mid)', background:'var(--bg-overlay)' }}>View all →</Link>
        </div>
        <div style={{ overflowX:'auto' }}>
          <table className="data-table">
            <thead>
              <tr>{['Student','Student ID','Class','Admitted On','Status'].map(h=><th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {(data?.recentStudents||[]).map((s,i) => {
                const name    = s.user?.name||s.name||'Unknown';
                const email   = s.user?.email||s.email||'';
                const initials= name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
                const av      = avatarGrads[i%avatarGrads.length];
                return (
                  <tr key={s._id}>
                    <td style={{ minWidth:220 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                        <div style={{ position:'relative', flexShrink:0 }}>
                          <div style={{ position:'absolute', inset:-3, borderRadius:15, background:av.bg, opacity:.2, filter:'blur(6px)', zIndex:0 }}/>
                          <div style={{ position:'relative', zIndex:1, width:42, height:42, borderRadius:12, background:av.bg, boxShadow:`0 6px 18px ${av.shadow}`, border:`1.5px solid ${av.ring}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:15, color:'#fff', overflow:'hidden' }}>
                            {s.photo ? <img src={s.photo} alt={name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/> : initials}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:14, color:'rgba(255,255,255,0.93)' }}>{name}</div>
                          <div style={{ fontSize:11.5, color:'rgba(255,255,255,0.3)', marginTop:2, fontFamily:"'DM Sans',sans-serif" }}>{email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="id-badge">{s.studentId}</span></td>
                    <td>{s.class ? <span style={{ fontSize:13, fontWeight:600, color:'var(--text-primary)', background:'var(--bg-overlay)', padding:'4px 10px', borderRadius:7, border:'1px solid var(--border-soft)', whiteSpace:'nowrap' }}>{s.class.name}{s.class.section?` – ${s.class.section}`:''}</span> : <span style={{ color:'var(--text-muted)', fontSize:12 }}>Not assigned</span>}</td>
                    <td style={{ color:'var(--text-muted)', fontSize:13 }}>{new Date(s.admissionDate).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</td>
                    <td>{s.user?.isActive
                      ? <span className="status-badge" style={{ background:'rgba(16,185,129,0.1)', color:'#6EE7B7', border:'1px solid rgba(16,185,129,0.2)' }}><span className="status-led" style={{ background:'#10B981', boxShadow:'0 0 6px rgba(16,185,129,0.6)' }}/>Active</span>
                      : <span className="status-badge" style={{ background:'rgba(239,68,68,0.1)', color:'#FCA5A5', border:'1px solid rgba(239,68,68,0.2)' }}><span className="status-led" style={{ background:'#ef4444' }}/>Inactive</span>}
                    </td>
                  </tr>
                );
              })}
              {!data?.recentStudents?.length && (
                <tr><td colSpan={5}><div className="empty-state"><div className="empty-icon"><Users size={32}/></div><p className="empty-text">No students admitted yet</p></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

    </div>
  );
}