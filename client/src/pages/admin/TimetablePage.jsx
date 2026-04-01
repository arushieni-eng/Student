import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { Calendar, Plus, Save, Trash2, Clock, BookOpen, User, ChevronLeft, ChevronRight, Settings } from 'lucide-react';

const ALL_DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

const avatarGrads = [
  { bg:'linear-gradient(135deg,#4F46E5,#818CF8)', shadow:'rgba(79,70,229,0.5)',  ring:'rgba(129,140,248,0.3)' },
  { bg:'linear-gradient(135deg,#059669,#34D399)', shadow:'rgba(5,150,105,0.5)',  ring:'rgba(52,211,153,0.3)'  },
  { bg:'linear-gradient(135deg,#D97706,#FCD34D)', shadow:'rgba(217,119,6,0.5)',  ring:'rgba(252,211,77,0.3)'  },
  { bg:'linear-gradient(135deg,#DB2777,#F472B6)', shadow:'rgba(219,39,119,0.5)', ring:'rgba(244,114,182,0.3)' },
  { bg:'linear-gradient(135deg,#2563EB,#60A5FA)', shadow:'rgba(37,99,235,0.5)',  ring:'rgba(96,165,250,0.3)'  },
  { bg:'linear-gradient(135deg,#0D9488,#2DD4BF)', shadow:'rgba(13,148,136,0.5)', ring:'rgba(45,212,191,0.3)'  },
  { bg:'linear-gradient(135deg,#7C3AED,#A78BFA)', shadow:'rgba(124,58,237,0.5)', ring:'rgba(167,139,250,0.3)' },
];

const DAY_COLORS = {
  Monday:    { color:'#818CF8', bg:'rgba(129,140,248,0.1)', border:'rgba(129,140,248,0.25)' },
  Tuesday:   { color:'#34D399', bg:'rgba(52,211,153,0.1)',  border:'rgba(52,211,153,0.25)'  },
  Wednesday: { color:'#60A5FA', bg:'rgba(96,165,250,0.1)',  border:'rgba(96,165,250,0.25)'  },
  Thursday:  { color:'#F472B6', bg:'rgba(244,114,182,0.1)', border:'rgba(244,114,182,0.25)' },
  Friday:    { color:'#FCD34D', bg:'rgba(252,211,77,0.1)',  border:'rgba(252,211,77,0.25)'  },
  Saturday:  { color:'#2DD4BF', bg:'rgba(45,212,191,0.1)',  border:'rgba(45,212,191,0.25)'  },
};

const css = `
  .tt-input {
    width:100%; background:#1a1d2e; border:1px solid rgba(255,255,255,0.15);
    border-radius:8px; padding:7px 10px;
    font-family:'DM Sans',sans-serif; font-size:12px; color:#ffffff;
    outline:none; transition:all 0.2s; box-sizing:border-box;
    appearance:auto; -webkit-appearance:auto;
  }
  .tt-input:focus { background:#1e2235; border-color:var(--accent); box-shadow:0 0 0 2px rgba(139,92,246,0.15); }
  .tt-input::placeholder { color:rgba(255,255,255,0.3); }
  .tt-input option { background:#1a1d2e; color:#ffffff; padding:8px; }
  select.tt-input { color:#ffffff; cursor:pointer; }
  select.tt-input option { background:#1a1d2e; color:#ffffff; }
  input[type="time"].tt-input { color-scheme: dark; }
  .tt-period-row {
    display:grid; grid-template-columns:36px 1fr 1fr 1fr 1fr 80px 32px;
    gap:8px; align-items:start; padding:8px 12px;
    border-radius:10px; border:1px solid rgba(255,255,255,0.06);
    background:rgba(255,255,255,0.02); transition:background .15s;
  }
  .tt-period-row:hover { background:rgba(255,255,255,0.04); }
  .tt-period-num {
    width:28px; height:28px; border-radius:8px; display:flex; align-items:center; justify-content:center;
    font-family:'JetBrains Mono',monospace; font-weight:700; font-size:12px;
    background:rgba(255,255,255,0.07); color:rgba(255,255,255,0.5);
  }
`;

