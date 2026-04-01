import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { Calendar, Clock, BookOpen, User, DoorOpen } from 'lucide-react';

const ALL_DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

const DAY_COLORS = {
  Monday:    { color:'#818CF8', bg:'rgba(129,140,248,0.1)', border:'rgba(129,140,248,0.25)', grad:'linear-gradient(135deg,#4F46E5,#818CF8)' },
  Tuesday:   { color:'#34D399', bg:'rgba(52,211,153,0.1)',  border:'rgba(52,211,153,0.25)',  grad:'linear-gradient(135deg,#059669,#34D399)' },
  Wednesday: { color:'#60A5FA', bg:'rgba(96,165,250,0.1)',  border:'rgba(96,165,250,0.25)',  grad:'linear-gradient(135deg,#2563EB,#60A5FA)' },
  Thursday:  { color:'#F472B6', bg:'rgba(244,114,182,0.1)', border:'rgba(244,114,182,0.25)', grad:'linear-gradient(135deg,#DB2777,#F472B6)' },
  Friday:    { color:'#FCD34D', bg:'rgba(252,211,77,0.1)',  border:'rgba(252,211,77,0.25)',  grad:'linear-gradient(135deg,#D97706,#FCD34D)' },
  Saturday:  { color:'#2DD4BF', bg:'rgba(45,212,191,0.1)',  border:'rgba(45,212,191,0.25)',  grad:'linear-gradient(135deg,#0D9488,#2DD4BF)' },
};

const SUBJECT_COLORS = [
  { color:'#818CF8', bg:'rgba(129,140,248,0.12)', border:'rgba(129,140,248,0.3)' },
  { color:'#34D399', bg:'rgba(52,211,153,0.12)',  border:'rgba(52,211,153,0.3)'  },
  { color:'#60A5FA', bg:'rgba(96,165,250,0.12)',  border:'rgba(96,165,250,0.3)'  },
  { color:'#F472B6', bg:'rgba(244,114,182,0.12)', border:'rgba(244,114,182,0.3)' },
  { color:'#FCD34D', bg:'rgba(252,211,77,0.12)',  border:'rgba(252,211,77,0.3)'  },
  { color:'#2DD4BF', bg:'rgba(45,212,191,0.12)',  border:'rgba(45,212,191,0.3)'  },
];

const todayName = () => new Date().toLocaleDateString('en-IN', { weekday:'long' });

