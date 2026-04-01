import { useEffect, useState } from 'react';
import api from '../../services/api';
import { UserCog } from "lucide-react";

const defaultForm = { name:'', email:'', phone:'', qualification:'', subjects:[], assignedClasses:[], address:'', salary:'' };

const avatarGrads = [
  { bg:'linear-gradient(135deg,#059669,#34D399)', shadow:'rgba(5,150,105,0.5)',  ring:'rgba(52,211,153,0.3)'  },
  { bg:'linear-gradient(135deg,#4F46E5,#818CF8)', shadow:'rgba(79,70,229,0.5)',  ring:'rgba(129,140,248,0.3)' },
  { bg:'linear-gradient(135deg,#D97706,#FCD34D)', shadow:'rgba(217,119,6,0.5)',  ring:'rgba(252,211,77,0.3)'  },
  { bg:'linear-gradient(135deg,#DB2777,#F472B6)', shadow:'rgba(219,39,119,0.5)', ring:'rgba(244,114,182,0.3)' },
  { bg:'linear-gradient(135deg,#2563EB,#60A5FA)', shadow:'rgba(37,99,235,0.5)',  ring:'rgba(96,165,250,0.3)'  },
];

const specializationColors = [
  { bg:'rgba(52,211,153,0.1)',  text:'#6EE7B7', border:'rgba(52,211,153,0.2)'  },
  { bg:'rgba(129,140,248,0.1)', text:'#C7D2FE', border:'rgba(129,140,248,0.2)' },
  { bg:'rgba(252,211,77,0.1)',  text:'#FDE68A', border:'rgba(252,211,77,0.2)'  },
  { bg:'rgba(244,114,182,0.1)', text:'#FBCFE8', border:'rgba(244,114,182,0.2)' },
  { bg:'rgba(96,165,250,0.1)',  text:'#BFDBFE', border:'rgba(96,165,250,0.2)'  },
];

const F = ({ label, value, onChange, placeholder, type='text', col2, children }) => (
  <div style={col2 ? { gridColumn:'span 2' } : {}}>
    <label className="label">{label}</label>
    {children || (type === 'textarea'
      ? <textarea className="input" rows={2} placeholder={placeholder} value={value} onChange={onChange} style={{ resize:'vertical' }} />
      : <input type={type} className="input" placeholder={placeholder} value={value} onChange={onChange} />)}
  </div>
);

