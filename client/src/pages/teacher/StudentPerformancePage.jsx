import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { TrendingUp, TrendingDown, AlertTriangle, Award, Users, BarChart3, BookOpen, CheckCircle, Search, ChevronDown, ChevronUp } from 'lucide-react';

const GRADS = [
  { bg:'linear-gradient(135deg,#4F46E5,#818CF8)', shadow:'rgba(79,70,229,0.5)', ring:'rgba(129,140,248,0.3)' },
  { bg:'linear-gradient(135deg,#059669,#34D399)', shadow:'rgba(5,150,105,0.5)', ring:'rgba(52,211,153,0.3)' },
  { bg:'linear-gradient(135deg,#D97706,#FCD34D)', shadow:'rgba(217,119,6,0.5)', ring:'rgba(252,211,77,0.3)' },
  { bg:'linear-gradient(135deg,#DB2777,#F472B6)', shadow:'rgba(219,39,119,0.5)', ring:'rgba(244,114,182,0.3)' },
  { bg:'linear-gradient(135deg,#2563EB,#60A5FA)', shadow:'rgba(37,99,235,0.5)', ring:'rgba(96,165,250,0.3)' },
  { bg:'linear-gradient(135deg,#7C3AED,#A78BFA)', shadow:'rgba(124,58,237,0.5)', ring:'rgba(167,139,250,0.3)' },
];

const pctColor  = p => p == null ? 'rgba(255,255,255,0.3)' : p >= 75 ? '#6EE7B7' : p >= 50 ? '#FDE68A' : '#FCA5A5';
const pctBg     = p => p == null ? 'transparent' : p >= 75 ? 'rgba(16,185,129,0.1)' : p >= 50 ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)';
const pctBorder = p => p == null ? 'transparent' : p >= 75 ? 'rgba(16,185,129,0.25)' : p >= 50 ? 'rgba(245,158,11,0.25)' : 'rgba(239,68,68,0.25)';

const statusLabel = p => p == null ? '—' : p >= 75 ? 'Good' : p >= 50 ? 'Average' : 'Weak';
const statusIcon  = p => p == null ? null : p >= 75 ? <TrendingUp size={12}/> : p >= 50 ? null : <TrendingDown size={12}/>;

const normalize = str => str?.toLowerCase().trim().replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ') || '';

const dateMonthsAgo = m => { const d = new Date(); d.setMonth(d.getMonth()-m); return d.toISOString().slice(0,10); };

const PERIODS = [
  { label:'1 Month',  months:1  },
  { label:'3 Months', months:3  },
  { label:'6 Months', months:6  },
  { label:'1 Year',   months:12 },
];