export default function TeacherTimetablePage() {
  const { workingDays, periodDuration } = useSettings();
  const safeWorkingDays = Array.isArray(workingDays) && workingDays.length > 0
    ? workingDays
    : ['Monday','Tuesday','Wednesday','Thursday','Friday'];
  const DAYS = ALL_DAYS.filter(d => safeWorkingDays.includes(d));

  const [timetables,   setTimetables]   = useState([]);
  const [teacherProf,  setTeacherProf]  = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [activeDay,    setActiveDay]    = useState(todayName());
  const [selClass,     setSelClass]     = useState('all');

  useEffect(() => {
    Promise.all([
      api.get('/teachers/me').catch(() => ({ data:{ data:null } })),
      api.get('/timetable').catch(() => ({ data:{ data:[] } })),
    ]).then(([tp, tt]) => {
      const prof = tp.data.data;
      setTeacherProf(prof);

      const allTimetables = tt.data.data || [];

      // Filter timetables to only assigned classes
      if (prof?.assignedClasses?.length) {
        const normalize = str => str.toLowerCase().trim().replace(/\s*-\s*/g, '-');
        const assigned  = prof.assignedClasses.map(normalize);
        const filtered  = allTimetables.filter(t => {
          const cn = normalize(t.className || '');
          return assigned.some(a => cn.includes(a) || a.includes(cn));
        });
        setTimetables(filtered);
        if (filtered.length > 0) setSelClass(filtered[0]._id);
      } else {
        setTimetables(allTimetables);
        if (allTimetables.length > 0) setSelClass(allTimetables[0]._id);
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  // Make sure activeDay is valid — fall back to first working day
  useEffect(() => {
    if (DAYS.length && !DAYS.includes(activeDay)) setActiveDay(DAYS[0]);
  }, [activeDay, DAYS.join(',')]);

  const selectedTimetable = selClass === 'all' ? null : timetables.find(t => t._id === selClass);
  const activeDayData     = selectedTimetable?.days?.find(d => d.day === activeDay);
  const filledPeriods     = (activeDayData?.periods || []).filter(p => p.subject);
  const today             = todayName();

  // Build subject color map
  const subjectColors = {};
  let colorIdx = 0;
  timetables.forEach(t => {
    (t.days || []).forEach(d => {
      (d.periods || []).forEach(p => {
        if (p.subject && !subjectColors[p.subject]) {
          subjectColors[p.subject] = SUBJECT_COLORS[colorIdx % SUBJECT_COLORS.length];
          colorIdx++;
        }
      });
    });
  });

  // Count my periods per day across all timetables
  const myName = teacherProf?.user?.name || '';
  const myPeriodsByDay = DAYS.reduce((acc, day) => {
    acc[day] = timetables.reduce((sum, t) => {
      const d = t.days?.find(dd => dd.day === day);
      return sum + (d?.periods?.filter(p => p.teacher === myName && p.subject)?.length || 0);
    }, 0);
    return acc;
  }, {});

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
            <Calendar size={14}/> Teacher · Timetable
          </div>
          <h1 className="page-title">My Timetable</h1>
          <p className="page-subtitle">
            {timetables.length} class{timetables.length !== 1 ? 'es' : ''} assigned · Today is <strong style={{ color:'var(--accent-text)' }}>{today}</strong>
          </p>
        </div>
      </div>

      {timetables.length === 0 ? (
        <div className="section-card">
          <div style={{ textAlign:'center', padding:'60px 20px' }}>
            <Calendar size={44} color="var(--border-mid)" style={{ margin:'0 auto 14px', display:'block' }}/>
            <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'var(--text-muted)' }}>No timetable assigned yet</p>
            <p style={{ fontSize:12, color:'var(--text-xmuted)', marginTop:5 }}>Ask your admin to create and assign a timetable for your classes</p>
          </div>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:14, marginBottom:22 }}>
            {[
              { label:'My Classes',    val:timetables.length,                                    color:'#818CF8', bg:'rgba(129,140,248,0.1)', border:'rgba(129,140,248,0.2)', icon:<Calendar size={17}/> },
              { label:"Today's Periods", val:myPeriodsByDay[today]||filledPeriods.length||0,    color:'#34D399', bg:'rgba(52,211,153,0.1)',  border:'rgba(52,211,153,0.2)',  icon:<Clock size={17}/> },
              { label:'Total Periods',   val:Object.values(myPeriodsByDay).reduce((a,b)=>a+b,0), color:'#60A5FA', bg:'rgba(96,165,250,0.1)',  border:'rgba(96,165,250,0.2)',  icon:<BookOpen size={17}/> },
            ].map((s,i) => (
              <div key={i} style={{ padding:'18px 20px', borderRadius:'var(--r-lg)', background:s.bg, border:`1px solid ${s.border}`, position:'relative', overflow:'hidden' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
                  <div style={{ width:34, height:34, borderRadius:9, background:`${s.bg}`, border:`1px solid ${s.border}`, display:'flex', alignItems:'center', justifyContent:'center', color:s.color }}>
                    {s.icon}
                  </div>
                </div>
                <div style={{ fontSize:28, fontWeight:800, color:s.color, fontFamily:"'Bricolage Grotesque',sans-serif", letterSpacing:'-.04em', lineHeight:1 }}>{s.val}</div>
                <div style={{ fontSize:11, fontWeight:600, color:'var(--text-muted)', marginTop:6, textTransform:'uppercase', letterSpacing:'.06em', fontFamily:"'DM Sans',sans-serif" }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Class selector + Day tabs row */}
          <div style={{ display:'flex', gap:12, marginBottom:20, flexWrap:'wrap', alignItems:'center' }}>
            {/* Class pills */}
            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
              {timetables.map((tt, i) => {
                const active = selClass === tt._id;
                return (
                  <button key={tt._id} onClick={() => setSelClass(tt._id)}
                    style={{ padding:'7px 16px', borderRadius:10, fontSize:12.5, fontWeight:600, cursor:'pointer', transition:'all .15s', fontFamily:"'DM Sans',sans-serif",
                      border:`1.5px solid ${active ? 'rgba(139,92,246,0.4)' : 'var(--border-soft)'}`,
                      background: active ? 'var(--accent-soft)' : 'var(--bg-overlay)',
                      color:      active ? 'var(--accent-text)' : 'var(--text-muted)' }}>
                    {tt.className}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedTimetable && (
            <>
              {/* Day tabs */}
              <div style={{ display:'flex', gap:4, marginBottom:20, flexWrap:'wrap' }}>
                {DAYS.map(day => {
                  const dc      = DAY_COLORS[day];
                  const isToday = day === today;
                  const filled  = selectedTimetable?.days?.find(d=>d.day===day)?.periods?.filter(p=>p.subject)?.length || 0;
                  const active  = activeDay === day;
                  return (
                    <button key={day} onClick={() => setActiveDay(day)}
                      style={{ padding:'8px 16px', borderRadius:10, cursor:'pointer', transition:'all .15s', fontFamily:"'DM Sans',sans-serif", fontSize:13, fontWeight:600, display:'flex', alignItems:'center', gap:7,
                        border:`1.5px solid ${active ? dc.border : isToday ? 'rgba(255,255,255,0.15)' : 'var(--border-soft)'}`,
                        background: active ? dc.bg : isToday ? 'rgba(255,255,255,0.04)' : 'var(--bg-overlay)',
                        color: active ? dc.color : isToday ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)' }}>
                      {isToday && <span style={{ width:6, height:6, borderRadius:'50%', background: active ? dc.color : '#fff', opacity:.8, flexShrink:0 }}/>}
                      {day}
                      {filled > 0 && (
                        <span style={{ fontSize:10, fontWeight:700, padding:'1px 6px', borderRadius:4,
                          background: active ? dc.border : 'rgba(255,255,255,0.08)',
                          color: active ? dc.color : 'rgba(255,255,255,0.4)' }}>
                          {filled}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Periods grid */}
              <div className="section-card">
                <div style={{ padding:'16px 20px', borderBottom:'1px solid var(--border-soft)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    {(() => { const dc = DAY_COLORS[activeDay]; return (
                      <div style={{ width:36, height:36, borderRadius:10, background:dc.bg, border:`1px solid ${dc.border}`, display:'flex', alignItems:'center', justifyContent:'center' }}>
                        <Calendar size={16} color={dc.color}/>
                      </div>
                    ); })()}
                    <div>
                      <div style={{ fontSize:14, fontWeight:700, color:'var(--text-primary)', fontFamily:"'Bricolage Grotesque',sans-serif" }}>
                        {activeDay} {activeDay === today && <span style={{ fontSize:10, fontWeight:700, padding:'2px 7px', borderRadius:5, background:'rgba(255,255,255,0.08)', color:'rgba(255,255,255,0.5)', marginLeft:6, fontFamily:"'DM Sans',sans-serif" }}>TODAY</span>}
                      </div>
                      <div style={{ fontSize:11.5, color:'var(--text-muted)', fontFamily:"'DM Sans',sans-serif" }}>
                        {filledPeriods.length} period{filledPeriods.length !== 1 ? 's' : ''} · {selectedTimetable.className} · {periodDuration} min/period
                      </div>
                    </div>
                  </div>
                  <span style={{ fontSize:11, fontWeight:600, padding:'4px 10px', borderRadius:6, background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.3)', border:'1px solid rgba(255,255,255,0.08)', fontFamily:"'JetBrains Mono',monospace" }}>
                    {selectedTimetable.academicYear}
                  </span>
                </div>

                <div style={{ padding:'16px 20px' }}>
                  {(activeDayData?.periods || []).filter(p => p.subject).length === 0 ? (
                    <div style={{ textAlign:'center', padding:'40px 0' }}>
                      <BookOpen size={36} color="var(--border-mid)" style={{ margin:'0 auto 12px', display:'block' }}/>
                      <p style={{ fontSize:13, fontWeight:700, color:'var(--text-muted)' }}>No periods for {activeDay}</p>
                    </div>
                  ) : (
                    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                      {(activeDayData?.periods || []).map((period, i) => {
                        if (!period.subject) return null;
                        const sc = subjectColors[period.subject] || SUBJECT_COLORS[0];
                        const isMyPeriod = period.teacher === myName;
                        return (
                          <div key={i} style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 16px', borderRadius:14,
                            background: isMyPeriod ? sc.bg : 'rgba(255,255,255,0.02)',
                            border:`1.5px solid ${isMyPeriod ? sc.border : 'var(--border-soft)'}`,
                            transition:'transform .2s, box-shadow .2s',
                            boxShadow: isMyPeriod ? `0 4px 16px ${sc.border}` : 'none' }}
                            onMouseEnter={e => { e.currentTarget.style.transform='translateX(4px)'; }}
                            onMouseLeave={e => { e.currentTarget.style.transform='translateX(0)'; }}>

                            {/* Period number */}
                            <div style={{ width:40, height:40, borderRadius:11, background: isMyPeriod ? sc.bg : 'rgba(255,255,255,0.05)',
                              border:`1px solid ${isMyPeriod ? sc.border : 'rgba(255,255,255,0.08)'}`,
                              display:'flex', alignItems:'center', justifyContent:'center',
                              fontFamily:"'JetBrains Mono',monospace", fontWeight:800, fontSize:14,
                              color: isMyPeriod ? sc.color : 'rgba(255,255,255,0.3)', flexShrink:0 }}>
                              {period.periodNumber}
                            </div>

                            {/* Subject */}
                            <div style={{ flex:1, minWidth:0 }}>
                              <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15,
                                color: isMyPeriod ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.5)',
                                letterSpacing:'-.02em', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                                {period.subject}
                              </div>
                              <div style={{ display:'flex', alignItems:'center', gap:12, marginTop:4, flexWrap:'wrap' }}>
                                {period.teacher && (
                                  <span style={{ display:'flex', alignItems:'center', gap:4, fontSize:11.5, color: isMyPeriod ? sc.color : 'rgba(255,255,255,0.25)', fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>
                                    <User size={11}/> {period.teacher}
                                    {isMyPeriod && <span style={{ fontSize:9, fontWeight:700, padding:'1px 5px', borderRadius:4, background:sc.border, marginLeft:2 }}>YOU</span>}
                                  </span>
                                )}
                                {period.room && (
                                  <span style={{ display:'flex', alignItems:'center', gap:4, fontSize:11.5, color:'rgba(255,255,255,0.25)', fontFamily:"'DM Sans',sans-serif" }}>
                                    <DoorOpen size={11}/> Room {period.room}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Time */}
                            {(period.startTime || period.endTime) && (
                              <div style={{ textAlign:'right', flexShrink:0 }}>
                                <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:13, fontWeight:700,
                                  color: isMyPeriod ? sc.color : 'rgba(255,255,255,0.3)',
                                  fontFamily:"'JetBrains Mono',monospace" }}>
                                  <Clock size={12}/>
                                  {period.startTime}
                                </div>
                                {period.endTime && (
                                  <div style={{ fontSize:11, color:'rgba(255,255,255,0.25)', marginTop:2, fontFamily:"'JetBrains Mono',monospace", textAlign:'right' }}>
                                    → {period.endTime}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}