export default function TeachersPage() {
  const [teachers,      setTeachers]      = useState([]);
  const [subjectList,   setSubjectList]   = useState([]); // all subjects from DB
  const [loading,       setLoading]       = useState(true);
  const [modal,         setModal]         = useState(null);
  const [selected,      setSelected]      = useState(null);
  const [form,          setForm]          = useState(defaultForm);
  const [saving,        setSaving]        = useState(false);
  const [search,        setSearch]        = useState('');
  const [error,         setError]         = useState('');
  const [modalPhoto,    setModalPhoto]    = useState(null);
  const [subjectInput,  setSubjectInput]  = useState('');
  const [showSuggest,   setShowSuggest]   = useState(false);

  const [classList, setClassList] = useState([]);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const [tRes, sRes, cRes] = await Promise.all([api.get('/teachers'), api.get('/subjects'), api.get('/classes')]);
      setTeachers(tRes.data.data || []);
      setSubjectList(sRes.data.data || []);
      setClassList(cRes.data.data || []);
    } catch { setTeachers([]); }
    setLoading(false);
  };
  useEffect(() => { fetchTeachers(); }, []);

  const openAdd  = () => { setForm(defaultForm); setSelected(null); setError(''); setModalPhoto(null); setModal('add'); };
  const openEdit = t => {
    setSelected(t);
    setForm({ name:t.user?.name||t.name||'', email:t.user?.email||t.email||'', phone:t.phone||'', qualification:t.qualification||'', subjects: t.subjects||[], assignedClasses: t.assignedClasses||[], address:t.address||'', salary:t.salary||'' });
    setError(''); setModalPhoto(t.photo || null); setModal('edit');
  };

  const handleSubmit = async e => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { ...form };
      if (modalPhoto) payload.photo = modalPhoto;
      modal === 'add' ? await api.post('/teachers', payload) : await api.put(`/teachers/${selected._id}`, payload);
      setModal(null); fetchTeachers();
    } catch (err) { setError(err.response?.data?.message || 'Something went wrong'); }
    setSaving(false);
  };

  const handleDelete = async () => {
    setSaving(true); setError('');
    try { await api.delete(`/teachers/${selected._id}`); setModal(null); fetchTeachers(); }
    catch (err) { setError(err.response?.data?.message || 'Error deleting'); }
    setSaving(false);
  };

  const filtered = teachers.filter(t =>
    [t.user?.name, t.name, t.user?.email, t.email, t.teacherId, t.qualification, ...(t.subjects||[])].some(v => v?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      {/* ── Page header ── */}
      <div className="page-header">
        <div>
          <div className="page-breadcrumb" style={{ display:'flex', alignItems:'center', gap:'6px' }}>
            <UserCog size={14}/> Admin · Teachers
          </div>
          <h1 className="page-title">Teachers</h1>
          <p className="page-subtitle">{teachers.length} registered teachers</p>
        </div>
        <button className="btn-accent" onClick={openAdd} style={{ display:'flex', alignItems:'center', gap:8, background:'linear-gradient(135deg,#059669,#34D399)', boxShadow:'0 6px 20px rgba(52,211,153,0.3)' }}>
          <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Teacher
        </button>
      </div>

      <div className="section-card">
        {/* Toolbar */}
        <div className="toolbar">
          <div className="search-wrap">
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" style={{ color:'var(--text-muted)', flexShrink:0 }}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input placeholder="Search by name, email, subject, qualification…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <span className="result-count">{filtered.length} found</span>
        </div>

        <div style={{ overflowX:'auto' }}>
          <table className="data-table">
            <thead>
              <tr>{['Teacher','ID','Assigned Classes','Subjects Taught','Qualification','Phone','Status','Actions'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7}>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'52px 0', gap:12 }}>
                    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#34D399" strokeWidth={2} strokeLinecap="round" style={{ animation:'spin 0.8s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                    <span style={{ fontSize:13, color:'var(--text-muted)', fontFamily:"'DM Sans',sans-serif" }}>Loading teachers…</span>
                  </div>
                </td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7}>
                  <div style={{ textAlign:'center', padding:'52px 0' }}>
                    <svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke="var(--border-mid)" strokeWidth={1.25} strokeLinecap="round" style={{ margin:'0 auto 14px', display:'block' }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'var(--text-muted)', letterSpacing:'-0.02em' }}>No teachers found</p>
                    <p style={{ fontSize:12, color:'var(--text-xmuted)', marginTop:5, fontFamily:"'DM Sans',sans-serif" }}>{search ? 'Try a different search term' : 'Click "Add Teacher" to register your first teacher'}</p>
                  </div>
                </td></tr>
              ) : filtered.map((t, i) => {
                const name     = t.user?.name || t.name || 'Unknown';
                const email    = t.user?.email || t.email || '';
                const initials = name.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
                const av       = avatarGrads[i % avatarGrads.length];
                const sc       = specializationColors[i % specializationColors.length];
                const photoUrl = t.photo || null;

                return (
                  <tr key={t._id} style={{ animationDelay:`${i * 35}ms` }}>

                    {/* ══ TEACHER CELL ══ */}
                    <td style={{ minWidth:220 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:13 }}>

                        {/* Avatar with glow ring */}
                        <div style={{ position:'relative', flexShrink:0 }}>
                          {/* Glow blur */}
                          <div style={{ position:'absolute', inset:-3, borderRadius:15, background:av.bg, opacity:0.25, filter:'blur(6px)', zIndex:0 }} />
                          {/* Avatar */}
                          <div style={{
                            position:'relative', zIndex:1,
                            width:44, height:44, borderRadius:13,
                            background:av.bg,
                            boxShadow:`0 6px 18px ${av.shadow}`,
                            display:'flex', alignItems:'center', justifyContent:'center',
                            fontFamily:"'Bricolage Grotesque',sans-serif",
                            fontWeight:800, fontSize:16, color:'#fff',
                            letterSpacing:'-0.03em',
                            border:`1.5px solid ${av.ring}`,
                            transition:'transform 0.25s cubic-bezier(0.34,1.56,0.64,1)',
                            cursor:'default',
                          }}
                          onMouseEnter={e => e.currentTarget.style.transform='scale(1.1) rotate(-5deg)'}
                          onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}
                          >
                            {photoUrl
                              ? <img src={photoUrl} alt={name} style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:11 }}/>
                              : initials
                            }
                          </div>
                        </div>

                        {/* Name + meta */}
                        <div style={{ minWidth:0 }}>
                          <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:14.5, color:'rgba(255,255,255,0.93)', letterSpacing:'-0.025em', lineHeight:1.2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                            {name}
                          </div>

                          {/* Email */}
                          <div style={{ fontSize:11.5, color:'rgba(255,255,255,0.32)', marginTop:3, display:'flex', alignItems:'center', gap:5, fontFamily:"'DM Sans',sans-serif", overflow:'hidden' }}>
                            <svg width={9} height={9} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" style={{ flexShrink:0, opacity:0.5 }}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                            <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                              {email || <span style={{ opacity:0.4, fontStyle:'italic' }}>No email</span>}
                            </span>
                          </div>

                          {/* Tags: subjects + qualification */}
                          {((t.subjects?.length) || t.qualification) && (
                            <div style={{ display:'flex', alignItems:'center', gap:5, marginTop:5, flexWrap:'wrap' }}>
                              {(t.subjects||[]).slice(0,2).map((sub,si) => (
                                <span key={si} style={{ fontSize:10, fontWeight:700, letterSpacing:'0.04em', padding:'2px 7px', borderRadius:5, background:av.ring, color:'rgba(255,255,255,0.75)', border:`1px solid ${av.ring}`, fontFamily:"'DM Sans',sans-serif" }}>
                                  {sub}
                                </span>
                              ))}
                              {(t.subjects||[]).length > 2 && (
                                <span style={{ fontSize:10, fontWeight:700, padding:'2px 7px', borderRadius:5, background:'rgba(255,255,255,0.06)', color:'rgba(255,255,255,0.4)', border:'1px solid rgba(255,255,255,0.08)', fontFamily:"'DM Sans',sans-serif" }}>
                                  +{t.subjects.length - 2} more
                                </span>
                              )}
                              {t.qualification && (
                                <span style={{ fontSize:10, fontWeight:600, letterSpacing:'0.03em', padding:'2px 7px', borderRadius:5, background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.4)', border:'1px solid rgba(255,255,255,0.07)', fontFamily:"'DM Sans',sans-serif" }}>
                                  {t.qualification}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* ID */}
                    <td>
                      <span className="id-badge" style={{ background:'rgba(52,211,153,0.08)', color:'#6EE7B7', borderColor:'rgba(52,211,153,0.2)' }}>
                        {t.teacherId || '—'}
                      </span>
                    </td>

                    {/* Assigned Classes */}
                    <td style={{ minWidth:160 }}>
                      {(t.assignedClasses||[]).length > 0
                        ? <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                            {(t.assignedClasses||[]).slice(0,2).map((cls,ci) => (
                              <span key={ci} style={{ fontSize:11.5, fontWeight:600, padding:'3px 9px', borderRadius:7, background:'rgba(79,70,229,0.1)', color:'#818CF8', border:'1px solid rgba(129,140,248,0.25)', whiteSpace:'nowrap', fontFamily:"'DM Sans',sans-serif", display:'inline-block' }}>
                                {cls}
                              </span>
                            ))}
                            {(t.assignedClasses||[]).length > 2 && (
                              <span style={{ fontSize:11.5, fontWeight:600, padding:'3px 9px', borderRadius:7, background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.35)', border:'1px solid rgba(255,255,255,0.08)', fontFamily:"'DM Sans',sans-serif", display:'inline-block' }}>
                                +{t.assignedClasses.length - 2} more
                              </span>
                            )}
                          </div>
                        : <span style={{ color:'rgba(255,255,255,0.2)', fontSize:12 }}>Not assigned</span>
                      }
                    </td>

                    {/* Subjects Taught */}
                    <td style={{ minWidth:180 }}>
                      {(t.subjects||[]).length > 0
                        ? <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                            {t.subjects.map((sub,si) => (
                              <span key={si} style={{ display:'inline-flex', alignItems:'center', gap:4, fontSize:11.5, fontWeight:600, padding:'3px 9px', borderRadius:7, background:sc.bg, color:sc.text, border:`1px solid ${sc.border}`, whiteSpace:'nowrap', fontFamily:"'DM Sans',sans-serif" }}>
                                <svg width={9} height={9} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                                {sub}
                              </span>
                            ))}
                          </div>
                        : <span style={{ color:'rgba(255,255,255,0.2)', fontSize:12 }}>Not assigned</span>
                      }
                    </td>

                    {/* Qualification */}
                    <td>
                      <span style={{ fontSize:13, color:'var(--text-secondary)', fontWeight:500 }}>
                        {t.qualification || <span style={{ color:'var(--text-xmuted)' }}>—</span>}
                      </span>
                    </td>


                    <td>
                      <span style={{ fontSize:12, color:'var(--text-secondary)', fontFamily:"'JetBrains Mono',monospace" }}>
                        {t.phone || <span style={{ color:'var(--text-xmuted)', fontFamily:"'DM Sans',sans-serif" }}>—</span>}
                      </span>
                    </td>

                    {/* Status */}
                    <td>
                      <span className="status-badge" style={{ background:'rgba(52,211,153,0.1)', color:'#6EE7B7', border:'1px solid rgba(52,211,153,0.2)' }}>
                        <span className="status-led" style={{ background:'#34D399', boxShadow:'0 0 6px rgba(52,211,153,0.6)' }} />
                        Active
                      </span>
                    </td>

                    {/* Actions */}
                    <td>
                      <div style={{ display:'flex', gap:6 }}>
                        <button
                          onClick={() => openEdit(t)}
                          style={{ padding:'6px 14px', fontSize:11.5, fontWeight:600, borderRadius:8, border:'1px solid var(--border-mid)', background:'var(--bg-overlay)', color:'var(--text-secondary)', cursor:'pointer', transition:'all 140ms', whiteSpace:'nowrap', fontFamily:"'DM Sans',sans-serif" }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(52,211,153,0.4)'; e.currentTarget.style.color='#6EE7B7'; e.currentTarget.style.background='rgba(52,211,153,0.08)'; }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border-mid)'; e.currentTarget.style.color='var(--text-secondary)'; e.currentTarget.style.background='var(--bg-overlay)'; }}
                        >Edit</button>
                        <button
                          onClick={() => { setSelected(t); setError(''); setModal('delete'); }}
                          style={{ padding:'6px 14px', fontSize:11.5, fontWeight:600, borderRadius:8, border:'1px solid rgba(239,68,68,0.2)', background:'rgba(239,68,68,0.06)', color:'rgba(248,113,113,0.8)', cursor:'pointer', transition:'all 140ms', whiteSpace:'nowrap', fontFamily:"'DM Sans',sans-serif" }}
                          onMouseEnter={e => { e.currentTarget.style.background='rgba(239,68,68,0.15)'; e.currentTarget.style.color='#FCA5A5'; e.currentTarget.style.borderColor='rgba(239,68,68,0.4)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background='rgba(239,68,68,0.06)'; e.currentTarget.style.color='rgba(248,113,113,0.8)'; e.currentTarget.style.borderColor='rgba(239,68,68,0.2)'; }}
                        >Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Add / Edit Modal ── */}
      {(modal === 'add' || modal === 'edit') && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-head">
              <h2 className="modal-title">{modal === 'add' ? 'Add New Teacher' : 'Edit Teacher'}</h2>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              {error && <div className="alert-error">{error}</div>}

              {/* Live avatar preview + photo upload */}
              <div style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 16px', marginBottom:16, borderRadius:12, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)' }}>
                {(() => {
                  const idx = form.name ? Math.abs(form.name.charCodeAt(0)) % avatarGrads.length : 0;
                  const av  = avatarGrads[idx];
                  const ini = form.name ? form.name.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() : '?';
                  return (
                    <>
                      <label style={{ position:'relative', flexShrink:0, cursor:'pointer' }} title="Click to upload photo">
                        <input type="file" accept="image/*" style={{ display:'none' }}
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => setModalPhoto(reader.result);
                            reader.readAsDataURL(file);
                          }}
                        />
                        <div style={{ width:52, height:52, borderRadius:13, background:av.bg, boxShadow:`0 6px 18px ${av.shadow}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:18, color:'#fff', letterSpacing:'-0.03em', border:`1.5px solid ${av.ring}`, overflow:'hidden' }}>
                          {modalPhoto
                            ? <img src={modalPhoto} alt="avatar" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                            : ini
                          }
                        </div>
                        <div style={{ position:'absolute', bottom:-4, right:-4, width:18, height:18, borderRadius:'50%', background:'#059669', border:'2px solid #13151c', display:'flex', alignItems:'center', justifyContent:'center' }}>
                          <svg width={9} height={9} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                        </div>
                      </label>
                      <div>
                        <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, color:'rgba(255,255,255,0.9)', letterSpacing:'-0.03em' }}>{form.name || 'Teacher Name'}</div>
                        <div style={{ fontSize:11.5, color:'rgba(255,255,255,0.35)', marginTop:3, fontFamily:"'DM Sans',sans-serif" }}>
                          {form.email || 'No email set'}{form.subjects?.length ? ` · ${form.subjects.join(', ')}` : ''}
                        </div>
                        <div style={{ fontSize:10.5, color:'rgba(255,255,255,0.2)', marginTop:3, fontFamily:"'DM Sans',sans-serif" }}>Click avatar to upload photo</div>
                      </div>
                    </>
                  );
                })()}
              </div>

              <form onSubmit={handleSubmit}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                  <F label="Full Name *"    placeholder="Dr. Jane Smith"        value={form.name}           onChange={e => setForm(p => ({ ...p, name:e.target.value }))} />
                  <F label="Email"          placeholder="jane@school.com"       value={form.email}          onChange={e => setForm(p => ({ ...p, email:e.target.value }))} type="email" />
                  <F label="Phone"          placeholder="+91 9876543210"        value={form.phone}          onChange={e => setForm(p => ({ ...p, phone:e.target.value }))} />
                  <F label="Qualification"  placeholder="M.Sc, B.Ed…"          value={form.qualification}  onChange={e => setForm(p => ({ ...p, qualification:e.target.value }))} />
                  <div style={{ gridColumn:'span 2' }}>
                    <label className="label">Assign Subjects <span style={{ fontWeight:400, fontSize:11, color:'rgba(255,255,255,0.25)', textTransform:'none', letterSpacing:0 }}>(select subjects this teacher teaches)</span></label>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:8, padding:'10px 12px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, minHeight:46 }}>
                      {subjectList.map((sub, si) => {
                        const sel = (form.subjects||[]).includes(sub.name);
                        return (
                          <button key={sub._id} type="button"
                            onClick={() => setForm(p => ({ ...p, subjects: sel ? p.subjects.filter(s => s !== sub.name) : [...(p.subjects||[]), sub.name] }))}
                            style={{ display:'inline-flex', alignItems:'center', gap:5, fontSize:12, fontWeight:600, padding:'5px 11px', borderRadius:8, cursor:'pointer', transition:'all .15s',
                              background: sel ? 'rgba(5,150,105,0.15)' : 'rgba(255,255,255,0.05)',
                              color:      sel ? '#34D399' : 'rgba(255,255,255,0.4)',
                              border:     `1px solid ${sel ? 'rgba(52,211,153,0.4)' : 'rgba(255,255,255,0.08)'}`,
                              fontFamily:"'DM Sans',sans-serif" }}>
                            {sel && <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>}
                            {sub.name}
                            {sub.code && <span style={{ fontSize:10, opacity:0.5, fontFamily:"'JetBrains Mono',monospace" }}>({sub.code})</span>}
                          </button>
                        );
                      })}
                      {subjectList.length === 0 && <span style={{ fontSize:12, color:'rgba(255,255,255,0.2)', fontFamily:"'DM Sans',sans-serif" }}>No subjects found. Add subjects first.</span>}
                    </div>
                  </div>

                  {/* Assign Classes */}
                  <div style={{ gridColumn:'span 2' }}>
                    <label className="label">Assign Classes <span style={{ fontWeight:400, fontSize:11, color:'rgba(255,255,255,0.25)', textTransform:'none', letterSpacing:0 }}>(select all classes this teacher handles)</span></label>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:8, padding:'10px 12px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, minHeight:46 }}>
                      {classList.map((cls, ci) => {
                        const name = `${cls.name} - ${cls.section}`;
                        const sel  = (form.assignedClasses||[]).includes(name);
                        return (
                          <button key={cls._id} type="button"
                            onClick={() => setForm(p => ({ ...p, assignedClasses: sel ? p.assignedClasses.filter(c => c !== name) : [...(p.assignedClasses||[]), name] }))}
                            style={{ display:'inline-flex', alignItems:'center', gap:5, fontSize:12, fontWeight:600, padding:'5px 11px', borderRadius:8, cursor:'pointer', transition:'all .15s',
                              background: sel ? 'rgba(79,70,229,0.15)' : 'rgba(255,255,255,0.05)',
                              color:      sel ? '#818CF8' : 'rgba(255,255,255,0.4)',
                              border:     `1px solid ${sel ? 'rgba(129,140,248,0.4)' : 'rgba(255,255,255,0.08)'}`,
                              fontFamily:"'DM Sans',sans-serif" }}>
                            {sel && <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>}
                            {name}
                          </button>
                        );
                      })}
                      {classList.length === 0 && <span style={{ fontSize:12, color:'rgba(255,255,255,0.2)', fontFamily:"'DM Sans',sans-serif" }}>No classes found. Add classes first.</span>}
                    </div>
                  </div>
                  <F label="Salary"         placeholder="e.g. 45000"            value={form.salary}         onChange={e => setForm(p => ({ ...p, salary:e.target.value }))} type="number" />
                  <F label="Address" type="textarea" placeholder="Full address"  value={form.address}        onChange={e => setForm(p => ({ ...p, address:e.target.value }))} col2 />
                </div>
                <div className="modal-footer">
                  <button type="submit" className="btn-accent" style={{ flex:1, background:'linear-gradient(135deg,#059669,#34D399)', boxShadow:'0 6px 20px rgba(52,211,153,0.3)' }} disabled={saving}>
                    {saving ? 'Saving…' : modal === 'add' ? 'Add Teacher' : 'Save Changes'}
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Modal ── */}
      {modal === 'delete' && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="del-modal">
            <div style={{ width:52, height:52, borderRadius:14, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
              <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#F87171" strokeWidth={2} strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </div>
            <h3 className="del-title">Delete Teacher?</h3>
            <p className="del-sub">Permanently delete <strong style={{ color:'var(--text-primary)' }}>{selected?.user?.name || selected?.name}</strong>? This cannot be undone.</p>
            {error && <p style={{ color:'#FCA5A5', fontSize:13, marginBottom:12, textAlign:'center' }}>{error}</p>}
            <div style={{ display:'flex', gap:10 }}>
              <button onClick={handleDelete} disabled={saving} style={{ flex:1, padding:'10px', borderRadius:9, border:'none', background:'linear-gradient(135deg,#dc2626,#ef4444)', color:'#fff', fontWeight:700, fontSize:13.5, cursor:saving?'not-allowed':'pointer', opacity:saving?0.7:1, fontFamily:"'DM Sans',sans-serif" }}>
                {saving ? 'Deleting…' : 'Yes, Delete'}
              </button>
              <button onClick={() => setModal(null)} style={{ flex:1, padding:'10px', borderRadius:9, border:'1px solid var(--border-mid)', background:'var(--bg-overlay)', color:'var(--text-secondary)', fontWeight:600, fontSize:13.5, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}