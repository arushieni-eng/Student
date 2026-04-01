import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import {
  CalendarDays, BarChart3, BookOpen, TrendingUp, AlertTriangle,
  CheckCircle2, Clock4, UserCircle2, GraduationCap, Activity,
  Target, Award, Layers, ArrowRight, Hash, Phone,
  Droplets, Venus, Users2, ClipboardList
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

const pctColor  = p => p >= 75 ? '#34D399' : p >= 50 ? '#FCD34D' : '#F87171';
const pctGlow   = p => p >= 75 ? 'rgba(52,211,153,0.4)' : p >= 50 ? 'rgba(252,211,77,0.4)' : 'rgba(248,113,113,0.4)';

const css = `
  @keyframes fadeUp { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:0.5} }
  @keyframes spin   { to{transform:rotate(360deg)} }
  .sd-card { background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07); border-radius:20px; }
  .sd-section-lbl { font-size:10px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:rgba(255,255,255,0.25); font-family:'DM Sans',sans-serif; margin-bottom:14px; display:flex; align-items:center; gap:6px; }
  .sd-link { display:flex; align-items:center; justify-content:center; gap:7px; padding:11px; border-radius:12px; text-align:center; font-size:12.5px; font-weight:700; text-decoration:none; font-family:'DM Sans',sans-serif; transition:all .2s; margin-top:14px; }
  .sd-link:hover { filter:brightness(1.1); transform:translateY(-1px); }
`;

export default function StudentDashboard() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { passingPct } = useSettings();
  const minAtt = passingPct || 75;

  useEffect(() => {
    api.get('/dashboard/student')
      .then(r => { setData(r.data.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'80px 0', gap:14 }}>
      <div style={{ width:40, height:40, borderRadius:'50%', border:'3px solid rgba(252,211,77,0.15)', borderTopColor:'#FCD34D', animation:'spin .8s linear infinite' }}/>
      <p style={{ fontSize:13, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif" }}>Loading your dashboard…</p>
    </div>
  );

  const { student, stats } = data || {};
  const firstName = student?.user?.name?.split(' ')[0] || user?.name?.split(' ')[0] || 'Student';
  const fullName  = student?.user?.name || user?.name || 'Student';
  const initial   = firstName.charAt(0).toUpperCase();
  const attPct    = parseFloat(stats?.attendancePercentage || 0);
  const scorePct  = parseFloat(stats?.marksPercentage || 0);
  const attGood   = attPct >= minAtt;
  const hour      = new Date().getHours();
  const greeting  = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const dateStr   = new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long' });

  return (
    <>
      <style>{css}</style>
      <div style={{ display:'flex', flexDirection:'column', gap:22, animation:'fadeUp .5s ease both' }}>

        {/* ═══ HERO BANNER ═══ */}
        <div style={{
          position:'relative', overflow:'hidden', borderRadius:24,
          padding:'32px 36px',
          background:'linear-gradient(135deg,#0D0B00 0%,#1A1200 40%,#231800 100%)',
          border:'1px solid rgba(252,211,77,0.15)',
        }}>
          {/* Grid bg */}
          <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(252,211,77,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(252,211,77,0.04) 1px,transparent 1px)', backgroundSize:'32px 32px', pointerEvents:'none' }}/>
          {/* Glow orbs */}
          <div style={{ position:'absolute', width:320, height:320, top:-120, right:-80, background:'radial-gradient(circle,rgba(252,211,77,0.18),transparent 65%)', filter:'blur(50px)', pointerEvents:'none' }}/>
          <div style={{ position:'absolute', width:200, height:200, bottom:-80, left:60, background:'radial-gradient(circle,rgba(245,158,11,0.1),transparent 65%)', filter:'blur(40px)', pointerEvents:'none' }}/>

          <div style={{ position:'relative', zIndex:2, display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:24 }}>
            <div>
              {/* Greeting pill */}
              <div style={{ display:'inline-flex', alignItems:'center', gap:7, padding:'4px 12px', borderRadius:99, background:'rgba(252,211,77,0.08)', border:'1px solid rgba(252,211,77,0.15)', marginBottom:12 }}>
                <div style={{ width:6, height:6, borderRadius:'50%', background:'#FCD34D', boxShadow:'0 0 8px rgba(252,211,77,0.8)', animation:'pulse 2s ease-in-out infinite' }}/>
                <span style={{ fontSize:11, fontWeight:700, letterSpacing:'.08em', textTransform:'uppercase', color:'rgba(253,230,138,0.7)', fontFamily:"'DM Sans',sans-serif" }}>Student Portal</span>
              </div>
              <h1 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:30, color:'rgba(255,255,255,0.95)', letterSpacing:'-.04em', margin:'0 0 6px' }}>
                {greeting}, {firstName}! 👋
              </h1>
              <p style={{ fontSize:13, color:'rgba(255,255,255,0.35)', margin:'0 0 18px', fontFamily:"'DM Sans',sans-serif", display:'flex', alignItems:'center', gap:6 }}>
                <CalendarDays size={13} style={{ opacity:.5 }}/> {dateStr}
              </p>
              {/* Info chips */}
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                {student?.studentId  && <Chip icon={<Hash size={11}/>}      label={student.studentId}/>}
                {student?.class?.name && <Chip icon={<GraduationCap size={11}/>} label={student.class.name}/>}
                {student?.rollNumber && <Chip icon={<ClipboardList size={11}/>}  label={`Roll ${student.rollNumber}`}/>}
              </div>
            </div>

            {/* Avatar */}
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:8 }}>
              <div style={{ position:'relative' }}>
                <div style={{ position:'absolute', inset:-4, borderRadius:24, background:'linear-gradient(135deg,#D97706,#FCD34D)', opacity:.25, filter:'blur(12px)' }}/>
                <div style={{ position:'relative', width:80, height:80, borderRadius:22, background:'linear-gradient(135deg,#D97706,#FCD34D)', boxShadow:'0 14px 40px rgba(252,211,77,0.35)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:30, color:'#0C0E14', overflow:'hidden' }}>
                  {student?.photo ? <img src={student.photo} alt={firstName} style={{ width:'100%', height:'100%', objectFit:'cover' }}/> : initial}
                </div>
                {/* Online dot */}
                <div style={{ position:'absolute', bottom:4, right:4, width:12, height:12, borderRadius:'50%', background:'#34D399', border:'2px solid #0D0B00', boxShadow:'0 0 8px rgba(52,211,153,0.6)' }}/>
              </div>
              <span style={{ fontSize:10, fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', color:'rgba(252,211,77,0.4)', fontFamily:"'DM Sans',sans-serif" }}>Active</span>
            </div>
          </div>
        </div>

        {/* ═══ STATS GRID ═══ */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))', gap:12 }}>
          {[
            { icon:<CheckCircle2 size={18}/>,   label:'Days Present',  val:stats?.totalPresent ?? 0,  color:'#34D399', bg:'rgba(52,211,153,0.08)',  border:'rgba(52,211,153,0.18)'  },
            { icon:<AlertTriangle size={18}/>,  label:'Days Absent',   val:stats?.totalAbsent ?? 0,   color:'#F87171', bg:'rgba(239,68,68,0.08)',   border:'rgba(239,68,68,0.18)'   },
            { icon:<BookOpen size={18}/>,        label:'Exams Taken',   val:stats?.totalExams ?? 0,    color:'#818CF8', bg:'rgba(129,140,248,0.08)', border:'rgba(129,140,248,0.18)' },
            { icon:<Target size={18}/>,          label:'Overall Score', val:`${scorePct}%`,            color:'#FCD34D', bg:'rgba(252,211,77,0.08)',  border:'rgba(252,211,77,0.18)'  },
            { icon:<Activity size={18}/>,        label:'Attendance',    val:`${attPct}%`,              color:pctColor(attPct), bg:`${pctColor(attPct)}14`, border:`${pctColor(attPct)}30` },
          ].map((s, i) => (
            <div key={i} style={{
              padding:'18px 16px', borderRadius:18,
              background:s.bg, border:`1px solid ${s.border}`,
              position:'relative', overflow:'hidden',
              animation:`fadeUp .5s ease ${i * 60}ms both`,
            }}>
              <div style={{ width:36, height:36, borderRadius:10, background:s.bg, border:`1px solid ${s.border}`, display:'flex', alignItems:'center', justifyContent:'center', color:s.color, marginBottom:12 }}>
                {s.icon}
              </div>
              <div style={{ fontSize:26, fontWeight:800, color:s.color, fontFamily:"'Bricolage Grotesque',sans-serif", letterSpacing:'-.04em', lineHeight:1, marginBottom:5 }}>{s.val}</div>
              <div style={{ fontSize:10.5, fontWeight:600, color:'rgba(255,255,255,0.3)', textTransform:'uppercase', letterSpacing:'.07em', fontFamily:"'DM Sans',sans-serif" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* ═══ ROW: Attendance + Performance ═══ */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>

          {/* Attendance card */}
          <div className="sd-card" style={{ padding:'24px' }}>
            <div className="sd-section-lbl"><Activity size={12}/> Attendance Overview</div>

            <div style={{ display:'flex', alignItems:'center', gap:20, marginBottom:20 }}>
              {/* Donut */}
              <div style={{ position:'relative', width:108, height:108, flexShrink:0 }}>
                <svg width="108" height="108" viewBox="0 0 108 108">
                  <circle cx="54" cy="54" r="44" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="11"/>
                  <circle cx="54" cy="54" r="44" fill="none"
                    stroke={pctColor(attPct)} strokeWidth="11"
                    strokeDasharray={`${attPct * 2.765} 276.5`}
                    strokeLinecap="round" strokeDashoffset="69.1"
                    style={{ filter:`drop-shadow(0 0 10px ${pctGlow(attPct)})`, transition:'stroke-dasharray .9s ease' }}
                  />
                </svg>
                <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:1 }}>
                  <span style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:20, color:pctColor(attPct), lineHeight:1 }}>{attPct}%</span>
                  <span style={{ fontSize:9, fontWeight:600, color:'rgba(255,255,255,0.25)', letterSpacing:'.06em', textTransform:'uppercase', fontFamily:"'DM Sans',sans-serif" }}>Rate</span>
                </div>
              </div>

              {/* Stats list */}
              <div style={{ flex:1, display:'flex', flexDirection:'column', gap:8 }}>
                {[
                  { icon:<CheckCircle2 size={13}/>, label:'Present', val:stats?.totalPresent||0, color:'#34D399', bg:'rgba(52,211,153,0.08)', border:'rgba(52,211,153,0.15)' },
                  { icon:<AlertTriangle size={13}/>, label:'Absent',  val:stats?.totalAbsent||0,  color:'#F87171', bg:'rgba(239,68,68,0.08)',  border:'rgba(239,68,68,0.15)'  },
                  { icon:<Layers size={13}/>,        label:'Total',   val:stats?.totalDays||0,    color:'rgba(255,255,255,0.4)', bg:'rgba(255,255,255,0.04)', border:'rgba(255,255,255,0.07)' },
                ].map((s, i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 10px', borderRadius:10, background:s.bg, border:`1px solid ${s.border}` }}>
                    <span style={{ color:s.color }}>{s.icon}</span>
                    <span style={{ flex:1, fontSize:12, fontWeight:600, color:'rgba(255,255,255,0.5)', fontFamily:"'DM Sans',sans-serif" }}>{s.label}</span>
                    <span style={{ fontSize:15, fontWeight:800, color:s.color, fontFamily:"'JetBrains Mono',monospace" }}>{s.val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Warning */}
            {!attGood && (
              <div style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 12px', borderRadius:11, background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', marginBottom:14 }}>
                <AlertTriangle size={14} color="#F87171"/>
                <span style={{ fontSize:12, fontWeight:600, color:'#FCA5A5', fontFamily:"'DM Sans',sans-serif" }}>Below {minAtt}% minimum — attend regularly!</span>
              </div>
            )}

            {/* Last 7 days dots */}
            <div>
              <div style={{ fontSize:10, fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.2)', fontFamily:"'DM Sans',sans-serif", marginBottom:8, display:'flex', alignItems:'center', gap:5 }}>
                <Clock4 size={10}/> Last 7 Days
              </div>
              <div style={{ display:'flex', gap:5 }}>
                {(stats?.recentAttendance||[]).slice(0,7).map((a,i) => {
                  const present = a.status === 'present' || a.status === 'late';
                  return (
                    <div key={i} title={`${new Date(a.date).toLocaleDateString('en-IN')} — ${a.status}`}
                      style={{ flex:1, height:32, borderRadius:8, background:present?'rgba(52,211,153,0.15)':'rgba(239,68,68,0.15)', border:`1px solid ${present?'rgba(52,211,153,0.35)':'rgba(239,68,68,0.3)'}`, display:'flex', alignItems:'center', justifyContent:'center' }}>
                      {present
                        ? <CheckCircle2 size={12} color="#34D399"/>
                        : <AlertTriangle size={11} color="#F87171"/>
                      }
                    </div>
                  );
                })}
                {!(stats?.recentAttendance||[]).length && (
                  <span style={{ fontSize:12, color:'rgba(255,255,255,0.2)', fontFamily:"'DM Sans',sans-serif" }}>No records yet</span>
                )}
              </div>
            </div>

            <Link to="/student/attendance" className="sd-link" style={{ background:'rgba(52,211,153,0.08)', border:'1px solid rgba(52,211,153,0.2)', color:'#34D399' }}>
              <CalendarDays size={14}/> View Full Attendance <ArrowRight size={13}/>
            </Link>
          </div>

          {/* Performance card */}
          <div className="sd-card" style={{ padding:'24px' }}>
            <div className="sd-section-lbl"><BarChart3 size={12}/> Academic Performance</div>

            <div style={{ display:'flex', alignItems:'center', gap:18, marginBottom:20 }}>
              {/* Score donut */}
              <div style={{ position:'relative', width:88, height:88, flexShrink:0 }}>
                <svg width="88" height="88" viewBox="0 0 88 88">
                  <circle cx="44" cy="44" r="36" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="9"/>
                  <circle cx="44" cy="44" r="36" fill="none"
                    stroke="url(#scoreGrad)" strokeWidth="9"
                    strokeDasharray={`${scorePct * 2.262} 226.2`}
                    strokeLinecap="round" strokeDashoffset="56.5"
                    style={{ filter:'drop-shadow(0 0 10px rgba(252,211,77,0.5))', transition:'stroke-dasharray .9s ease' }}/>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%">
                      <stop offset="0%" stopColor="#D97706"/>
                      <stop offset="100%" stopColor="#FCD34D"/>
                    </linearGradient>
                  </defs>
                </svg>
                <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <span style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:16, color:'#FCD34D', lineHeight:1 }}>{scorePct}%</span>
                </div>
              </div>

              <div>
                <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:24, color:'rgba(255,255,255,0.93)', letterSpacing:'-.03em', lineHeight:1, marginBottom:4 }}>
                  {scorePct}% <span style={{ fontSize:14, fontWeight:600, color:'rgba(255,255,255,0.4)' }}>Overall</span>
                </div>
                <div style={{ fontSize:12, color:'rgba(255,255,255,0.35)', fontFamily:"'DM Sans',sans-serif", display:'flex', alignItems:'center', gap:5 }}>
                  <BookOpen size={11}/> {stats?.totalExams||0} exams · {stats?.totalObtained||0}/{stats?.totalMax||0} pts
                </div>
              </div>
            </div>

            {/* Subject bars */}
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:16 }}>
              {Object.entries(stats?.bySubject||{}).slice(0,4).map(([sub, d], i) => {
                const pct = d.max > 0 ? Math.round((d.obtained / d.max) * 100) : 0;
                return (
                  <div key={i}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                      <span style={{ fontSize:11.5, fontWeight:600, color:'rgba(255,255,255,0.55)', fontFamily:"'DM Sans',sans-serif", overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:120 }}>{sub}</span>
                      <span style={{ fontSize:11.5, fontWeight:800, color:pctColor(pct), fontFamily:"'JetBrains Mono',monospace" }}>{pct}%</span>
                    </div>
                    <div style={{ height:5, borderRadius:99, background:'rgba(255,255,255,0.06)', overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${pct}%`, background:`linear-gradient(90deg,${pctColor(pct)}90,${pctColor(pct)})`, borderRadius:99, boxShadow:`0 0 8px ${pctGlow(pct)}`, transition:'width .7s ease' }}/>
                    </div>
                  </div>
                );
              })}
              {!Object.keys(stats?.bySubject||{}).length && (
                <div style={{ textAlign:'center', padding:'20px 0', color:'rgba(255,255,255,0.2)', fontSize:13, fontFamily:"'DM Sans',sans-serif" }}>No marks recorded yet</div>
              )}
            </div>

            <Link to="/student/marks" className="sd-link" style={{ background:'linear-gradient(135deg,#D97706,#FCD34D)', color:'#0C0E14', boxShadow:'0 6px 20px rgba(252,211,77,0.25)' }}>
              <Award size={14}/> View All Marks <ArrowRight size={13}/>
            </Link>
          </div>
        </div>

        {/* ═══ ROW: Profile + Recent Exams ═══ */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>

          {/* Profile card */}
          <div className="sd-card" style={{ padding:'24px' }}>
            <div className="sd-section-lbl"><UserCircle2 size={12}/> My Profile</div>

            <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:18, paddingBottom:18, borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ width:54, height:54, borderRadius:15, background:'linear-gradient(135deg,#D97706,#FCD34D)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:22, color:'#0C0E14', overflow:'hidden', flexShrink:0, boxShadow:'0 8px 24px rgba(252,211,77,0.3)' }}>
                {student?.photo ? <img src={student.photo} alt={firstName} style={{ width:'100%', height:'100%', objectFit:'cover' }}/> : initial}
              </div>
              <div>
                <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:17, color:'rgba(255,255,255,0.93)', letterSpacing:'-.025em', marginBottom:3 }}>{fullName}</div>
                <div style={{ fontSize:12, color:'rgba(255,255,255,0.35)', fontFamily:"'DM Sans',sans-serif" }}>{student?.user?.email || user?.email}</div>
              </div>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
              {[
                { icon:<GraduationCap size={13}/>,  label:'Class',    val:student?.class?.name||'—' },
                { icon:<ClipboardList size={13}/>,  label:'Roll No.', val:student?.rollNumber||'—'  },
                { icon:<Venus size={13}/>,           label:'Gender',   val:student?.gender||'—'      },
                { icon:<Droplets size={13}/>,        label:'Blood',    val:student?.bloodGroup||'—'  },
                { icon:<Users2 size={13}/>,          label:'Parent',   val:student?.parentName||'—'  },
                { icon:<Phone size={13}/>,           label:'Phone',    val:student?.phone||'—'       },
              ].map(({ icon, label, val }, i) => (
                <div key={i} style={{ display:'flex', alignItems:'flex-start', gap:9, padding:'10px 11px', borderRadius:11, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ color:'rgba(252,211,77,0.5)', marginTop:1, flexShrink:0 }}>{icon}</div>
                  <div>
                    <div style={{ fontSize:9.5, fontWeight:700, letterSpacing:'.08em', textTransform:'uppercase', color:'rgba(255,255,255,0.2)', fontFamily:"'DM Sans',sans-serif", marginBottom:2 }}>{label}</div>
                    <div style={{ fontSize:12.5, fontWeight:600, color:'rgba(255,255,255,0.7)', fontFamily:"'DM Sans',sans-serif", wordBreak:'break-word' }}>{val}</div>
                  </div>
                </div>
              ))}
            </div>

            <Link to="/student/profile" className="sd-link" style={{ background:'rgba(252,211,77,0.07)', border:'1px solid rgba(252,211,77,0.18)', color:'#FCD34D' }}>
              <UserCircle2 size={14}/> View Full Profile <ArrowRight size={13}/>
            </Link>
          </div>

          {/* Recent exams card */}
          <div className="sd-card" style={{ padding:'24px' }}>
            <div className="sd-section-lbl"><TrendingUp size={12}/> Recent Exams</div>

            <div style={{ display:'flex', flexDirection:'column', gap:9 }}>
              {(stats?.recentMarks||[]).map((m, i) => {
                const pct = m.max > 0 ? Math.round((m.obtained / m.max) * 100) : 0;
                return (
                  <div key={i} style={{
                    display:'flex', alignItems:'center', gap:12,
                    padding:'12px 14px', borderRadius:14,
                    background:'rgba(255,255,255,0.03)',
                    border:'1px solid rgba(255,255,255,0.06)',
                    transition:'all .2s', cursor:'default',
                    animation:`fadeUp .4s ease ${i * 70}ms both`,
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.05)'; e.currentTarget.style.transform='translateX(4px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.03)'; e.currentTarget.style.transform='translateX(0)'; }}>
                    {/* Grade badge */}
                    <div style={{ width:42, height:42, borderRadius:12, background:`${pctColor(pct)}12`, border:`1.5px solid ${pctColor(pct)}35`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:13, color:pctColor(pct), flexShrink:0, boxShadow:`0 4px 12px ${pctGlow(pct)}` }}>
                      {m.grade || '?'}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontWeight:700, fontSize:13, color:'rgba(255,255,255,0.85)', fontFamily:"'DM Sans',sans-serif", overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', marginBottom:3 }}>{m.subject}</div>
                      <div style={{ fontSize:11, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif", textTransform:'capitalize', display:'flex', alignItems:'center', gap:4 }}>
                        <BookOpen size={9}/> {m.examType}
                      </div>
                    </div>
                    <div style={{ textAlign:'right', flexShrink:0 }}>
                      <div style={{ fontSize:14, fontWeight:800, color:pctColor(pct), fontFamily:"'JetBrains Mono',monospace", lineHeight:1, marginBottom:2 }}>{m.obtained}/{m.max}</div>
                      <div style={{ fontSize:10.5, color:'rgba(255,255,255,0.3)', fontFamily:"'JetBrains Mono',monospace" }}>{pct}%</div>
                    </div>
                  </div>
                );
              })}
              {!(stats?.recentMarks||[]).length && (
                <div style={{ textAlign:'center', padding:'36px 0', color:'rgba(255,255,255,0.2)', fontSize:13, fontFamily:"'DM Sans',sans-serif", display:'flex', flexDirection:'column', alignItems:'center', gap:8 }}>
                  <BookOpen size={32} style={{ opacity:.2 }}/>
                  No exams recorded yet
                </div>
              )}
            </div>

            <Link to="/student/marks" className="sd-link" style={{ background:'rgba(129,140,248,0.08)', border:'1px solid rgba(129,140,248,0.2)', color:'#818CF8' }}>
              <BarChart3 size={14}/> View All Marks <ArrowRight size={13}/>
            </Link>
          </div>
        </div>

      </div>
    </>
  );
}

function Chip({ icon, label }) {
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:5, fontSize:11.5, fontWeight:600, padding:'4px 12px', borderRadius:99, background:'rgba(252,211,77,0.08)', border:'1px solid rgba(252,211,77,0.18)', color:'#FDE68A', fontFamily:"'DM Sans',sans-serif" }}>
      {icon} {label}
    </span>
  );
}