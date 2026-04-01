import { useEffect, useState } from 'react';
import api from '../../services/api';
import { CheckCircle, XCircle, BookOpen, Users, Save } from 'lucide-react';

const GRADS = [
  'linear-gradient(135deg,#4F46E5,#818CF8)',
  'linear-gradient(135deg,#059669,#34D399)',
  'linear-gradient(135deg,#D97706,#FCD34D)',
  'linear-gradient(135deg,#DB2777,#F472B6)',
  'linear-gradient(135deg,#2563EB,#60A5FA)',
];

export default function TeacherSetupPage() {
  const [profile,    setProfile]    = useState(null);
  const [classes,    setClasses]    = useState([]);
  const [subjects,   setSubjects]   = useState([]);
  const [selClasses, setSelClasses] = useState([]);
  const [selSubjects,setSelSubjects]= useState([]);
  const [loading,    setLoading]    = useState(true);
  const [saving,     setSaving]     = useState(false);
  const [msg,        setMsg]        = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/teachers/me'),
      api.get('/classes'),
      api.get('/subjects'),
    ]).then(([p, c, s]) => {
      const prof = p.data.data;
      setProfile(prof);
      setSelClasses(prof.assignedClasses || []);
      setSelSubjects(prof.subjects || []);
      setClasses(c.data.data || []);
      setSubjects(s.data.data || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggleClass = (cls) => {
    const name = `${cls.name} - ${cls.section}`;
    setSelClasses(prev =>
      prev.includes(name) ? prev.filter(c => c !== name) : [...prev, name]
    );
  };

  const toggleSubject = (sub) => {
    setSelSubjects(prev =>
      prev.includes(sub.name) ? prev.filter(s => s !== sub.name) : [...prev, sub.name]
    );
  };

  const handleSave = async () => {
    setSaving(true); setMsg(null);
    try {
      await api.put('/teachers/me', {
        assignedClasses: selClasses,
        subjects: selSubjects,
      });
      setMsg({ ok: true, text: 'Your classes and subjects have been saved!' });
    } catch (err) {
      setMsg({ ok: false, text: err.response?.data?.message || 'Failed to save' });
    }
    setSaving(false);
  };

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
          <div className="page-breadcrumb">Teacher · Setup</div>
          <h1 className="page-title">My Classes & Subjects</h1>
          <p className="page-subtitle">Select the classes you teach and subjects you handle</p>
        </div>
        <button className="btn-accent" onClick={handleSave} disabled={saving}
          style={{ display:'flex', alignItems:'center', gap:8 }}>
          {saving
            ? <><svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" style={{ animation:'spin .7s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Saving…</>
            : <><Save size={15}/>Save Changes</>}
        </button>
      </div>

      {/* Message */}
      {msg && (
        <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 16px', borderRadius:'var(--r-md)', marginBottom:20, fontSize:13.5, fontWeight:500,
          background: msg.ok ? 'var(--green-soft)' : 'var(--red-soft)',
          color:      msg.ok ? 'var(--green-text)' : 'var(--red-text)',
          border:`1px solid ${msg.ok?'rgba(16,185,129,.25)':'rgba(239,68,68,.25)'}` }}>
          {msg.ok ? <CheckCircle size={16}/> : <XCircle size={16}/>} {msg.text}
        </div>
      )}

      {/* Summary bar */}
      <div style={{ display:'flex', gap:12, marginBottom:24, flexWrap:'wrap' }}>
        {[
          { icon:<Users size={15} color="#fff"/>, label:'Classes Selected', val:selClasses.length, bg:'linear-gradient(135deg,#4F46E5,#818CF8)', shadow:'rgba(79,70,229,0.3)' },
          { icon:<BookOpen size={15} color="#fff"/>, label:'Subjects Selected', val:selSubjects.length, bg:'linear-gradient(135deg,#059669,#34D399)', shadow:'rgba(5,150,105,0.3)' },
        ].map((s,i) => (
          <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'14px 20px', borderRadius:14, background:'var(--bg-surface)', border:'1px solid var(--border-soft)', flex:1, minWidth:200 }}>
            <div style={{ width:36, height:36, borderRadius:10, background:s.bg, boxShadow:`0 4px 12px ${s.shadow}`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{s.icon}</div>
            <div>
              <div style={{ fontSize:22, fontWeight:800, color:'var(--text-primary)', fontFamily:"'Bricolage Grotesque',sans-serif", letterSpacing:'-.03em', lineHeight:1 }}>{s.val}</div>
              <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:3, fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>

        {/* ── Classes ── */}
        <div className="section-card">
          <div style={{ padding:'20px 24px 0' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
              <div style={{ width:32, height:32, borderRadius:9, background:'linear-gradient(135deg,#4F46E5,#818CF8)', display:'flex', alignItems:'center', justifyContent:'center' }}><Users size={15} color="#fff"/></div>
              <div>
                <div style={{ fontSize:14, fontWeight:700, color:'var(--text-primary)', fontFamily:"'Bricolage Grotesque',sans-serif" }}>Select Your Classes</div>
                <div style={{ fontSize:11.5, color:'var(--text-muted)', fontFamily:"'DM Sans',sans-serif" }}>Click to assign classes you teach</div>
              </div>
            </div>
          </div>

          <div style={{ padding:'0 24px 20px', display:'flex', flexDirection:'column', gap:8 }}>
            {classes.length === 0 ? (
              <div style={{ textAlign:'center', padding:'32px 0', color:'var(--text-muted)', fontSize:13 }}>No classes found. Ask admin to add classes.</div>
            ) : classes.map((cls, i) => {
              const name     = `${cls.name} - ${cls.section}`;
              const selected = selClasses.includes(name);
              return (
                <button key={cls._id} onClick={() => toggleClass(cls)}
                  style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px', borderRadius:12, border:`1.5px solid ${selected ? 'rgba(79,70,229,0.4)' : 'var(--border-soft)'}`, background: selected ? 'rgba(79,70,229,0.08)' : 'var(--bg-overlay)', cursor:'pointer', transition:'all .2s', textAlign:'left' }}>
                  {/* Checkbox */}
                  <div style={{ width:20, height:20, borderRadius:6, border:`2px solid ${selected ? '#818CF8' : 'var(--border-mid)'}`, background: selected ? '#818CF8' : 'transparent', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, transition:'all .2s' }}>
                    {selected && <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>}
                  </div>
                  {/* Avatar */}
                  <div style={{ width:36, height:36, borderRadius:10, background:GRADS[i%GRADS.length], display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:800, color:'#fff', fontFamily:"'Bricolage Grotesque',sans-serif", flexShrink:0 }}>
                    {cls.name.slice(0,2).toUpperCase()}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13.5, fontWeight:700, color: selected ? 'rgba(255,255,255,0.9)' : 'var(--text-secondary)', fontFamily:"'Bricolage Grotesque',sans-serif" }}>{name}</div>
                    <div style={{ fontSize:11, color:'var(--text-xmuted)', marginTop:2, fontFamily:"'DM Sans',sans-serif" }}>Grade {cls.grade} · {cls.studentCount || 0} students</div>
                  </div>
                  {selected && (
                    <span style={{ fontSize:10.5, fontWeight:700, padding:'3px 8px', borderRadius:6, background:'rgba(79,70,229,0.15)', color:'#818CF8', border:'1px solid rgba(129,140,248,0.3)', fontFamily:"'DM Sans',sans-serif" }}>ASSIGNED</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Subjects ── */}
        <div className="section-card">
          <div style={{ padding:'20px 24px 0' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
              <div style={{ width:32, height:32, borderRadius:9, background:'linear-gradient(135deg,#059669,#34D399)', display:'flex', alignItems:'center', justifyContent:'center' }}><BookOpen size={15} color="#fff"/></div>
              <div>
                <div style={{ fontSize:14, fontWeight:700, color:'var(--text-primary)', fontFamily:"'Bricolage Grotesque',sans-serif" }}>Select Your Subjects</div>
                <div style={{ fontSize:11.5, color:'var(--text-muted)', fontFamily:"'DM Sans',sans-serif" }}>Click to assign subjects you teach</div>
              </div>
            </div>
          </div>

          <div style={{ padding:'0 24px 20px', display:'flex', flexDirection:'column', gap:8 }}>
            {subjects.length === 0 ? (
              <div style={{ textAlign:'center', padding:'32px 0', color:'var(--text-muted)', fontSize:13 }}>No subjects found. Ask admin to add subjects.</div>
            ) : subjects.map((sub, i) => {
              const selected = selSubjects.includes(sub.name);
              return (
                <button key={sub._id} onClick={() => toggleSubject(sub)}
                  style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px', borderRadius:12, border:`1.5px solid ${selected ? 'rgba(5,150,105,0.4)' : 'var(--border-soft)'}`, background: selected ? 'rgba(5,150,105,0.08)' : 'var(--bg-overlay)', cursor:'pointer', transition:'all .2s', textAlign:'left' }}>
                  <div style={{ width:20, height:20, borderRadius:6, border:`2px solid ${selected ? '#34D399' : 'var(--border-mid)'}`, background: selected ? '#34D399' : 'transparent', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, transition:'all .2s' }}>
                    {selected && <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>}
                  </div>
                  <div style={{ width:36, height:36, borderRadius:10, background:GRADS[i%GRADS.length], display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:800, color:'#fff', fontFamily:"'JetBrains Mono',monospace", flexShrink:0 }}>
                    {(sub.code||sub.name).slice(0,3).toUpperCase()}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13.5, fontWeight:700, color: selected ? 'rgba(255,255,255,0.9)' : 'var(--text-secondary)', fontFamily:"'Bricolage Grotesque',sans-serif" }}>{sub.name}</div>
                    <div style={{ fontSize:11, color:'var(--text-xmuted)', marginTop:2, fontFamily:"'DM Sans',sans-serif" }}>
                      {sub.code} {sub.class?.name ? `· ${sub.class.name}` : ''} · Max: {sub.maxMarks}
                    </div>
                  </div>
                  {selected && (
                    <span style={{ fontSize:10.5, fontWeight:700, padding:'3px 8px', borderRadius:6, background:'rgba(5,150,105,0.15)', color:'#34D399', border:'1px solid rgba(52,211,153,0.3)', fontFamily:"'DM Sans',sans-serif" }}>ASSIGNED</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Save button bottom */}
      <div style={{ display:'flex', justifyContent:'flex-end', marginTop:20 }}>
        <button className="btn-accent" onClick={handleSave} disabled={saving}
          style={{ display:'flex', alignItems:'center', gap:8, padding:'12px 32px' }}>
          {saving
            ? <><svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" style={{ animation:'spin .7s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Saving…</>
            : <><Save size={15}/>Save My Classes & Subjects</>}
        </button>
      </div>
    </div>
  );
}