import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Users, Search, X, Phone, MapPin, Droplets, User, GraduationCap, Calendar, Mail, BookOpen } from 'lucide-react';

const GRADS = [
  { bg:'linear-gradient(135deg,#4F46E5,#818CF8)', shadow:'rgba(79,70,229,0.5)',  ring:'rgba(129,140,248,0.3)' },
  { bg:'linear-gradient(135deg,#059669,#34D399)', shadow:'rgba(5,150,105,0.5)',  ring:'rgba(52,211,153,0.3)'  },
  { bg:'linear-gradient(135deg,#D97706,#FCD34D)', shadow:'rgba(217,119,6,0.5)',  ring:'rgba(252,211,77,0.3)'  },
  { bg:'linear-gradient(135deg,#DB2777,#F472B6)', shadow:'rgba(219,39,119,0.5)', ring:'rgba(244,114,182,0.3)' },
  { bg:'linear-gradient(135deg,#2563EB,#60A5FA)', shadow:'rgba(37,99,235,0.5)',  ring:'rgba(96,165,250,0.3)'  },
  { bg:'linear-gradient(135deg,#7C3AED,#A78BFA)', shadow:'rgba(124,58,237,0.5)', ring:'rgba(167,139,250,0.3)' },
];

const BLOOD_COLORS = {
  'A+':'#FCA5A5','A-':'#FCA5A5','B+':'#93C5FD','B-':'#93C5FD',
  'AB+':'#D8B4FE','AB-':'#D8B4FE','O+':'#6EE7B7','O-':'#6EE7B7',
};

const normalize = str => str?.toLowerCase().trim().replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ') || '';