function makePeriods(count, duration = 45, startHour = 8, startMin = 0) {
  const periods = [];
  let cur = startHour * 60 + startMin;
  for (let i = 0; i < count; i++) {
    const sh = Math.floor(cur / 60), sm = cur % 60;
    const eh = Math.floor((cur + duration) / 60), em = (cur + duration) % 60;
    periods.push({
      periodNumber: i + 1,
      startTime: `${String(sh).padStart(2,'0')}:${String(sm).padStart(2,'0')}`,
      endTime:   `${String(eh).padStart(2,'0')}:${String(em).padStart(2,'0')}`,
      subject: '', teacher: '', room: '',
    });
    cur += duration + 5;
  }
  return periods;
}

function makeSchedule(days, count, duration) {
  return days.map(day => ({ day, periods: makePeriods(count, duration) }));
}

export default function TimetablePage() {
  const { workingDays, periodsPerDay, periodDuration, sessionName } = useSettings();

  // Derive active days list from settings (preserve order, filter by workingDays)
  const safeWorkingDays = Array.isArray(workingDays) && workingDays.length > 0
    ? workingDays
    : ['Monday','Tuesday','Wednesday','Thursday','Friday'];
  const DAYS = ALL_DAYS.filter(d => safeWorkingDays.includes(d));

  const [classes,    setClasses]    = useState([]);
  const [subjects,   setSubjects]   = useState([]);
  const [teachers,   setTeachers]   = useState([]);
  const [timetables, setTimetables] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [saving,     setSaving]     = useState(false);
  const [msg,        setMsg]        = useState(null);
  const [search,     setSearch]     = useState('');

  // Editor state
  const [editorOpen,  setEditorOpen]  = useState(false);
  const [selClass,    setSelClass]    = useState('');
  const [selYear,     setSelYear]     = useState('');
  const [schedule,    setSchedule]    = useState([]);
  const [activeDay,   setActiveDay]   = useState('');
  const [periodCount, setPeriodCount] = useState(8);

  // Keep periodCount + selYear in sync with settings whenever they change
  useEffect(() => {
    if (periodsPerDay) setPeriodCount(periodsPerDay);
  }, [periodsPerDay]);

  useEffect(() => {
    if (sessionName && !selYear) setSelYear(sessionName);
    else if (sessionName && selYear === '') setSelYear(sessionName);
  }, [sessionName]);

  useEffect(() => {
    Promise.all([
      api.get('/classes'),
      api.get('/subjects'),
      api.get('/teachers'),
      api.get('/timetable'),
    ]).then(([c,s,t,tt]) => {
      setClasses(c.data.data||[]);
      setSubjects(s.data.data||[]);
      setTeachers(t.data.data||[]);
      setTimetables(tt.data.data||[]);
    }).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  const fetchTimetables = async () => {
    try { const r = await api.get('/timetable'); setTimetables(r.data.data||[]); } catch {}
  };

  const openNew = () => {
    const cnt = periodsPerDay || 8;
    const dur = periodDuration || 45;
    setSelClass('');
    setSelYear(sessionName || `${new Date().getFullYear()}-${new Date().getFullYear()+1}`);
    setSchedule(makeSchedule(DAYS, cnt, dur));
    setActiveDay(DAYS[0] || 'Monday');
    setPeriodCount(cnt);
    setMsg(null); setEditorOpen(true);
  };

  const openEdit = async (tt) => {
    setSelClass(tt.class?._id || tt.class);
    setSelYear(tt.academicYear);
    const maxP = Math.max(...(tt.days||[]).flatMap(d=>d.periods||[]).map(p=>p.periodNumber||1), periodsPerDay || 8);
    setPeriodCount(maxP);
    const dur = periodDuration || 45;
    // Build schedule for ALL working days (so new days picked up from settings appear)
    const built = DAYS.map(day => {
      const found = tt.days?.find(d=>d.day===day);
      const periods = Array.from({length:maxP},(_,i)=>{
        const existing = found?.periods?.find(p=>p.periodNumber===i+1);
        if (existing) return existing;
        // Auto-fill times from settings for missing periods
        const sh = 8*60 + i*(dur+5);
        const eh = sh + dur;
        return {
          periodNumber:i+1,
          startTime:`${String(Math.floor(sh/60)).padStart(2,'0')}:${String(sh%60).padStart(2,'0')}`,
          endTime:`${String(Math.floor(eh/60)).padStart(2,'0')}:${String(eh%60).padStart(2,'0')}`,
          subject:'', teacher:'', room:''
        };
      });
      return { day, periods };
    });
    setSchedule(built); setActiveDay(DAYS[0] || 'Monday'); setMsg(null); setEditorOpen(true);
  };

  // Helper: parse "HH:MM" to total minutes
  const toMins = (t) => {
    if (!t) return null;
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };
  // Helper: total minutes to "HH:MM"
  const toTime = (mins) => {
    const h = Math.floor(mins / 60), m = mins % 60;
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
  };

  const updatePeriod = (day, periodIdx, field, value) => {
    setSchedule(prev => prev.map(d => {
      if (d.day !== day) return d;

      const dur = periodDuration || 45;
      let periods = d.periods.map((p, i) => i === periodIdx ? { ...p, [field]: value } : p);

      // When startTime of period 0 changes → recalculate ALL periods' start+end
      if (field === 'startTime' && periodIdx === 0 && value) {
        const startMins = toMins(value);
        if (startMins !== null) {
          periods = periods.map((p, i) => {
            const s = startMins + i * (dur + 5);
            return { ...p, startTime: toTime(s), endTime: toTime(s + dur) };
          });
        }
      }
      // When startTime of any OTHER period changes → recalculate that period's endTime
      // AND cascade all subsequent periods to follow on
      else if (field === 'startTime' && value) {
        const startMins = toMins(value);
        if (startMins !== null) {
          periods = periods.map((p, i) => {
            if (i < periodIdx) return p;
            const s = startMins + (i - periodIdx) * (dur + 5);
            return { ...p, startTime: toTime(s), endTime: toTime(s + dur) };
          });
        }
      }

      return { ...d, periods };
    }));
  };

  const changePeriodCount = (count) => {
    const n = Math.max(1, Math.min(12, count));
    const dur = periodDuration || 45;
    setPeriodCount(n);
    setSchedule(prev => prev.map(d => {
      const periods = Array.from({length:n},(_,i)=>{
        const existing = d.periods[i];
        if (existing) return existing;
        // Auto-generate times for new periods
        const sh = 8*60 + i*(dur+5);
        const eh = sh + dur;
        return {
          periodNumber:i+1,
          startTime:`${String(Math.floor(sh/60)).padStart(2,'0')}:${String(sh%60).padStart(2,'0')}`,
          endTime:`${String(Math.floor(eh/60)).padStart(2,'0')}:${String(eh%60).padStart(2,'0')}`,
          subject:'', teacher:'', room:''
        };
      });
      return { ...d, periods };
    }));
  };

  // Copy current day's schedule to all other days
  const copyToAllDays = () => {
    const source = schedule.find(d => d.day === activeDay);
    if (!source) return;
    if (!window.confirm(`Copy ${activeDay}'s schedule to all other days? This will overwrite existing periods.`)) return;
    setSchedule(prev => prev.map(d =>
      d.day === activeDay ? d : {
        ...d,
        periods: source.periods.map(p => ({ ...p }))
      }
    ));
  };

  // Copy to working days (from settings)
  const copyToWeekdays = () => {
    const source = schedule.find(d => d.day === activeDay);
    if (!source) return;
    if (!window.confirm(`Copy ${activeDay}'s schedule to all working days? This will overwrite existing periods.`)) return;
    setSchedule(prev => prev.map(d =>
      !safeWorkingDays.includes(d.day) || d.day === activeDay ? d : {
        ...d,
        periods: source.periods.map(p => ({ ...p }))
      }
    ));
  };

  const handleSave = async () => {
    if (!selClass) { setMsg({ ok:false, text:'Please select a class' }); return; }
    setSaving(true); setMsg(null);
    try {
      await api.post('/timetable', { classId:selClass, academicYear:selYear, days:schedule });
      setMsg({ ok:true, text:'Timetable saved successfully!' });
      fetchTimetables();
    } catch (err) { setMsg({ ok:false, text:err.response?.data?.message||'Failed to save' }); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this timetable?')) return;
    try { await api.delete(`/timetable/${id}`); fetchTimetables(); } catch {}
  };

  const filtered = timetables.filter(tt =>
    tt.className?.toLowerCase().includes(search.toLowerCase()) ||
    tt.academicYear?.includes(search)
  );

  const selClassObj = classes.find(c=>c._id===selClass);
  const activeDayData = schedule.find(d=>d.day===activeDay);
  const dayIdx = DAYS.indexOf(activeDay);

  return (
    <>
      <style>{css}</style>

      {editorOpen ? (
        /* ══════════ EDITOR VIEW ══════════ */
        <div>
          {/* Header */}
          <div className="page-header">
            <div>
              <div className="page-breadcrumb" style={{display:'flex',alignItems:'center',gap:6}}>
                <button onClick={()=>setEditorOpen(false)} style={{background:'none',border:'none',cursor:'pointer',color:'rgba(255,255,255,0.4)',display:'flex',alignItems:'center',gap:4,fontSize:11,fontWeight:600,fontFamily:"'DM Sans',sans-serif",padding:0,letterSpacing:'0.08em',textTransform:'uppercase'}}>
                  <ChevronLeft size={13}/> Back
                </button>
                <span style={{color:'rgba(255,255,255,0.2)'}}>·</span>
                <Calendar size={13}/> Timetable Editor
              </div>
              <h1 className="page-title">{selClassObj ? `${selClassObj.name} – ${selClassObj.section}` : 'New Timetable'}</h1>
              <p className="page-subtitle">{selYear} · {periodCount} periods/day · {periodDuration} min each</p>
            </div>
            <button className="btn-accent" onClick={handleSave} disabled={saving} style={{display:'flex',alignItems:'center',gap:8}}>
              {saving
                ? <><svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" style={{animation:'spin .7s linear infinite'}}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Saving…</>
                : <><Save size={15}/>Save Timetable</>}
            </button>
          </div>

          {/* Message */}
          {msg && (
            <div style={{display:'flex',alignItems:'center',gap:10,padding:'12px 16px',borderRadius:'var(--r-md)',marginBottom:16,fontSize:13.5,fontWeight:500,
              background:msg.ok?'var(--green-soft)':'var(--red-soft)',
              color:msg.ok?'var(--green-text)':'var(--red-text)',
              border:`1px solid ${msg.ok?'rgba(16,185,129,.25)':'rgba(239,68,68,.25)'}`}}>
              {msg.ok ? '✅' : '❌'} {msg.text}
            </div>
          )}

          {/* Config bar */}
          <div className="section-card" style={{marginBottom:20,padding:'20px 24px'}}>
            {/* Settings-sync notice */}
            <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:16,padding:'9px 14px',borderRadius:9,background:'rgba(139,92,246,0.07)',border:'1px solid rgba(139,92,246,0.2)'}}>
              <Settings size={13} color="#A78BFA"/>
              <span style={{fontSize:12,color:'rgba(167,139,250,0.9)',fontFamily:"'DM Sans',sans-serif",fontWeight:500}}>
                Auto-synced from System Settings — <strong>{periodDuration} min</strong> periods · <strong>{periodsPerDay}</strong> per day · Working days: <strong>{safeWorkingDays.join(', ')}</strong>
              </span>
            </div>
            <div style={{display:'flex',flexWrap:'wrap',gap:16,alignItems:'flex-end'}}>
              <div>
                <label style={{display:'block',fontSize:10.5,fontWeight:700,letterSpacing:'0.1em',textTransform:'uppercase',color:'rgba(255,255,255,0.3)',marginBottom:6,fontFamily:"'DM Sans',sans-serif"}}>Class</label>
                <select className="input" value={selClass} onChange={e=>setSelClass(e.target.value)} style={{minWidth:200}}>
                  <option value="">— Select class —</option>
                  {classes.map(c=><option key={c._id} value={c._id}>{c.name} – {c.section} · Grade {c.grade}</option>)}
                </select>
              </div>
              <div>
                <label style={{display:'block',fontSize:10.5,fontWeight:700,letterSpacing:'0.1em',textTransform:'uppercase',color:'rgba(255,255,255,0.3)',marginBottom:6,fontFamily:"'DM Sans',sans-serif"}}>Academic Year</label>
                <input className="input" value={selYear} onChange={e=>setSelYear(e.target.value)} placeholder="2025-2026" style={{width:140}}/>
              </div>
              <div>
                <label style={{display:'block',fontSize:10.5,fontWeight:700,letterSpacing:'0.1em',textTransform:'uppercase',color:'rgba(255,255,255,0.3)',marginBottom:6,fontFamily:"'DM Sans',sans-serif"}}>Periods Per Day</label>
                <div style={{display:'flex',alignItems:'center',gap:8}}>
                  <button onClick={()=>changePeriodCount(periodCount-1)} style={{width:32,height:36,borderRadius:8,border:'1px solid var(--border-mid)',background:'var(--bg-overlay)',color:'var(--text-secondary)',cursor:'pointer',fontSize:16,display:'flex',alignItems:'center',justifyContent:'center'}}>−</button>
                  <span style={{fontSize:16,fontWeight:800,color:'var(--text-primary)',fontFamily:"'Bricolage Grotesque',sans-serif",minWidth:28,textAlign:'center'}}>{periodCount}</span>
                  <button onClick={()=>changePeriodCount(periodCount+1)} style={{width:32,height:36,borderRadius:8,border:'1px solid var(--border-mid)',background:'var(--bg-overlay)',color:'var(--text-secondary)',cursor:'pointer',fontSize:16,display:'flex',alignItems:'center',justifyContent:'center'}}>+</button>
                </div>
              </div>
            </div>
          </div>

          {/* Day tabs */}
          <div style={{display:'flex',gap:4,marginBottom:20,flexWrap:'wrap'}}>
            {DAYS.map((day,i) => {
              const dc = DAY_COLORS[day];
              const filled = schedule.find(d=>d.day===day)?.periods?.filter(p=>p.subject).length||0;
              return (
                <button key={day} onClick={()=>setActiveDay(day)}
                  style={{padding:'8px 16px',borderRadius:10,border:`1.5px solid ${activeDay===day?dc.border:'var(--border-soft)'}`,
                    background:activeDay===day?dc.bg:'var(--bg-overlay)',
                    color:activeDay===day?dc.color:'var(--text-muted)',
                    cursor:'pointer',transition:'all .15s',fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:600,
                    display:'flex',alignItems:'center',gap:7}}>
                  {day}
                  {filled>0 && <span style={{fontSize:10,fontWeight:700,padding:'1px 6px',borderRadius:4,background:activeDay===day?dc.border:'rgba(255,255,255,0.08)',color:activeDay===day?dc.color:'rgba(255,255,255,0.3)'}}>{filled}</span>}
                </button>
              );
            })}
          </div>

          {/* Period editor */}
          <div className="section-card">
            <div style={{padding:'16px 20px',borderBottom:'1px solid var(--border-soft)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
              <div style={{display:'flex',alignItems:'center',gap:10}}>
                {(() => { const dc=DAY_COLORS[activeDay]; return (
                  <div style={{width:36,height:36,borderRadius:10,background:dc.bg,border:`1px solid ${dc.border}`,display:'flex',alignItems:'center',justifyContent:'center'}}>
                    <Calendar size={16} color={dc.color}/>
                  </div>
                );})()} 
                <div>
                  <div style={{fontSize:14,fontWeight:700,color:'var(--text-primary)',fontFamily:"'Bricolage Grotesque',sans-serif"}}>{activeDay}</div>
                  <div style={{fontSize:11.5,color:'var(--text-muted)',fontFamily:"'DM Sans',sans-serif"}}>{periodCount} periods</div>
                </div>
              </div>
              <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
                <button onClick={copyToWeekdays}
                  style={{padding:'7px 13px',borderRadius:8,border:'1px solid rgba(245,158,11,0.35)',background:'rgba(245,158,11,0.08)',color:'#FCD34D',cursor:'pointer',fontSize:11.5,fontWeight:600,fontFamily:"'DM Sans',sans-serif",whiteSpace:'nowrap',display:'flex',alignItems:'center',gap:5}}>
                  <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                  Mon–Fri
                </button>
                <button onClick={copyToAllDays}
                  style={{padding:'7px 13px',borderRadius:8,border:'1px solid rgba(129,140,248,0.35)',background:'rgba(129,140,248,0.08)',color:'#818CF8',cursor:'pointer',fontSize:11.5,fontWeight:600,fontFamily:"'DM Sans',sans-serif",whiteSpace:'nowrap',display:'flex',alignItems:'center',gap:5}}>
                  <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                  All Days
                </button>
                <div style={{width:1,height:22,background:'var(--border-soft)'}}/>
                <button onClick={()=>setActiveDay(DAYS[Math.max(0,dayIdx-1)])} disabled={dayIdx===0}
                  style={{width:32,height:32,borderRadius:8,border:'1px solid var(--border-mid)',background:'var(--bg-overlay)',color:dayIdx===0?'var(--text-xmuted)':'var(--text-secondary)',cursor:dayIdx===0?'not-allowed':'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
                  <ChevronLeft size={15}/>
                </button>
                <button onClick={()=>setActiveDay(DAYS[Math.min(DAYS.length-1,dayIdx+1)])} disabled={dayIdx===DAYS.length-1}
                  style={{width:32,height:32,borderRadius:8,border:'1px solid var(--border-mid)',background:'var(--bg-overlay)',color:dayIdx===DAYS.length-1?'var(--text-xmuted)':'var(--text-secondary)',cursor:dayIdx===DAYS.length-1?'not-allowed':'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
                  <ChevronRight size={15}/>
                </button>
              </div>
            </div>

            <div style={{padding:'16px 20px'}}>
              {/* Auto-fill instruction banner */}
              <div style={{display:'flex',alignItems:'center',gap:10,padding:'10px 14px',borderRadius:10,marginBottom:14,background:'rgba(139,92,246,0.07)',border:'1px solid rgba(139,92,246,0.2)'}}>
                <div style={{width:28,height:28,borderRadius:8,background:'rgba(139,92,246,0.15)',border:'1px solid rgba(139,92,246,0.3)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                  <Clock size={13} color="#A78BFA"/>
                </div>
                <div style={{fontSize:12,color:'rgba(167,139,250,0.9)',fontFamily:"'DM Sans',sans-serif",fontWeight:500,lineHeight:1.5}}>
                  <strong style={{color:'#C4B5FD'}}>⚡ Smart Auto-Fill:</strong> Set Period 1's start time → all {periodCount} periods auto-calculate ({periodDuration} min each + 5 min break). Changing any period's start cascades the rest below it.
                </div>
              </div>

              {/* Column headers */}
              <div style={{display:'grid',gridTemplateColumns:'36px 1fr 1fr 1fr 1fr 80px 32px',gap:8,padding:'0 4px',marginBottom:6}}>
                {[
                  { label:'#',          color:'rgba(255,255,255,0.2)' },
                  { label:'Start Time', color:'rgba(255,255,255,0.3)', badge:null },
                  { label:'End Time',   color:'#A78BFA',               badge:'AUTO' },
                  { label:'Subject',    color:'rgba(255,255,255,0.3)' },
                  { label:'Teacher',    color:'rgba(255,255,255,0.3)' },
                  { label:'Room',       color:'rgba(255,255,255,0.3)' },
                  { label:'',           color:'' },
                ].map((h,i)=>(
                  <div key={i} style={{display:'flex',alignItems:'center',gap:5}}>
                    <span style={{fontSize:10,fontWeight:700,letterSpacing:'0.08em',textTransform:'uppercase',color:h.color,fontFamily:"'DM Sans',sans-serif"}}>{h.label}</span>
                    {h.badge && (
                      <span style={{fontSize:8.5,fontWeight:800,padding:'1px 5px',borderRadius:4,background:'rgba(139,92,246,0.2)',color:'#C4B5FD',border:'1px solid rgba(139,92,246,0.35)',letterSpacing:'0.06em',fontFamily:"'DM Sans',sans-serif"}}>
                        {h.badge}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div style={{display:'flex',flexDirection:'column',gap:6}}>
                {activeDayData?.periods?.map((period, i) => (
                  <div key={i} className="tt-period-row" style={{
                    display:'grid', gridTemplateColumns:'36px 1fr 1fr 1fr 1fr 80px 32px',
                    border: i===0 ? '1px solid rgba(139,92,246,0.25)' : '1px solid rgba(255,255,255,0.06)',
                    background: i===0 ? 'rgba(139,92,246,0.05)' : 'rgba(255,255,255,0.02)',
                  }}>
                    {/* Period number */}
                    <div className="tt-period-num" style={{background: i===0 ? 'rgba(139,92,246,0.2)' : undefined, color: i===0 ? '#C4B5FD' : undefined}}>{i+1}</div>

                    {/* START TIME — period 1 has ⚡ badge */}
                    <div style={{position:'relative',display:'flex',flexDirection:'column',gap:3}}>
                      <input className="tt-input" type="time" value={period.startTime}
                        onChange={e=>updatePeriod(activeDay,i,'startTime',e.target.value)}
                      />
                      {i===0 && (
                        <span style={{display:'inline-flex',alignItems:'center',gap:3,fontSize:9,fontWeight:800,color:'#A78BFA',fontFamily:"'DM Sans',sans-serif",letterSpacing:'0.06em',paddingLeft:2}}>
                          <svg width={8} height={8} viewBox="0 0 24 24" fill="#A78BFA"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                          SET TO AUTO-FILL ALL
                        </span>
                      )}
                    </div>

                    {/* END TIME — always auto, show badge below */}
                    <div style={{display:'flex',flexDirection:'column',gap:3}}>
                      <div style={{position:'relative'}}>
                        <input className="tt-input" type="time" value={period.endTime} readOnly
                          style={{background:'rgba(139,92,246,0.06)',border:'1px solid rgba(139,92,246,0.2)',color:'#C4B5FD',cursor:'default'}}
                        />
                      </div>
                      <span style={{display:'inline-flex',alignItems:'center',gap:3,fontSize:9,fontWeight:800,color:'#A78BFA',fontFamily:"'DM Sans',sans-serif",letterSpacing:'0.06em',paddingLeft:2}}>
                        <svg width={8} height={8} viewBox="0 0 24 24" fill="none" stroke="#A78BFA" strokeWidth={2.5} strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                        AUTO CALC
                      </span>
                    </div>

                    <select className="tt-input" value={period.subject}
                      onChange={e=>updatePeriod(activeDay,i,'subject',e.target.value)}>
                      <option value="">— Subject —</option>
                      {subjects.map(s=><option key={s._id} value={s.name}>{s.name}</option>)}
                    </select>
                    <select className="tt-input" value={period.teacher}
                      onChange={e=>updatePeriod(activeDay,i,'teacher',e.target.value)}>
                      <option value="">— Teacher —</option>
                      {teachers.map(t=><option key={t._id} value={t.user?.name||t.name}>{t.user?.name||t.name}</option>)}
                    </select>
                    <input className="tt-input" placeholder="Room" value={period.room}
                      onChange={e=>updatePeriod(activeDay,i,'room',e.target.value)}/>
                    <button onClick={()=>updatePeriod(activeDay,i,'subject','') || updatePeriod(activeDay,i,'teacher','') || updatePeriod(activeDay,i,'room','')}
                      style={{width:28,height:28,borderRadius:7,border:'1px solid rgba(239,68,68,0.2)',background:'rgba(239,68,68,0.06)',color:'rgba(248,113,113,0.7)',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',transition:'all .15s',flexShrink:0}}
                      onMouseEnter={e=>{e.currentTarget.style.background='rgba(239,68,68,0.15)';e.currentTarget.style.color='#FCA5A5';}}
                      onMouseLeave={e=>{e.currentTarget.style.background='rgba(239,68,68,0.06)';e.currentTarget.style.color='rgba(248,113,113,0.7)';}}>
                      <Trash2 size={11}/>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      ) : (
        /* ══════════ LIST VIEW ══════════ */
        <div>
          <div className="page-header">
            <div>
              <div className="page-breadcrumb" style={{display:'flex',alignItems:'center',gap:6}}>
                <Calendar size={14}/> Admin · Timetable
              </div>
              <h1 className="page-title">Timetable Management</h1>
              <p className="page-subtitle">{timetables.length} schedules created</p>
            </div>
            <button className="btn-accent" onClick={openNew} style={{display:'flex',alignItems:'center',gap:8}}>
              <Plus size={15}/> Create Timetable
            </button>
          </div>

          <div className="section-card">
            <div className="toolbar">
              <div className="search-wrap">
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" style={{color:'var(--text-muted)',flexShrink:0}}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input placeholder="Search by class or year…" value={search} onChange={e=>setSearch(e.target.value)}/>
              </div>
              <span className="result-count">{filtered.length} found</span>
            </div>

            {loading ? (
              <div style={{display:'flex',alignItems:'center',justifyContent:'center',padding:'52px 0',gap:12}}>
                <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinecap="round" style={{animation:'spin 0.8s linear infinite'}}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                <span style={{fontSize:13,color:'var(--text-muted)'}}>Loading timetables…</span>
              </div>
            ) : filtered.length === 0 ? (
              <div style={{textAlign:'center',padding:'56px 0'}}>
                <Calendar size={44} color="var(--border-mid)" style={{margin:'0 auto 14px',display:'block'}}/>
                <p style={{fontFamily:"'Bricolage Grotesque',sans-serif",fontSize:14,fontWeight:700,color:'var(--text-muted)'}}>No timetables yet</p>
                <p style={{fontSize:12,color:'var(--text-xmuted)',marginTop:5}}>{search?'Try a different search':'Click "Create Timetable" to get started'}</p>
              </div>
            ) : (
              <div style={{overflowX:'auto'}}>
                <table className="data-table">
                  <thead>
                    <tr>{['Class','Academic Year','Days','Total Periods','Last Updated','Actions'].map(h=><th key={h}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {filtered.map((tt,i) => {
                      const av = avatarGrads[i%avatarGrads.length];
                      const totalPeriods = (tt.days||[]).reduce((sum,d)=>(d.periods||[]).filter(p=>p.subject).length+sum,0);
                      const daysWithData = (tt.days||[]).filter(d=>(d.periods||[]).some(p=>p.subject)).length;
                      return (
                        <tr key={tt._id}>
                          <td style={{minWidth:200}}>
                            <div style={{display:'flex',alignItems:'center',gap:12}}>
                              <div style={{position:'relative',flexShrink:0}}>
                                <div style={{position:'absolute',inset:-3,borderRadius:13,background:av.bg,opacity:.2,filter:'blur(5px)',zIndex:0}}/>
                                <div style={{position:'relative',zIndex:1,width:42,height:42,borderRadius:12,background:av.bg,boxShadow:`0 6px 18px ${av.shadow}`,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:"'Bricolage Grotesque',sans-serif",fontWeight:800,fontSize:14,color:'#fff',border:`1.5px solid ${av.ring}`}}>
                                  {tt.className?.slice(0,2).toUpperCase()||'TT'}
                                </div>
                              </div>
                              <div>
                                <div style={{fontWeight:700,fontSize:14,color:'var(--text-primary)',letterSpacing:'-.02em'}}>{tt.className||'Unknown Class'}</div>
                                <div style={{fontSize:11.5,color:'var(--text-xmuted)',marginTop:2,fontFamily:"'DM Sans',sans-serif"}}>Grade {tt.class?.grade||'—'}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span style={{fontSize:12,fontWeight:700,padding:'4px 10px',borderRadius:8,background:'rgba(255,255,255,0.05)',color:'rgba(255,255,255,0.5)',border:'1px solid rgba(255,255,255,0.08)',fontFamily:"'JetBrains Mono',monospace"}}>
                              {tt.academicYear}
                            </span>
                          </td>
                          <td>
                            <div style={{display:'flex',gap:4,flexWrap:'wrap'}}>
                              {(tt.days||[]).filter(d=>(d.periods||[]).some(p=>p.subject)).map(d=>{
                                const dc=DAY_COLORS[d.day]||{color:'rgba(255,255,255,0.4)',bg:'rgba(255,255,255,0.05)',border:'rgba(255,255,255,0.1)'};
                                return <span key={d.day} style={{fontSize:10,fontWeight:700,padding:'2px 7px',borderRadius:5,background:dc.bg,color:dc.color,border:`1px solid ${dc.border}`,fontFamily:"'DM Sans',sans-serif"}}>{d.day.slice(0,3)}</span>;
                              })}
                              {daysWithData===0 && <span style={{fontSize:11,color:'var(--text-xmuted)'}}>No periods set</span>}
                            </div>
                          </td>
                          <td style={{textAlign:'center',fontWeight:700,color:'var(--text-primary)',fontFamily:"'JetBrains Mono',monospace"}}>{totalPeriods}</td>
                          <td style={{fontSize:12,color:'var(--text-muted)',fontFamily:"'JetBrains Mono',monospace"}}>
                            {new Date(tt.updatedAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'2-digit'})}
                          </td>
                          <td>
                            <div style={{display:'flex',gap:6}}>
                              <button onClick={()=>openEdit(tt)}
                                style={{padding:'6px 14px',fontSize:11.5,fontWeight:600,borderRadius:8,border:'1px solid var(--border-mid)',background:'var(--bg-overlay)',color:'var(--text-secondary)',cursor:'pointer',transition:'all 140ms',fontFamily:"'DM Sans',sans-serif"}}
                                onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--accent)';e.currentTarget.style.color='var(--accent-text)';e.currentTarget.style.background='var(--accent-soft)';}}
                                onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border-mid)';e.currentTarget.style.color='var(--text-secondary)';e.currentTarget.style.background='var(--bg-overlay)';}}>
                                Edit
                              </button>
                              <button onClick={()=>handleDelete(tt._id)}
                                style={{padding:'6px 14px',fontSize:11.5,fontWeight:600,borderRadius:8,border:'1px solid rgba(239,68,68,0.2)',background:'rgba(239,68,68,0.06)',color:'rgba(248,113,113,0.8)',cursor:'pointer',transition:'all 140ms',fontFamily:"'DM Sans',sans-serif"}}
                                onMouseEnter={e=>{e.currentTarget.style.background='rgba(239,68,68,0.15)';e.currentTarget.style.color='#FCA5A5';}}
                                onMouseLeave={e=>{e.currentTarget.style.background='rgba(239,68,68,0.06)';e.currentTarget.style.color='rgba(248,113,113,0.8)';}}>
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}