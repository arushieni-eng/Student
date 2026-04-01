import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { Calendar, Clock, BookOpen, User, DoorOpen, ChevronLeft, ChevronRight } from 'lucide-react';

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

export default function StudentTimetablePage() {
  const { workingDays, periodDuration } = useSettings();
  const safeWorkingDays = Array.isArray(workingDays) && workingDays.length > 0
    ? workingDays
    : ['Monday','Tuesday','Wednesday','Thursday','Friday'];
  const DAYS = ALL_DAYS.filter(d => safeWorkingDays.includes(d));

  const [timetable, setTimetable] = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [activeDay, setActiveDay] = useState(todayName());
  const { user }  = useAuth();

  useEffect(() => {
    // Get student info first, then find their class timetable
    api.get('/dashboard/student')
      .then(async r => {
        const student  = r.data.data?.student;
        const className = student?.class?.name || '';
        if (!className) { setLoading(false); return; }

        // Fetch all timetables and find the one matching student's class
        const ttRes = await api.get('/timetable');
        const all   = ttRes.data.data || [];
        const normalize = str => str?.toLowerCase().trim().replace(/\s*-\s*/g, '-') || '';
        const match = all.find(tt => {
          const cn = normalize(tt.className || '');
          const sc = normalize(className);
          return cn.includes(sc) || sc.includes(cn) || cn === sc;
        });
        setTimetable(match || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Ensure active day is valid
  const today   = todayName();
  const dayIdx  = DAYS.indexOf(activeDay);
  const validDay = DAYS.includes(activeDay) ? activeDay : (DAYS[0] || 'Monday');

  const activeDayData = timetable?.days?.find(d => d.day === validDay);
  const filledPeriods = (activeDayData?.periods || []).filter(p => p.subject);

  // Build subject→color map
  const subjectColors = {};
  let colorIdx = 0;
  (timetable?.days || []).forEach(d => {
    (d.periods || []).forEach(p => {
      if (p.subject && !subjectColors[p.subject]) {
        subjectColors[p.subject] = SUBJECT_COLORS[colorIdx % SUBJECT_COLORS.length];
        colorIdx++;
      }
    });
  });

  // Count periods per day
  const periodsByDay = DAYS.reduce((acc, day) => {
    const d = timetable?.days?.find(dd => dd.day === day);
    acc[day] = (d?.periods || []).filter(p => p.subject).length;
    return acc;
  }, {});

  const Card = ({ children, style }) => (
    <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, ...style }}>{children}</div>
  );

  if (loading) return (
    <div className="spinner-wrap">
      <div className="spinner" style={{ borderTopColor:'#FCD34D' }}/>
      <p style={{ fontSize:13, color:'var(--text-muted)' }}>Loading timetable…</p>
    </div>
  );

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

      {/* Header */}
      <div className="page-header">
        <div>
          <div className="page-breadcrumb" style={{ display:'flex', alignItems:'center', gap:6 }}>
            <Calendar size={14}/> Student · Timetable
          </div>
          <h1 className="page-title">My Timetable</h1>
          <p className="page-subtitle">
            {timetable ? `${timetable.className} · ${timetable.academicYear}` : 'Daily class schedule'}
            {' · Today is '}
            <strong style={{ color:'#FCD34D' }}>{today}</strong>
          </p>
        </div>
      </div>

      {!timetable ? (
        <Card style={{ padding:'60px 20px', textAlign:'center' }}>
          <Calendar size={48} color="var(--border-mid)" style={{ margin:'0 auto 16px', display:'block' }}/>
          <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:15, fontWeight:700, color:'var(--text-muted)' }}>No timetable assigned yet</p>
          <p style={{ fontSize:12.5, color:'var(--text-xmuted)', marginTop:6, fontFamily:"'DM Sans',sans-serif" }}>Your admin hasn't created a timetable for your class yet.</p>
        </Card>
      ) : (
        <>
          {/* Week overview strip */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:10 }}>
            {DAYS.map((day, i) => {
              const dc      = DAY_COLORS[day];
              const isToday = day === today;
              const count   = periodsByDay[day] || 0;
              const active  = activeDay === day;
              return (
                <button key={day} onClick={() => setActiveDay(day)}
                  style={{ padding:'14px 10px', borderRadius:14, cursor:'pointer', transition:'all .2s', fontFamily:"'DM Sans',sans-serif", border:`1.5px solid ${active?dc.border:isToday?'rgba(255,255,255,0.12)':'var(--border-soft)'}`, background:active?dc.bg:isToday?'rgba(255,255,255,0.04)':'var(--bg-overlay)', display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
                  {isToday && <div style={{ width:6, height:6, borderRadius:'50%', background:active?dc.color:'rgba(255,255,255,0.5)', flexShrink:0 }}/>}
                  <span style={{ fontSize:12, fontWeight:700, color:active?dc.color:isToday?'rgba(255,255,255,0.7)':'var(--text-muted)' }}>{day.slice(0,3)}</span>
                  <span style={{ fontSize:10, color:active?dc.color:'rgba(255,255,255,0.25)', fontFamily:"'JetBrains Mono',monospace", fontWeight:700 }}>{count}p</span>
                </button>
              );
            })}
          </div>

          {/* Day detail */}
          <Card>
            {/* Day header */}
            <div style={{ padding:'18px 22px', borderBottom:'1px solid var(--border-soft)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                {(() => { const dc = DAY_COLORS[validDay]; return (
                  <div style={{ width:40, height:40, borderRadius:11, background:dc.bg, border:`1px solid ${dc.border}`, display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <Calendar size={17} color={dc.color}/>
                  </div>
                ); })()}
                <div>
                  <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:16, color:'var(--text-primary)', display:'flex', alignItems:'center', gap:8 }}>
                    {validDay}
                    {validDay === today && (
                      <span style={{ fontSize:10, fontWeight:700, padding:'2px 8px', borderRadius:5, background:'rgba(252,211,77,0.1)', color:'#FCD34D', border:'1px solid rgba(252,211,77,0.25)', fontFamily:"'DM Sans',sans-serif" }}>TODAY</span>
                    )}
                  </div>
                  <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:2, fontFamily:"'DM Sans',sans-serif" }}>
                    {filledPeriods.length} period{filledPeriods.length!==1?'s':''} scheduled · {periodDuration} min each
                  </div>
                </div>
              </div>
              {/* Prev/Next day */}
              <div style={{ display:'flex', gap:8 }}>
                <button onClick={() => setActiveDay(DAYS[Math.max(0, dayIdx-1)])} disabled={dayIdx===0}
                  style={{ width:32, height:32, borderRadius:8, border:'1px solid var(--border-mid)', background:'var(--bg-overlay)', color:dayIdx===0?'var(--text-xmuted)':'var(--text-secondary)', cursor:dayIdx===0?'not-allowed':'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <ChevronLeft size={15}/>
                </button>
                <button onClick={() => setActiveDay(DAYS[Math.min(DAYS.length-1, dayIdx+1)])} disabled={dayIdx===DAYS.length-1}
                  style={{ width:32, height:32, borderRadius:8, border:'1px solid var(--border-mid)', background:'var(--bg-overlay)', color:dayIdx===DAYS.length-1?'var(--text-xmuted)':'var(--text-secondary)', cursor:dayIdx===DAYS.length-1?'not-allowed':'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <ChevronRight size={15}/>
                </button>
              </div>
            </div>

            {/* Periods */}
            <div style={{ padding:'16px 22px' }}>
              {filledPeriods.length === 0 ? (
                <div style={{ textAlign:'center', padding:'40px 0' }}>
                  <BookOpen size={36} color="var(--border-mid)" style={{ margin:'0 auto 12px', display:'block' }}/>
                  <p style={{ fontSize:13, fontWeight:600, color:'var(--text-muted)', fontFamily:"'DM Sans',sans-serif" }}>No classes scheduled for {validDay}</p>
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                  {(activeDayData?.periods || []).map((period, i) => {
                    if (!period.subject) return null;
                    const sc = subjectColors[period.subject] || SUBJECT_COLORS[0];
                    return (
                      <div key={i} style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 16px', borderRadius:14, background:sc.bg, border:`1.5px solid ${sc.border}`, transition:'transform .2s', boxShadow:`0 4px 16px ${sc.border}` }}
                        onMouseEnter={e => e.currentTarget.style.transform='translateX(4px)'}
                        onMouseLeave={e => e.currentTarget.style.transform='translateX(0)'}>

                        {/* Period number */}
                        <div style={{ width:44, height:44, borderRadius:12, background:sc.bg, border:`1px solid ${sc.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'JetBrains Mono',monospace", fontWeight:800, fontSize:16, color:sc.color, flexShrink:0 }}>
                          {period.periodNumber}
                        </div>

                        {/* Subject info */}
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:16, color:'rgba(255,255,255,0.95)', letterSpacing:'-.02em', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                            {period.subject}
                          </div>
                          <div style={{ display:'flex', alignItems:'center', gap:14, marginTop:4, flexWrap:'wrap' }}>
                            {period.teacher && (
                              <span style={{ display:'flex', alignItems:'center', gap:4, fontSize:12, color:'rgba(255,255,255,0.45)', fontFamily:"'DM Sans',sans-serif" }}>
                                <User size={11}/> {period.teacher}
                              </span>
                            )}
                            {period.room && (
                              <span style={{ display:'flex', alignItems:'center', gap:4, fontSize:12, color:'rgba(255,255,255,0.35)', fontFamily:"'DM Sans',sans-serif" }}>
                                <DoorOpen size={11}/> Room {period.room}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Time */}
                        {(period.startTime || period.endTime) && (
                          <div style={{ textAlign:'right', flexShrink:0 }}>
                            <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:14, fontWeight:700, color:sc.color, fontFamily:"'JetBrains Mono',monospace" }}>
                              <Clock size={13}/> {period.startTime}
                            </div>
                            {period.endTime && (
                              <div style={{ fontSize:11.5, color:'rgba(255,255,255,0.3)', marginTop:2, fontFamily:"'JetBrains Mono',monospace" }}>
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
          </Card>

          {/* Full week summary */}
          <Card style={{ padding:'20px 22px' }}>
            <div style={{ fontSize:10.5, fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif", marginBottom:14 }}>Weekly Summary</div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(120px,1fr))', gap:10 }}>
              {DAYS.map((day, i) => {
                const dc    = DAY_COLORS[day];
                const count = periodsByDay[day] || 0;
                const isT   = day === today;
                return (
                  <div key={day} onClick={() => setActiveDay(day)}
                    style={{ padding:'12px 14px', borderRadius:12, cursor:'pointer', transition:'all .2s', border:`1px solid ${activeDay===day?dc.border:isT?'rgba(255,255,255,0.1)':'rgba(255,255,255,0.06)'}`, background:activeDay===day?dc.bg:isT?'rgba(255,255,255,0.03)':'transparent' }}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
                      <span style={{ fontSize:12, fontWeight:700, color:activeDay===day?dc.color:isT?'rgba(255,255,255,0.7)':'rgba(255,255,255,0.4)', fontFamily:"'DM Sans',sans-serif" }}>{day.slice(0,3)}</span>
                      {isT && <span style={{ width:6, height:6, borderRadius:'50%', background:'#FCD34D' }}/>}
                    </div>
                    <div style={{ fontSize:22, fontWeight:800, color:activeDay===day?dc.color:'rgba(255,255,255,0.5)', fontFamily:"'Bricolage Grotesque',sans-serif", letterSpacing:'-.04em', lineHeight:1 }}>{count}</div>
                    <div style={{ fontSize:10, color:'rgba(255,255,255,0.25)', fontFamily:"'DM Sans',sans-serif", marginTop:3 }}>{count===1?'period':'periods'}</div>
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}