export default function MyStudentsPage() {
  const [allStudents,  setAllStudents]  = useState([]);
  const [classes,      setClasses]      = useState([]);
  const [teacherProf,  setTeacherProf]  = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [search,       setSearch]       = useState('');
  const [selClass,     setSelClass]     = useState('');
  const [selected,     setSelected]     = useState(null); // student detail modal

  useEffect(() => {
    Promise.all([
      api.get('/students'),
      api.get('/classes'),
      api.get('/teachers/me').catch(() => ({ data:{ data:null } })),
    ]).then(([s, c, t]) => {
      setAllStudents(s.data.data || []);
      const prof = t.data.data;
      setTeacherProf(prof);
      const allClasses = c.data.data || [];
      if (prof?.assignedClasses?.length) {
        const assigned = prof.assignedClasses.map(normalize);
        setClasses(allClasses.filter(c => assigned.some(a =>
          normalize(`${c.name} - ${c.section}`) === a || normalize(c.name) === a
        )));
      } else {
        setClasses(allClasses);
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  // Filter students to teacher's assigned classes
  const myStudents = allStudents.filter(s => {
    if (!teacherProf?.assignedClasses?.length) return true;
    const sc = normalize(s.class?.name || s.className || '');
    return teacherProf.assignedClasses.some(a => {
      const na = normalize(a);
      return sc === na || sc.includes(na) || na.includes(sc);
    });
  });

  // Apply class filter + search
  const filtered = myStudents.filter(s => {
    const matchClass  = !selClass || normalize(s.class?.name || s.className || '') === normalize(selClass);
    const name        = s.user?.name || s.name || '';
    const matchSearch = !search || [name, s.studentId, s.rollNumber, s.class?.name, s.className]
      .some(v => v?.toLowerCase().includes(search.toLowerCase()));
    return matchClass && matchSearch;
  });

  const getName = s => s?.user?.name || s?.name || 'Unknown';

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
            <Users size={14}/> Teacher · My Students
          </div>
          <h1 className="page-title">My Students</h1>
          <p className="page-subtitle">{myStudents.length} students across {classes.length} class{classes.length!==1?'es':''}</p>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))', gap:14, marginBottom:22 }}>
        {classes.map((cls, i) => {
          const count = myStudents.filter(s => {
            const sc = normalize(s.class?.name || s.className || '');
            const cn = normalize(`${cls.name} - ${cls.section}`);
            return sc === cn || sc.includes(cn) || cn.includes(sc);
          }).length;
          const av = GRADS[i % GRADS.length];
          return (
            <div key={cls._id} onClick={() => setSelClass(selClass === `${cls.name} - ${cls.section}` ? '' : `${cls.name} - ${cls.section}`)}
              style={{ padding:'16px 18px', borderRadius:'var(--r-lg)', cursor:'pointer', transition:'all .2s',
                background: selClass === `${cls.name} - ${cls.section}` ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.03)',
                border:`1px solid ${selClass === `${cls.name} - ${cls.section}` ? av.ring : 'rgba(255,255,255,0.07)'}`,
                boxShadow: selClass === `${cls.name} - ${cls.section}` ? `0 0 0 2px ${av.ring}` : 'none' }}>
              <div style={{ fontSize:26, fontWeight:800, color:'var(--text-primary)', fontFamily:"'Bricolage Grotesque',sans-serif", letterSpacing:'-.04em', lineHeight:1 }}>{count}</div>
              <div style={{ fontSize:12, fontWeight:700, color:'var(--text-secondary)', marginTop:5, fontFamily:"'DM Sans',sans-serif" }}>{cls.name} – {cls.section}</div>
              <div style={{ fontSize:10.5, color:'var(--text-muted)', marginTop:2, fontFamily:"'DM Sans',sans-serif" }}>Grade {cls.grade}</div>
            </div>
          );
        })}
      </div>

      {/* Toolbar */}
      <div className="section-card">
        <div className="toolbar">
          <div style={{ display:'flex', gap:10, flex:1, flexWrap:'wrap' }}>
            <div className="search-wrap" style={{ flex:1, maxWidth:320 }}>
              <Search size={13} color="var(--text-muted)"/>
              <input placeholder="Search by name, ID, roll no…" value={search} onChange={e => setSearch(e.target.value)}/>
            </div>
            <select className="input" value={selClass} onChange={e => setSelClass(e.target.value)} style={{ minWidth:180 }}>
              <option value="">All My Classes</option>
              {classes.map(c => <option key={c._id} value={`${c.name} - ${c.section}`}>{c.name} – {c.section}</option>)}
            </select>
            {(search || selClass) && (
              <button onClick={() => { setSearch(''); setSelClass(''); }}
                style={{ padding:'7px 12px', borderRadius:8, border:'1px solid rgba(239,68,68,0.25)', background:'rgba(239,68,68,0.07)', color:'#FCA5A5', cursor:'pointer', fontSize:12, fontWeight:600, fontFamily:"'DM Sans',sans-serif", display:'flex', alignItems:'center', gap:5 }}>
                <X size={12}/> Clear
              </button>
            )}
          </div>
          <span className="result-count">{filtered.length} found</span>
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <div style={{ textAlign:'center', padding:'56px 0' }}>
            <Users size={44} color="var(--border-mid)" style={{ margin:'0 auto 14px', display:'block' }}/>
            <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'var(--text-muted)' }}>No students found</p>
            <p style={{ fontSize:12, color:'var(--text-xmuted)', marginTop:5 }}>
              {myStudents.length === 0 ? 'Ask admin to assign classes to your profile' : 'Try a different search or filter'}
            </p>
          </div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table className="data-table">
              <thead>
                <tr>{['Student','ID','Class','Roll No','Gender','Blood','Parent','Actions'].map(h=><th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => {
                  const name = getName(s);
                  const av   = GRADS[i % GRADS.length];
                  const init = name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
                  return (
                    <tr key={s._id}>
                      {/* Student */}
                      <td style={{ minWidth:220 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                          <div style={{ position:'relative', flexShrink:0 }}>
                            <div style={{ position:'absolute', inset:-3, borderRadius:13, background:av.bg, opacity:.18, filter:'blur(5px)', zIndex:0 }}/>
                            <div style={{ position:'relative', zIndex:1, width:42, height:42, borderRadius:12, background:av.bg, boxShadow:`0 6px 18px ${av.shadow}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:15, color:'#fff', border:`1.5px solid ${av.ring}`, overflow:'hidden' }}>
                              {s.photo ? <img src={s.photo} alt={name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/> : init}
                            </div>
                          </div>
                          <div>
                            <div style={{ fontWeight:700, fontSize:14, color:'var(--text-primary)', letterSpacing:'-.02em' }}>{name}</div>
                            <div style={{ fontSize:11.5, color:'var(--text-xmuted)', marginTop:2, fontFamily:"'DM Sans',sans-serif" }}>{s.user?.email || s.email || '—'}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className="id-badge">{s.studentId||'—'}</span></td>
                      <td><span style={{ fontSize:12, fontWeight:600, color:'var(--text-secondary)', background:'var(--bg-overlay)', padding:'3px 9px', borderRadius:6, border:'1px solid var(--border-soft)', whiteSpace:'nowrap' }}>{s.class?.name||s.className||'—'}</span></td>
                      <td style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:13, fontWeight:700, color:'var(--text-secondary)' }}>{s.rollNumber||'—'}</td>
                      <td style={{ fontSize:12.5, color:'var(--text-secondary)', textTransform:'capitalize' }}>{s.gender||'—'}</td>
                      <td>
                        {s.bloodGroup
                          ? <span style={{ fontFamily:"'JetBrains Mono',monospace", fontWeight:700, fontSize:12, padding:'3px 9px', borderRadius:7, background:`${BLOOD_COLORS[s.bloodGroup]}18`, color:BLOOD_COLORS[s.bloodGroup]||'var(--text-secondary)', border:`1px solid ${BLOOD_COLORS[s.bloodGroup]}30` }}>{s.bloodGroup}</span>
                          : <span style={{ color:'var(--text-xmuted)' }}>—</span>}
                      </td>
                      <td style={{ fontSize:13, color:'var(--text-secondary)' }}>{s.parentName||'—'}</td>
                      <td>
                        <button onClick={() => setSelected(s)}
                          style={{ padding:'6px 14px', fontSize:11.5, fontWeight:600, borderRadius:8, border:'1px solid var(--border-mid)', background:'var(--bg-overlay)', color:'var(--text-secondary)', cursor:'pointer', transition:'all 140ms', fontFamily:"'DM Sans',sans-serif" }}
                          onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--accent)';e.currentTarget.style.color='var(--accent-text)';e.currentTarget.style.background='var(--accent-soft)';}}
                          onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border-mid)';e.currentTarget.style.color='var(--text-secondary)';e.currentTarget.style.background='var(--bg-overlay)';}}>
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Student Detail Modal ── */}
      {selected && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSelected(null)}>
          <div className="modal" style={{ maxWidth:600 }}>
            <div className="modal-head">
              <h2 className="modal-title">Student Profile</h2>
              <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="modal-body">
              {(() => {
                const s    = selected;
                const name = getName(s);
                const av   = GRADS[allStudents.indexOf(s) % GRADS.length];
                const init = name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();

                const Field = ({ icon, label, value }) => (
                  <div style={{ display:'flex', alignItems:'flex-start', gap:10, padding:'10px 12px', borderRadius:10, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ color:'var(--text-muted)', flexShrink:0, marginTop:1 }}>{icon}</div>
                    <div>
                      <div style={{ fontSize:10, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--text-xmuted)', marginBottom:2, fontFamily:"'DM Sans',sans-serif" }}>{label}</div>
                      <div style={{ fontSize:13.5, fontWeight:600, color:'var(--text-primary)', fontFamily:"'DM Sans',sans-serif" }}>{value || <span style={{ color:'var(--text-xmuted)', fontWeight:400 }}>Not provided</span>}</div>
                    </div>
                  </div>
                );

                return (
                  <>
                    {/* Profile header */}
                    <div style={{ display:'flex', alignItems:'center', gap:16, padding:'16px', borderRadius:14, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', marginBottom:20 }}>
                      <div style={{ position:'relative', flexShrink:0 }}>
                        <div style={{ position:'absolute', inset:-4, borderRadius:18, background:av.bg, opacity:.2, filter:'blur(8px)' }}/>
                        <div style={{ position:'relative', width:72, height:72, borderRadius:18, background:av.bg, boxShadow:`0 8px 24px ${av.shadow}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:24, color:'#fff', border:`2px solid ${av.ring}`, overflow:'hidden' }}>
                          {s.photo ? <img src={s.photo} alt={name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/> : init}
                        </div>
                      </div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:20, color:'var(--text-primary)', letterSpacing:'-.03em' }}>{name}</div>
                        <div style={{ fontSize:12.5, color:'var(--text-muted)', marginTop:3, fontFamily:"'DM Sans',sans-serif" }}>{s.user?.email || s.email || '—'}</div>
                        <div style={{ display:'flex', gap:8, marginTop:8, flexWrap:'wrap' }}>
                          <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:6, background:'var(--accent-soft)', color:'var(--accent-text)', border:'1px solid rgba(139,92,246,0.25)', fontFamily:"'DM Sans',sans-serif" }}>{s.studentId}</span>
                          <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:6, background:'rgba(255,255,255,0.06)', color:'rgba(255,255,255,0.5)', border:'1px solid rgba(255,255,255,0.1)', fontFamily:"'JetBrains Mono',monospace" }}>{s.class?.name||s.className||'No Class'}</span>
                          {s.rollNumber && <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:6, background:'rgba(255,255,255,0.04)', color:'rgba(255,255,255,0.4)', border:'1px solid rgba(255,255,255,0.08)', fontFamily:"'JetBrains Mono',monospace" }}>Roll #{s.rollNumber}</span>}
                        </div>
                      </div>
                      {s.bloodGroup && (
                        <div style={{ textAlign:'center', flexShrink:0 }}>
                          <div style={{ fontSize:22, fontWeight:800, color:BLOOD_COLORS[s.bloodGroup]||'var(--text-primary)', fontFamily:"'Bricolage Grotesque',sans-serif" }}>{s.bloodGroup}</div>
                          <div style={{ fontSize:10, color:'var(--text-muted)', marginTop:2, fontFamily:"'DM Sans',sans-serif" }}>Blood Group</div>
                        </div>
                      )}
                    </div>

                    {/* Personal Info */}
                    <div style={{ marginBottom:14 }}>
                      <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--text-xmuted)', marginBottom:10, fontFamily:"'DM Sans',sans-serif" }}>Personal Information</div>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                        <Field icon={<User size={14}/>}         label="Full Name"      value={name} />
                        <Field icon={<User size={14}/>}         label="Gender"         value={s.gender} />
                        <Field icon={<Phone size={14}/>}        label="Phone"          value={s.phone} />
                        <Field icon={<Mail size={14}/>}         label="Email"          value={s.user?.email||s.email} />
                        <Field icon={<Droplets size={14}/>}     label="Blood Group"    value={s.bloodGroup} />
                        <Field icon={<Calendar size={14}/>}     label="Admission Date" value={s.admissionDate ? new Date(s.admissionDate).toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'}) : null} />
                        <div style={{ gridColumn:'span 2' }}>
                          <Field icon={<MapPin size={14}/>}     label="Address"        value={s.address} />
                        </div>
                      </div>
                    </div>

                    {/* Academic Info */}
                    <div style={{ marginBottom:14 }}>
                      <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--text-xmuted)', marginBottom:10, fontFamily:"'DM Sans',sans-serif" }}>Academic Information</div>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                        <Field icon={<GraduationCap size={14}/>} label="Class"       value={s.class?.name||s.className} />
                        <Field icon={<BookOpen size={14}/>}      label="Roll Number" value={s.rollNumber} />
                      </div>
                    </div>

                    {/* Parent Info */}
                    <div>
                      <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--text-xmuted)', marginBottom:10, fontFamily:"'DM Sans',sans-serif" }}>Parent / Guardian</div>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                        <Field icon={<User size={14}/>}  label="Parent Name"  value={s.parentName} />
                        <Field icon={<Phone size={14}/>} label="Parent Phone" value={s.parentPhone} />
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}