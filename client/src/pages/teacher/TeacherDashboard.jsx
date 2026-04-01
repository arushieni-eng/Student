import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Landmark, BookOpen, GraduationCap, CheckCircle, Zap, BarChart3, Target } from "lucide-react";

const GRADS = [
  { bg:'rgba(52,211,153,0.12)',  color:'#34D399', border:'rgba(52,211,153,0.25)',  grad:'linear-gradient(135deg,#059669,#34D399)' },
  { bg:'rgba(129,140,248,0.12)', color:'#818CF8', border:'rgba(129,140,248,0.25)', grad:'linear-gradient(135deg,#4F46E5,#818CF8)' },
  { bg:'rgba(252,211,77,0.12)',  color:'#FCD34D', border:'rgba(252,211,77,0.25)',  grad:'linear-gradient(135deg,#D97706,#FCD34D)' },
  { bg:'rgba(96,165,250,0.12)',  color:'#60A5FA', border:'rgba(96,165,250,0.25)',  grad:'linear-gradient(135deg,#2563EB,#60A5FA)' },
  { bg:'rgba(244,114,182,0.12)', color:'#F472B6', border:'rgba(244,114,182,0.25)', grad:'linear-gradient(135deg,#DB2777,#F472B6)' },
];

const statCfgs = [
  { key:'totalClasses',    icon:<Landmark size={18}/>,      label:'My Classes',   color:'#34D399', bg:'rgba(52,211,153,0.12)',  border:'rgba(52,211,153,0.2)'  },
  { key:'totalSubjects',   icon:<BookOpen size={18}/>,      label:'My Subjects',  color:'#818CF8', bg:'rgba(129,140,248,0.12)', border:'rgba(129,140,248,0.2)' },
  { key:'totalStudents',   icon:<GraduationCap size={18}/>, label:'Total Students',color:'#60A5FA', bg:'rgba(96,165,250,0.12)',  border:'rgba(96,165,250,0.2)'  },
  { key:'todayAttendance', icon:<CheckCircle size={18}/>,   label:'Marked Today', color:'#FCD34D', bg:'rgba(252,211,77,0.12)',  border:'rgba(252,211,77,0.2)'  },
];