export default function StudentPerformancePage() {
  const [classes,     setClasses]     = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [teacherProf, setTeacherProf] = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [anLoad,      setAnLoad]      = useState(false);

  const [selClass,    setSelClass]    = useState('');
  const [periodIdx,   setPeriodIdx]   = useState(1);
  const [search,      setSearch]      = useState('');
  const [sortBy,      setSortBy]      = useState('marks'); // marks | attendance | name
  const [sortDir,     setSortDir]     = useState('asc');
  const [weakOnly,    setWeakOnly]    = useState(false);
  const [expanded,    setExpanded]    = useState(null);

  const [students,    setStudents]    = useState([]); // enriched student data

  useEffect(() => {
    Promise.all([
      api.get('/classes'),
      api.get('/students'),
      api.get('/teachers/me').catch(() => ({ data:{ data:null } })),
    ]).then(([c, s, t]) => {
      const prof = t.data.data;
      setTeacherProf(prof);
      const allC = c.data.data || [];
      setAllStudents(s.data.data || []);
      if (prof?.assignedClasses?.length) {
        const assigned = prof.assignedClasses.map(normalize);
        setClasses(allC.filter(c => assigned.some(a => normalize(`${c.name} - ${c.section}`) === a || normalize(c.name) === a)));
      } else { setClasses(allC); }
    }).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  // Auto-select first class
  useEffect(() => { if (classes.length && !selClass) setSelClass(classes[0]._id); }, [classes]);

  const fetchAnalytics = useCallback(async () => {
    if (!selClass) return;
    setAnLoad(true);
    const startDate = dateMonthsAgo(PERIODS[periodIdx].months);
    const endDate   = new Date().toISOString().slice(0,10);

    try {
      const cls = classes.find(c => c._id === selClass);
      // Get students in this class
      const clsStudents = allStudents.filter(s => {
        const sc = normalize(s.class?.name || s.className || '');
        const cn = normalize(`${cls.name} - ${cls.section}`);
        return sc === cn || sc.includes(normalize(cls.name));
      });

      if (!clsStudents.length) { setStudents([]); setAnLoad(false); return; }

      // Fetch marks + attendance in parallel
      const [marksRes, attRes] = await Promise.all([
        api.get('/marks', { params:{ classId:selClass, startDate, endDate } }),
        api.get('/attendance', { params:{ startDate, endDate } }),
      ]);

      const allMarks = marksRes.data.data || [];
      const allAtt   = attRes.data.data   || [];

      // Build per-student analytics
      const enriched = clsStudents.map((s, i) => {
        const sid = s._id;

        // Marks
        const sMarks = allMarks.filter(m => m.student?._id === sid || m.student === sid);
        const totalObtained = sMarks.reduce((a, m) => a + m.marksObtained, 0);
        const totalMax      = sMarks.reduce((a, m) => a + m.maxMarks, 0);
        const marksPct      = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : null;

        // By subject
        const bySubject = sMarks.reduce((acc, m) => {
          const sub = m.subject?.name || 'Unknown';
          if (!acc[sub]) acc[sub] = { obtained:0, max:0, count:0 };
          acc[sub].obtained += m.marksObtained;
          acc[sub].max      += m.maxMarks;
          acc[sub].count++;
          return acc;
        }, {});

        // Attendance
        const sAtt    = allAtt.filter(r => r.student?._id === sid || r.student === sid);
        const present = sAtt.filter(r => r.status === 'present' || r.status === 'late').length;
        const attPct  = sAtt.length > 0 ? Math.round((present / sAtt.length) * 100) : null;

        // Weak flag: marks < 50 OR attendance < 60
        const isWeak = (marksPct != null && marksPct < 50) || (attPct != null && attPct < 60);

        return { ...s, idx:i, marksPct, attPct, totalObtained, totalMax, sMarks, bySubject, isWeak, attTotal:sAtt.length };
      });

      setStudents(enriched);
    } catch { setStudents([]); }
    setAnLoad(false);
  }, [selClass, periodIdx, allStudents, classes]);

  useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

  // Filter + sort
  const filtered = students
    .filter(s => {
      const name = s.user?.name || s.name || '';
      const matchSearch = !search || name.toLowerCase().includes(search.toLowerCase()) || s.studentId?.toLowerCase().includes(search.toLowerCase());
      const matchWeak   = !weakOnly || s.isWeak;
      return matchSearch && matchWeak;
    })
    .sort((a, b) => {
      let va, vb;
      if (sortBy === 'marks')      { va = a.marksPct ?? -1; vb = b.marksPct ?? -1; }
      else if (sortBy === 'attendance') { va = a.attPct ?? -1;  vb = b.attPct ?? -1; }
      else { va = (a.user?.name||a.name||'').toLowerCase(); vb = (b.user?.name||b.name||'').toLowerCase(); return sortDir==='asc' ? va.localeCompare(vb) : vb.localeCompare(va); }
      return sortDir === 'asc' ? va - vb : vb - va;
    });

  const weakStudents  = students.filter(s => s.isWeak);
  const avgMarks      = students.filter(s=>s.marksPct!=null).length ? Math.round(students.filter(s=>s.marksPct!=null).reduce((a,s)=>a+s.marksPct,0)/students.filter(s=>s.marksPct!=null).length) : null;
  const avgAtt        = students.filter(s=>s.attPct!=null).length ? Math.round(students.filter(s=>s.attPct!=null).reduce((a,s)=>a+s.attPct,0)/students.filter(s=>s.attPct!=null).length) : null;
  const selClassObj   = classes.find(c=>c._id===selClass);

  const SortBtn = ({ field, label }) => (
    <button onClick={() => { if (sortBy===field) setSortDir(d=>d==='asc'?'desc':'asc'); else { setSortBy(field); setSortDir('asc'); } }}
      style={{ display:'flex', alignItems:'center', gap:4, background:'none', border:'none', cursor:'pointer', fontSize:11, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase',
        color: sortBy===field ? 'var(--accent-text)' : 'rgba(255,255,255,0.25)', fontFamily:"'DM Sans',sans-serif" }}>
      {label} {sortBy===field ? (sortDir==='asc'?<ChevronUp size={11}/>:<ChevronDown size={11}/>) : null}
    </button>
  );

  if (loading) return (
    <div style={{ display:'flex', justifyContent:'center', padding:'80px 0' }}>
      <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinecap="round" style={{ animation:'spin 0.8s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <div className="page-breadcrumb" style={{ display:'flex', alignItems:'center', gap:6 }}>
            <BarChart3 size={14}/> Teacher · Performance
          </div>
          <h1 className="page-title">Student Performance</h1>
          <p className="page-subtitle">Marks analytics · Attendance · Identify weak students</p>
        </div>
      </div>

      {/* Filters */}
      <div className="section-card" style={{ marginBottom:20, padding:'16px 20px' }}>
        <div style={{ display:'flex', flexWrap:'wrap', gap:14, alignItems:'flex-end' }}>
          <div>
            <label style={{ display:'block', fontSize:10.5, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.3)', marginBottom:6, fontFamily:"'DM Sans',sans-serif" }}>Class</label>
            <select className="input" value={selClass} onChange={e=>setSelClass(e.target.value)} style={{ minWidth:200 }}>
              <option value="">— Select class —</option>
              {classes.map(c=><option key={c._id} value={c._id}>{c.name} – {c.section} · Grade {c.grade}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display:'block', fontSize:10.5, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.3)', marginBottom:6, fontFamily:"'DM Sans',sans-serif" }}>Period</label>
            <div style={{ display:'flex', gap:6 }}>
              {PERIODS.map((p,i)=>(
                <button key={i} onClick={()=>setPeriodIdx(i)}
                  style={{ padding:'7px 14px', borderRadius:8, fontSize:12.5, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", transition:'all .15s',
                    border:`1px solid ${periodIdx===i?'rgba(var(--accent-rgb),.4)':'var(--border-mid)'}`,
                    background:periodIdx===i?'var(--accent-soft)':'var(--bg-overlay)',
                    color:periodIdx===i?'var(--accent-text)':'var(--text-muted)' }}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <div style={{ marginLeft:'auto', display:'flex', gap:10, alignItems:'center' }}>
            <div className="search-wrap" style={{ maxWidth:220 }}>
              <Search size={13} color="var(--text-muted)"/>
              <input placeholder="Search student…" value={search} onChange={e=>setSearch(e.target.value)}/>
            </div>
            <button onClick={()=>setWeakOnly(v=>!v)}
              style={{ padding:'7px 14px', borderRadius:8, fontSize:12.5, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", transition:'all .15s', display:'flex', alignItems:'center', gap:6,
                border:`1px solid ${weakOnly?'rgba(239,68,68,0.4)':'var(--border-mid)'}`,
                background:weakOnly?'rgba(239,68,68,0.1)':'var(--bg-overlay)',
                color:weakOnly?'#FCA5A5':'var(--text-muted)' }}>
              <AlertTriangle size={13}/> Weak Only
            </button>
          </div>
        </div>
      </div>

      {selClass && (
        <>
          {/* Summary cards */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))', gap:14, marginBottom:22 }}>
            {[
              { label:'Total Students', val:students.length,       color:'#93C5FD', bg:'rgba(59,130,246,0.1)',  border:'rgba(59,130,246,0.2)',  icon:<Users size={17}/> },
              { label:'Avg Marks',      val:avgMarks!=null?`${avgMarks}%`:'—', color:pctColor(avgMarks), bg:pctBg(avgMarks), border:pctBorder(avgMarks), icon:<BarChart3 size={17}/> },
              { label:'Avg Attendance', val:avgAtt!=null?`${avgAtt}%`:'—',    color:pctColor(avgAtt),   bg:pctBg(avgAtt),   border:pctBorder(avgAtt),   icon:<CheckCircle size={17}/> },
              { label:'Weak Students',  val:weakStudents.length,   color:'#FCA5A5', bg:'rgba(239,68,68,0.1)',  border:'rgba(239,68,68,0.2)',  icon:<AlertTriangle size={17}/> },
              { label:'Top Performers', val:students.filter(s=>(s.marksPct??0)>=75).length, color:'#6EE7B7', bg:'rgba(16,185,129,0.1)', border:'rgba(16,185,129,0.2)', icon:<Award size={17}/> },
            ].map((c,i)=>(
              <div key={i} style={{ padding:'16px 18px', borderRadius:'var(--r-lg)', background:c.bg, border:`1px solid ${c.border}`, position:'relative', overflow:'hidden' }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
                  <div style={{ color:c.color }}>{c.icon}</div>
                </div>
                <div style={{ fontSize:26, fontWeight:800, color:c.color, fontFamily:"'Bricolage Grotesque',sans-serif", letterSpacing:'-.04em', lineHeight:1 }}>{c.val}</div>
                <div style={{ fontSize:10.5, fontWeight:600, color:'var(--text-muted)', marginTop:5, textTransform:'uppercase', letterSpacing:'.06em', fontFamily:"'DM Sans',sans-serif" }}>{c.label}</div>
              </div>
            ))}
          </div>

          {/* Weak students alert */}
          {weakStudents.length > 0 && (
            <div style={{ display:'flex', alignItems:'flex-start', gap:12, padding:'14px 18px', borderRadius:14, background:'rgba(239,68,68,0.07)', border:'1px solid rgba(239,68,68,0.2)', marginBottom:20 }}>
              <AlertTriangle size={18} color="#FCA5A5" style={{ flexShrink:0, marginTop:1 }}/>
              <div>
                <div style={{ fontSize:13.5, fontWeight:700, color:'#FCA5A5', fontFamily:"'Bricolage Grotesque',sans-serif", marginBottom:4 }}>
                  {weakStudents.length} student{weakStudents.length!==1?'s':''} need{weakStudents.length===1?'s':''} attention
                </div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                  {weakStudents.map((s,i) => {
                    const name = s.user?.name || s.name || 'Unknown';
                    return (
                      <span key={s._id} style={{ fontSize:11.5, fontWeight:600, padding:'3px 10px', borderRadius:6, background:'rgba(239,68,68,0.12)', color:'#FCA5A5', border:'1px solid rgba(239,68,68,0.25)', fontFamily:"'DM Sans',sans-serif", cursor:'pointer' }}
                        onClick={()=>setExpanded(expanded===s._id?null:s._id)}>
                        {name}
                        {s.marksPct!=null&&s.marksPct<50 && <span style={{ opacity:.7 }}> · {s.marksPct}% marks</span>}
                        {s.attPct!=null&&s.attPct<60 && <span style={{ opacity:.7 }}> · {s.attPct}% att.</span>}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Students table */}
          {anLoad ? (
            <div className="section-card">
              <div style={{ display:'flex', justifyContent:'center', padding:'52px 0', gap:12 }}>
                <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinecap="round" style={{ animation:'spin 0.8s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                <span style={{ fontSize:13, color:'var(--text-muted)' }}>Analysing performance…</span>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="section-card">
              <div style={{ textAlign:'center', padding:'56px 0' }}>
                <BarChart3 size={44} color="var(--border-mid)" style={{ margin:'0 auto 14px', display:'block' }}/>
                <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'var(--text-muted)' }}>
                  {students.length===0 ? 'No students in this class' : 'No students match filters'}
                </p>
                <p style={{ fontSize:12, color:'var(--text-xmuted)', marginTop:5 }}>
                  {students.length===0 ? 'Make sure students are enrolled in this class' : 'Try clearing filters'}
                </p>
              </div>
            </div>
          ) : (
            <div className="section-card">
              <div className="toolbar">
                <span style={{ fontSize:13, fontWeight:600, color:'var(--text-secondary)' }}>
                  {filtered.length} students · {selClassObj?.name} – {selClassObj?.section} · {PERIODS[periodIdx].label}
                </span>
                <div style={{ display:'flex', gap:16, alignItems:'center' }}>
                  <SortBtn field="name"       label="Name" />
                  <SortBtn field="marks"      label="Marks" />
                  <SortBtn field="attendance" label="Attendance" />
                </div>
              </div>

              <div style={{ padding:'0 0 8px' }}>
                {filtered.map((s, i) => {
                  const name = s.user?.name || s.name || 'Unknown';
                  const av   = GRADS[s.idx % GRADS.length];
                  const init = name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
                  const isExp = expanded === s._id;
                  const subjectEntries = Object.entries(s.bySubject||{});

                  return (
                    <div key={s._id} style={{ borderBottom:'1px solid var(--border-soft)' }}>
                      {/* Main row */}
                      <div style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 20px', cursor:'pointer', transition:'background .15s' }}
                        onClick={() => setExpanded(isExp ? null : s._id)}
                        onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'}
                        onMouseLeave={e=>e.currentTarget.style.background='transparent'}>

                        {/* Avatar */}
                        <div style={{ position:'relative', flexShrink:0 }}>
                          <div style={{ position:'absolute', inset:-3, borderRadius:13, background:av.bg, opacity:.18, filter:'blur(5px)', zIndex:0 }}/>
                          <div style={{ position:'relative', zIndex:1, width:42, height:42, borderRadius:12, background:av.bg, boxShadow:`0 6px 18px ${av.shadow}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:14, color:'#fff', border:`1.5px solid ${av.ring}`, overflow:'hidden', flexShrink:0 }}>
                            {s.photo ? <img src={s.photo} alt={name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/> : init}
                          </div>
                        </div>

                        {/* Name + ID */}
                        <div style={{ minWidth:160 }}>
                          <div style={{ fontWeight:700, fontSize:14, color:'var(--text-primary)', letterSpacing:'-.02em', display:'flex', alignItems:'center', gap:8 }}>
                            {name}
                            {s.isWeak && <AlertTriangle size={12} color="#FCA5A5"/>}
                          </div>
                          <div style={{ fontSize:11, color:'var(--text-xmuted)', marginTop:2, fontFamily:"'JetBrains Mono',monospace" }}>{s.studentId} · Roll {s.rollNumber||'—'}</div>
                        </div>

                        {/* Marks bar */}
                        <div style={{ flex:1, minWidth:120 }}>
                          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                            <span style={{ fontSize:10.5, fontWeight:700, color:'rgba(255,255,255,0.3)', textTransform:'uppercase', letterSpacing:'.08em', fontFamily:"'DM Sans',sans-serif" }}>Marks</span>
                            <span style={{ fontSize:12, fontWeight:800, color:pctColor(s.marksPct), fontFamily:"'JetBrains Mono',monospace" }}>{s.marksPct!=null?`${s.marksPct}%`:'—'}</span>
                          </div>
                          <div style={{ height:5, borderRadius:99, background:'var(--bg-overlay)', overflow:'hidden' }}>
                            <div style={{ height:'100%', width:`${s.marksPct??0}%`, background:pctColor(s.marksPct), borderRadius:99, transition:'width .4s' }}/>
                          </div>
                        </div>

                        {/* Attendance bar */}
                        <div style={{ flex:1, minWidth:120 }}>
                          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                            <span style={{ fontSize:10.5, fontWeight:700, color:'rgba(255,255,255,0.3)', textTransform:'uppercase', letterSpacing:'.08em', fontFamily:"'DM Sans',sans-serif" }}>Attendance</span>
                            <span style={{ fontSize:12, fontWeight:800, color:pctColor(s.attPct), fontFamily:"'JetBrains Mono',monospace" }}>{s.attPct!=null?`${s.attPct}%`:'—'}</span>
                          </div>
                          <div style={{ height:5, borderRadius:99, background:'var(--bg-overlay)', overflow:'hidden' }}>
                            <div style={{ height:'100%', width:`${s.attPct??0}%`, background:pctColor(s.attPct), borderRadius:99, transition:'width .4s' }}/>
                          </div>
                        </div>

                        {/* Status badge */}
                        <div style={{ flexShrink:0, minWidth:80, textAlign:'right' }}>
                          <span style={{ display:'inline-flex', alignItems:'center', gap:5, fontSize:12, fontWeight:700, padding:'4px 11px', borderRadius:8,
                            background:pctBg(s.marksPct), color:pctColor(s.marksPct), border:`1px solid ${pctBorder(s.marksPct)}`,
                            fontFamily:"'DM Sans',sans-serif" }}>
                            {statusIcon(s.marksPct)} {statusLabel(s.marksPct)}
                          </span>
                        </div>

                        {/* Expand arrow */}
                        <div style={{ color:'var(--text-xmuted)', flexShrink:0 }}>
                          {isExp ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                        </div>
                      </div>

                      {/* Expanded subject breakdown */}
                      {isExp && (
                        <div style={{ padding:'0 20px 16px 76px', animation:'fadeIn .2s ease' }}>
                          <div style={{ padding:'14px 16px', borderRadius:12, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)' }}>
                            <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.25)', marginBottom:12, fontFamily:"'DM Sans',sans-serif" }}>
                              Subject-wise Breakdown
                            </div>
                            {subjectEntries.length === 0 ? (
                              <div style={{ fontSize:12.5, color:'var(--text-muted)' }}>No marks recorded for this period</div>
                            ) : (
                              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                                {subjectEntries.map(([subName, data], si) => {
                                  const subPct = data.max > 0 ? Math.round((data.obtained / data.max) * 100) : null;
                                  return (
                                    <div key={si} style={{ display:'flex', alignItems:'center', gap:12 }}>
                                      <div style={{ width:32, height:32, borderRadius:8, background:GRADS[si%GRADS.length].bg, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'JetBrains Mono',monospace", fontWeight:700, fontSize:10, color:'#fff', flexShrink:0 }}>
                                        {subName.slice(0,3).toUpperCase()}
                                      </div>
                                      <div style={{ minWidth:120, fontSize:13, fontWeight:600, color:'var(--text-secondary)', fontFamily:"'DM Sans',sans-serif" }}>{subName}</div>
                                      <div style={{ flex:1, display:'flex', alignItems:'center', gap:10 }}>
                                        <div style={{ flex:1, height:4, borderRadius:99, background:'var(--bg-overlay)', overflow:'hidden' }}>
                                          <div style={{ height:'100%', width:`${subPct??0}%`, background:pctColor(subPct), borderRadius:99 }}/>
                                        </div>
                                        <span style={{ fontSize:12, fontWeight:800, color:pctColor(subPct), fontFamily:"'JetBrains Mono',monospace", minWidth:40, textAlign:'right' }}>{subPct!=null?`${subPct}%`:'—'}</span>
                                        <span style={{ fontSize:11, color:'var(--text-muted)', fontFamily:"'JetBrains Mono',monospace", minWidth:70 }}>{data.obtained}/{data.max} pts</span>
                                        {subPct!=null && subPct<50 && <span style={{ fontSize:10, fontWeight:700, padding:'2px 7px', borderRadius:5, background:'rgba(239,68,68,0.12)', color:'#FCA5A5', border:'1px solid rgba(239,68,68,0.25)', fontFamily:"'DM Sans',sans-serif" }}>Needs Help</span>}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* Attendance summary */}
                            <div style={{ marginTop:14, paddingTop:12, borderTop:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', gap:12 }}>
                              <CheckCircle size={14} color={pctColor(s.attPct)}/>
                              <span style={{ fontSize:12.5, color:'var(--text-secondary)', fontFamily:"'DM Sans',sans-serif" }}>
                                Attendance: <strong style={{ color:pctColor(s.attPct) }}>{s.attPct!=null?`${s.attPct}%`:'No data'}</strong>
                                {s.attTotal > 0 && <span style={{ color:'var(--text-muted)' }}> ({s.attTotal} days recorded)</span>}
                              </span>
                              {s.attPct!=null && s.attPct<60 && <span style={{ fontSize:10, fontWeight:700, padding:'2px 7px', borderRadius:5, background:'rgba(239,68,68,0.12)', color:'#FCA5A5', border:'1px solid rgba(239,68,68,0.25)', fontFamily:"'DM Sans',sans-serif" }}>Low Attendance</span>}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {!selClass && (
        <div className="section-card">
          <div style={{ textAlign:'center', padding:'56px 0' }}>
            <BarChart3 size={44} color="var(--border-mid)" style={{ margin:'0 auto 14px', display:'block' }}/>
            <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'var(--text-muted)' }}>Select a class to view performance</p>
          </div>
        </div>
      )}
    </div>
  );
}