export default function TeacherDashboard() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/teacher')
      .then(r => { setData(r.data.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="spinner-wrap">
      <div className="spinner" style={{ borderTopColor:'#34D399', boxShadow:'0 0 20px rgba(52,211,153,0.4)' }} />
      <p style={{ fontSize:13, color:'var(--text-muted)' }}>Loading dashboard…</p>
    </div>
  );

  const { teacher, stats } = data || {};
  const firstName = teacher?.user?.name?.split(' ')[0] || 'Teacher';
  const todayStr  = new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
  const attPct    = stats?.totalStudents > 0 ? Math.round((stats.todayAttendance / stats.totalStudents) * 100) : 0;
  const circ      = 2 * Math.PI * 28;

  // classes and subjects come as string arrays from backend
  const assignedClasses  = teacher?.classes  || teacher?.assignedClasses  || [];
  const assignedSubjects = teacher?.subjects || [];

  return (
    <div>
      {/* ── HERO ── */}
      <div style={{ position:'relative', overflow:'hidden', borderRadius:22, padding:'30px 32px', marginBottom:24,
        background:'linear-gradient(135deg,#0A1610 0%,#0D201A 50%,#0F2820 100%)',
        border:'1px solid rgba(52,211,153,0.12)', animation:'fadeUp 0.5s var(--ease) both' }}>
        <div style={{ position:'absolute', inset:0, pointerEvents:'none', backgroundImage:'linear-gradient(rgba(52,211,153,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(52,211,153,0.04) 1px,transparent 1px)', backgroundSize:'30px 30px' }} />
        <div style={{ position:'absolute', width:260, height:260, borderRadius:'50%', top:-90, right:-60, background:'radial-gradient(circle,rgba(52,211,153,0.18),transparent 65%)', filter:'blur(36px)', pointerEvents:'none' }} />

        <div style={{ position:'relative', zIndex:2, display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:24 }}>
          <div>
            <div className="hero-tag" style={{ background:'rgba(52,211,153,0.1)', border:'1px solid rgba(52,211,153,0.22)', color:'#6EE7B7' }}>
              <span className="hero-dot" style={{ background:'#34D399', boxShadow:'0 0 10px rgba(52,211,153,0.8)' }} />
              Teacher Portal
            </div>
            <h1 className="hero-title">Welcome, {firstName} <Target size={18} /></h1>
            <p className="hero-sub">Your teaching overview for today</p>
            <div style={{ marginTop:14, paddingTop:14, borderTop:'1px solid rgba(52,211,153,0.1)', display:'flex', alignItems:'center', gap:6 }}>
              <svg width="12" height="12" fill="none" stroke="rgba(52,211,153,0.6)" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              <span style={{ fontSize:11.5, fontWeight:600, color:'rgba(110,231,183,0.7)', letterSpacing:'0.04em' }}>{todayStr}</span>
            </div>
          </div>

          {/* Attendance ring */}
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:8 }}>
            <div style={{ position:'relative', width:82, height:82 }}>
              <svg width="82" height="82" viewBox="0 0 72 72" style={{ transform:'rotate(-90deg)' }}>
                <circle cx="36" cy="36" r="28" fill="none" stroke="rgba(52,211,153,0.1)" strokeWidth="5" />
                <circle cx="36" cy="36" r="28" fill="none" stroke="url(#tGrd)" strokeWidth="5"
                  strokeDasharray={`${attPct * circ / 100} ${circ}`} strokeLinecap="round"
                  style={{ filter:'drop-shadow(0 0 6px rgba(52,211,153,0.6))' }} />
                <defs><linearGradient id="tGrd" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#059669"/><stop offset="100%" stopColor="#34D399"/></linearGradient></defs>
              </svg>
              <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Bricolage Grotesque,sans-serif', fontWeight:800, fontSize:17, color:'#34D399' }}>{attPct}%</div>
            </div>
            <span style={{ fontSize:10, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'rgba(52,211,153,0.5)' }}>Attendance</span>
          </div>
        </div>
      </div>

      {/* ── STATS ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:14, marginBottom:22 }}>
        {statCfgs.map((cfg, i) => (
          <div key={cfg.key} className="portal-stat" style={{ animationDelay:`${i*65}ms`, borderColor:cfg.border }}>
            <div style={{ position:'absolute', top:-20, right:-20, width:80, height:80, borderRadius:'50%', background:cfg.bg, filter:'blur(16px)', pointerEvents:'none' }} />
            <span className="portal-stat-icon">{cfg.icon}</span>
            <div className="portal-stat-val" style={{ color:cfg.color }}>{stats?.[cfg.key] ?? 0}</div>
            <div className="portal-stat-lbl">{cfg.label}</div>
            <div style={{ position:'absolute', bottom:0, left:0, right:0, height:2, borderRadius:'0 0 20px 20px', background:cfg.color, opacity:0.5, boxShadow:`0 0 8px ${cfg.color}` }} />
          </div>
        ))}
      </div>

      {/* ── CLASSES + SUBJECTS ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>

        {/* Classes */}
        <div className="portal-card" style={{ animationDelay:'290ms' }}>
          <div className="portal-card-head">
            <div>
              <div className="portal-card-title">My Classes</div>
              <div className="portal-card-sub">{assignedClasses.length} assigned</div>
            </div>
            <div style={{ width:36, height:36, borderRadius:10, background:'rgba(52,211,153,0.1)', border:'1px solid rgba(52,211,153,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Landmark size={17} color="#34D399" />
            </div>
          </div>
          <div className="portal-card-body">
            {assignedClasses.length > 0 ? (
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {assignedClasses.map((cls, i) => {
                  const col = GRADS[i % GRADS.length];
                  // cls is a string like "class 10 - A"
                  const parts = cls.split(/\s*-\s*/);
                  const className = parts[0]?.trim() || cls;
                  const section   = parts[1]?.trim() || '';
                  const initials  = className.replace(/[^a-zA-Z0-9]/g,'').slice(-2).toUpperCase() || '??';
                  return (
                    <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px', borderRadius:12, background:col.bg, border:`1px solid ${col.border}`, transition:'transform .2s' }}
                      onMouseEnter={e => e.currentTarget.style.transform='translateX(4px)'}
                      onMouseLeave={e => e.currentTarget.style.transform='translateX(0)'}>
                      {/* Icon */}
                      <div style={{ width:40, height:40, borderRadius:11, background:col.grad, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:13, color:'#fff', flexShrink:0, boxShadow:`0 4px 12px ${col.border}` }}>
                        {initials}
                      </div>
                      {/* Info */}
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:14, color:'rgba(255,255,255,0.9)', letterSpacing:'-.02em', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                          {cls}
                        </div>
                        {section && (
                          <div style={{ fontSize:11, color:'rgba(255,255,255,0.35)', marginTop:2, fontFamily:"'DM Sans',sans-serif" }}>
                            Section {section}
                          </div>
                        )}
                      </div>
                      {/* Badge */}
                      <span style={{ fontSize:10.5, fontWeight:700, padding:'3px 9px', borderRadius:6, background:'rgba(255,255,255,0.07)', color:col.color, border:`1px solid ${col.border}`, fontFamily:"'DM Sans',sans-serif", whiteSpace:'nowrap' }}>
                        Active
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="portal-empty">
                <div className="portal-empty-icon"><Landmark size={18} /></div>
                <p className="portal-empty-text">No classes assigned</p>
                <p style={{ fontSize:11, color:'rgba(255,255,255,0.2)', marginTop:4, fontFamily:"'DM Sans',sans-serif" }}>Ask admin to assign classes</p>
              </div>
            )}
          </div>
        </div>

        {/* Subjects */}
        <div className="portal-card" style={{ animationDelay:'350ms' }}>
          <div className="portal-card-head">
            <div>
              <div className="portal-card-title">My Subjects</div>
              <div className="portal-card-sub">{assignedSubjects.length} assigned</div>
            </div>
            <div style={{ width:36, height:36, borderRadius:10, background:'rgba(129,140,248,0.1)', border:'1px solid rgba(129,140,248,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <BookOpen size={17} color="#818CF8" />
            </div>
          </div>
          <div className="portal-card-body">
            {assignedSubjects.length > 0 ? (
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {assignedSubjects.map((sub, i) => {
                  const col      = GRADS[i % GRADS.length];
                  // sub is a string like "Mathematics"
                  const initials = sub.slice(0, 3).toUpperCase();
                  return (
                    <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px', borderRadius:12, background:col.bg, border:`1px solid ${col.border}`, transition:'transform .2s' }}
                      onMouseEnter={e => e.currentTarget.style.transform='translateX(4px)'}
                      onMouseLeave={e => e.currentTarget.style.transform='translateX(0)'}>
                      {/* Icon */}
                      <div style={{ width:40, height:40, borderRadius:11, background:col.grad, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'JetBrains Mono',monospace", fontWeight:700, fontSize:11, color:'#fff', flexShrink:0, boxShadow:`0 4px 12px ${col.border}`, letterSpacing:'0.05em' }}>
                        {initials}
                      </div>
                      {/* Info */}
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:14, color:'rgba(255,255,255,0.9)', letterSpacing:'-.02em', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                          {sub}
                        </div>
                        <div style={{ fontSize:11, color:'rgba(255,255,255,0.35)', marginTop:2, fontFamily:"'DM Sans',sans-serif" }}>
                          Subject
                        </div>
                      </div>
                      {/* Badge */}
                      <span style={{ fontSize:10.5, fontWeight:700, padding:'3px 9px', borderRadius:6, background:'rgba(255,255,255,0.07)', color:col.color, border:`1px solid ${col.border}`, fontFamily:"'DM Sans',sans-serif", whiteSpace:'nowrap' }}>
                        Assigned
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="portal-empty">
                <div className="portal-empty-icon"><BookOpen size={18} /></div>
                <p className="portal-empty-text">No subjects assigned</p>
                <p style={{ fontSize:11, color:'rgba(255,255,255,0.2)', marginTop:4, fontFamily:"'DM Sans',sans-serif" }}>Ask admin to assign subjects</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── QUICK ACTIONS ── */}
      <div className="portal-card" style={{ animationDelay:'420ms' }}>
        <div className="portal-card-head">
          <div>
            <div className="portal-card-title">Quick Actions</div>
            <div className="portal-card-sub">Get things done fast</div>
          </div>
          <Zap size={20} color="rgba(255,255,255,0.3)" />
        </div>
        <div style={{ padding:'16px 18px', display:'flex', flexDirection:'column', gap:10 }}>
          {[
            { href:'/teacher/attendance', icon:<CheckCircle size={18}/>, label:'Mark Attendance', sub:"Record today's student attendance", bg:'linear-gradient(135deg,#0A1610,#0F2820)', border:'rgba(52,211,153,0.2)', color:'#34D399' },
            { href:'/teacher/marks',      icon:<BarChart3 size={18}/>,   label:'Upload Marks',   sub:'Enter exam scores and results',    bg:'linear-gradient(135deg,#0E0D1E,#151230)', border:'rgba(129,140,248,0.2)', color:'#818CF8' },
          ].map(a => (
            <a key={a.label} href={a.href} className="t-action" style={{ background:a.bg, border:`1.5px solid ${a.border}` }}>
              <div className="t-action-icon" style={{ boxShadow:`0 4px 16px ${a.border}` }}>{a.icon}</div>
              <div>
                <div className="t-action-title" style={{ color:a.color }}>{a.label}</div>
                <div className="t-action-sub">{a.sub}</div>
              </div>
              <div className="t-action-arrow">→</div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}