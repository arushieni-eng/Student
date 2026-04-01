import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Users } from "lucide-react";

const defaultForm = { name:'', email:'', phone:'', className:'', rollNumber:'', gender:'', bloodGroup:'', address:'', parentName:'', parentPhone:'' };

const avatarGrads = [
  { bg:'linear-gradient(135deg,#4F46E5,#818CF8)', shadow:'rgba(79,70,229,0.5)',  ring:'rgba(129,140,248,0.3)' },
  { bg:'linear-gradient(135deg,#059669,#34D399)', shadow:'rgba(5,150,105,0.5)',  ring:'rgba(52,211,153,0.3)'  },
  { bg:'linear-gradient(135deg,#D97706,#FCD34D)', shadow:'rgba(217,119,6,0.5)',  ring:'rgba(252,211,77,0.3)'  },
  { bg:'linear-gradient(135deg,#DB2777,#F472B6)', shadow:'rgba(219,39,119,0.5)', ring:'rgba(244,114,182,0.3)' },
  { bg:'linear-gradient(135deg,#2563EB,#60A5FA)', shadow:'rgba(37,99,235,0.5)',  ring:'rgba(96,165,250,0.3)'  },
];

const bloodColors = {
  'A+':'rgba(239,68,68,0.1)','A-':'rgba(239,68,68,0.1)',
  'B+':'rgba(59,130,246,0.1)','B-':'rgba(59,130,246,0.1)',
  'AB+':'rgba(168,85,247,0.1)','AB-':'rgba(168,85,247,0.1)',
  'O+':'rgba(16,185,129,0.1)','O-':'rgba(16,185,129,0.1)',
};
const bloodText = {
  'A+':'#FCA5A5','A-':'#FCA5A5','B+':'#93C5FD','B-':'#93C5FD',
  'AB+':'#D8B4FE','AB-':'#D8B4FE','O+':'#6EE7B7','O-':'#6EE7B7',
};

const genderIcon = {
  male:   <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><circle cx="10" cy="14" r="5"/><path d="M19 5l-5.5 5.5M19 5h-5M19 5v5"/></svg>,
  female: <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><circle cx="12" cy="9" r="5"/><line x1="12" y1="14" x2="12" y2="21"/><line x1="9" y1="18" x2="15" y2="18"/></svg>,
};

const F = ({ label, value, onChange, placeholder, type='text', col2, children }) => (
  <div style={col2 ? { gridColumn:'span 2' } : {}}>
    <label className="label">{label}</label>
    {children || (type === 'textarea'
      ? <textarea className="input" rows={2} placeholder={placeholder} value={value} onChange={onChange} style={{ resize:'vertical' }} />
      : <input type={type} className="input" placeholder={placeholder} value={value} onChange={onChange} />)}
  </div>
);

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [modal,    setModal]    = useState(null);
  const [selected, setSelected] = useState(null);
  const [form,     setForm]     = useState(defaultForm);
  const [saving,   setSaving]   = useState(false);
  const [search,   setSearch]   = useState('');
  const [error,    setError]    = useState('');
  const [modalPhoto, setModalPhoto] = useState(null);
  const [photoFile,  setPhotoFile]  = useState(null); // actual File object for upload

  const fetchStudents = async () => {
    setLoading(true);
    try { const { data } = await api.get('/students'); setStudents(data.data || []); }
    catch { setStudents([]); }
    setLoading(false);
  };
  useEffect(() => { fetchStudents(); }, []);

  const openAdd  = () => { setForm(defaultForm); setSelected(null); setError(''); setModalPhoto(null); setPhotoFile(null); setModal('add'); };
  const openEdit = s => {
    setSelected(s);
    setForm({ name:s.user?.name||s.name||'', email:s.user?.email||s.email||'', phone:s.phone||'', className:s.class?.name||s.className||'', rollNumber:s.rollNumber||'', gender:s.gender||'', bloodGroup:s.bloodGroup||'', address:s.address||'', parentName:s.parentName||'', parentPhone:s.parentPhone||'' });
    setError(''); setModalPhoto(s.photo || null); setPhotoFile(null); setModal('edit');
  };

  const handleSubmit = async e => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      let response;
      // If a NEW file was selected (photoFile state), send as multipart/form-data
      if (photoFile) {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => v !== undefined && v !== '' && fd.append(k, v));
        fd.append('photo', photoFile);
        response = modal === 'add'
          ? await api.post('/students', fd)
          : await api.put(`/students/${selected._id}`, fd);
      } else {
        // No new file — send JSON (keeps existing photo URL or clears it)
        const payload = { ...form };
        if (modalPhoto) payload.photo = modalPhoto;
        response = modal === 'add'
          ? await api.post('/students', payload)
          : await api.put(`/students/${selected._id}`, payload);
      }
      setModal(null); fetchStudents();
    } catch (err) { setError(err.response?.data?.message || 'Something went wrong'); }
    setSaving(false);
  };

  const handleDelete = async () => {
    setSaving(true); setError('');
    try { await api.delete(`/students/${selected._id}`); setModal(null); fetchStudents(); }
    catch (err) { setError(err.response?.data?.message || 'Error deleting'); }
    setSaving(false);
  };

  const filtered = students.filter(s =>
    [s.user?.name, s.name, s.user?.email, s.email, s.studentId, s.rollNumber, s.className].some(v => v?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      {/* ── Page header ── */}
      <div className="page-header">
        <div>
          <div className="page-breadcrumb" style={{display:"flex",alignItems:"center",gap:"6px"}}>
  <Users size={14}/>
  Admin · Students
</div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">{students.length} enrolled students</p>
        </div>
        <button className="btn-accent" onClick={openAdd} style={{ display:'flex', alignItems:'center', gap:8 }}>
          <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Student
        </button>
      </div>

      <div className="section-card">
        {/* Toolbar */}
        <div className="toolbar">
          <div className="search-wrap">
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" style={{ color:'var(--text-muted)', flexShrink:0 }}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input placeholder="Search by name, email, ID, class…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <span className="result-count">{filtered.length} found</span>
        </div>

        <div style={{ overflowX:'auto' }}>
          <table className="data-table">
            <thead>
              <tr>{['Student','ID','Class','Gender','Parent','Blood','Status','Actions'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8}>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'52px 0', gap:12 }}>
                    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinecap="round" style={{ animation:'spin 0.8s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                    <span style={{ fontSize:13, color:'var(--text-muted)', fontFamily:"'DM Sans',sans-serif" }}>Loading students…</span>
                  </div>
                </td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8}>
                  <div style={{ textAlign:'center', padding:'52px 0' }}>
                    <svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke="var(--border-mid)" strokeWidth={1.25} strokeLinecap="round" style={{ margin:'0 auto 14px', display:'block' }}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'var(--text-muted)', letterSpacing:'-0.02em' }}>No students found</p>
                    <p style={{ fontSize:12, color:'var(--text-xmuted)', marginTop:5, fontFamily:"'DM Sans',sans-serif" }}>{search ? 'Try a different search term' : 'Click "Add Student" to enroll your first student'}</p>
                  </div>
                </td></tr>
              ) : filtered.map((s, i) => {
                const name     = s.user?.name || s.name || 'Unknown';
                const email    = s.user?.email || s.email || '';
                const initials = name.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
                const av       = avatarGrads[i % avatarGrads.length];
                const photoUrl = s.photo || null;
                const bg       = bloodColors[s.bloodGroup];
                const btxt     = bloodText[s.bloodGroup];
                const gender   = s.gender?.toLowerCase();

                return (
                  <tr key={s._id} style={{ animationDelay:`${i * 35}ms` }}>

                    {/* ══ STUDENT CELL ══ */}
                    <td style={{ minWidth: 220 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:13 }}>

                        {/* Avatar with glow ring */}
                        <div style={{ position:'relative', flexShrink:0 }}>
                          {/* Glow ring */}
                          <div style={{
                            position:'absolute', inset:-3,
                            borderRadius:15,
                            background: av.bg,
                            opacity: 0.25,
                            filter:'blur(6px)',
                            zIndex:0,
                          }} />
                          {/* Avatar */}
                          <div style={{
                            position:'relative', zIndex:1,
                            width:44, height:44, borderRadius:13,
                            background: av.bg,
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
                          <div style={{
                            fontFamily:"'Bricolage Grotesque',sans-serif",
                            fontWeight:700, fontSize:14.5,
                            color:'rgba(255,255,255,0.93)',
                            letterSpacing:'-0.025em', lineHeight:1.2,
                            overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
                          }}>
                            {name}
                          </div>

                          {/* Email row */}
                          <div style={{
                            fontSize:11.5, color:'rgba(255,255,255,0.32)',
                            marginTop:3, display:'flex', alignItems:'center', gap:5,
                            fontFamily:"'DM Sans',sans-serif", overflow:'hidden',
                          }}>
                            <svg width={9} height={9} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" style={{ flexShrink:0, opacity:0.5 }}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                            <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                              {email || <span style={{ opacity:0.4, fontStyle:'italic' }}>No email</span>}
                            </span>
                          </div>

                          {/* Tags row: class + roll */}
                          {(s.className || s.class?.name || s.rollNumber) && (
                            <div style={{ display:'flex', alignItems:'center', gap:5, marginTop:5, flexWrap:'wrap' }}>
                              {(s.className || s.class?.name) && (
                                <span style={{
                                  fontSize:10, fontWeight:700, letterSpacing:'0.04em',
                                  padding:'2px 7px', borderRadius:5,
                                  background: av.ring, color:'rgba(255,255,255,0.7)',
                                  border:`1px solid ${av.ring}`,
                                  fontFamily:"'DM Sans',sans-serif",
                                }}>
                                  {s.className || s.class?.name}
                                </span>
                              )}
                              {s.rollNumber && (
                                <span style={{
                                  fontSize:10, fontWeight:600, letterSpacing:'0.03em',
                                  padding:'2px 7px', borderRadius:5,
                                  background:'rgba(255,255,255,0.05)',
                                  color:'rgba(255,255,255,0.4)',
                                  border:'1px solid rgba(255,255,255,0.07)',
                                  fontFamily:"'JetBrains Mono',monospace",
                                }}>
                                  #{s.rollNumber}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* ID */}
                    <td><span className="id-badge">{s.studentId || '—'}</span></td>

                    {/* Class */}
                    <td>
                      {s.class?.name || s.className
                        ? <span style={{ fontSize:13, fontWeight:600, color:'var(--text-primary)', background:'var(--bg-overlay)', padding:'4px 10px', borderRadius:7, border:'1px solid var(--border-soft)', whiteSpace:'nowrap' }}>
                            {s.class?.name || s.className}
                          </span>
                        : <span style={{ color:'var(--text-xmuted)', fontSize:12 }}>—</span>
                      }
                    </td>

                    {/* Gender */}
                    <td>
                      {gender && genderIcon[gender]
                        ? <span style={{ display:'inline-flex', alignItems:'center', gap:5, fontSize:12, fontWeight:600, color:'var(--text-secondary)', textTransform:'capitalize', padding:'3px 9px', borderRadius:6, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)' }}>
                            <span style={{ opacity:0.6 }}>{genderIcon[gender]}</span>{gender}
                          </span>
                        : <span style={{ color:'var(--text-xmuted)' }}>—</span>
                      }
                    </td>

                    {/* Parent */}
                    <td>
                      <div style={{ fontSize:13, color:'var(--text-secondary)', fontWeight:500, maxWidth:140, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {s.parentName || <span style={{ color:'var(--text-xmuted)' }}>—</span>}
                      </div>
                    </td>

                    {/* Blood */}
                    <td>
                      {s.bloodGroup
                        ? <span style={{ fontFamily:"'JetBrains Mono',monospace", fontWeight:700, fontSize:12, padding:'4px 10px', borderRadius:8, background:bg, color:btxt, border:`1px solid ${btxt}30`, whiteSpace:'nowrap' }}>
                            {s.bloodGroup}
                          </span>
                        : <span style={{ color:'var(--text-xmuted)' }}>—</span>
                      }
                    </td>

                    {/* Status */}
                    <td>
                      <span className="status-badge" style={{ background:'rgba(16,185,129,0.1)', color:'#6EE7B7', border:'1px solid rgba(16,185,129,0.2)' }}>
                        <span className="status-led" style={{ background:'#10B981', boxShadow:'0 0 6px rgba(16,185,129,0.6)' }} />
                        Active
                      </span>
                    </td>

                    {/* Actions */}
                    <td>
                      <div style={{ display:'flex', gap:6 }}>
                        <button
                          onClick={() => openEdit(s)}
                          style={{ padding:'6px 14px', fontSize:11.5, fontWeight:600, borderRadius:8, border:'1px solid var(--border-mid)', background:'var(--bg-overlay)', color:'var(--text-secondary)', cursor:'pointer', transition:'all 140ms', whiteSpace:'nowrap', fontFamily:"'DM Sans',sans-serif" }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor='var(--accent)'; e.currentTarget.style.color='var(--accent-text)'; e.currentTarget.style.background='var(--accent-soft)'; }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border-mid)'; e.currentTarget.style.color='var(--text-secondary)'; e.currentTarget.style.background='var(--bg-overlay)'; }}
                        >Edit</button>
                        <button
                          onClick={() => { setSelected(s); setError(''); setModal('delete'); }}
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
              <h2 className="modal-title">{modal === 'add' ? 'Enroll New Student' : 'Edit Student'}</h2>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              {error && <div className="alert-error">{error}</div>}

              {/* Avatar preview + photo upload */}
              <div style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 16px', marginBottom:16, borderRadius:12, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)' }}>
                {(() => {
                  const idx = form.name ? Math.abs(form.name.charCodeAt(0)) % avatarGrads.length : 0;
                  const av  = avatarGrads[idx];
                  const ini = form.name ? form.name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase() : '?';
                  return (
                    <>
                      <label style={{ position:'relative', flexShrink:0, cursor:'pointer' }} title="Click to upload photo">
                        <input type="file" accept="image/*" style={{ display:'none' }}
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setPhotoFile(file); // store actual File for FormData upload
                            const reader = new FileReader();
                            reader.onload = () => setModalPhoto(reader.result); // preview only
                            reader.readAsDataURL(file);
                          }}
                        />
                        <div style={{ width:52, height:52, borderRadius:13, background:av.bg, boxShadow:`0 6px 18px ${av.shadow}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:18, color:'#fff', letterSpacing:'-0.03em', border:`1.5px solid ${av.ring}`, overflow:'hidden' }}>
                          {modalPhoto
                            ? <img src={modalPhoto} alt="avatar" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                            : ini
                          }
                        </div>
                        <div style={{ position:'absolute', bottom:-4, right:-4, width:18, height:18, borderRadius:'50%', background:'#7c3aed', border:'2px solid #13151c', display:'flex', alignItems:'center', justifyContent:'center' }}>
                          <svg width={9} height={9} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                        </div>
                      </label>
                      <div>
                        <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, color:'rgba(255,255,255,0.9)', letterSpacing:'-0.03em' }}>{form.name || 'Student Name'}</div>
                        <div style={{ fontSize:11.5, color:'rgba(255,255,255,0.35)', marginTop:3, fontFamily:"'DM Sans',sans-serif" }}>{form.email || 'No email set'}{form.className ? ` · ${form.className}` : ''}</div>
                        <div style={{ fontSize:10.5, color:'rgba(255,255,255,0.2)', marginTop:3, fontFamily:"'DM Sans',sans-serif" }}>Click avatar to upload photo</div>
                      </div>
                    </>
                  );
                })()}
              </div>

              <form onSubmit={handleSubmit}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                  <F label="Full Name *"   placeholder="John Doe"        value={form.name}       onChange={e => setForm(p => ({ ...p, name:e.target.value }))} />
                  <F label="Email"         placeholder="john@school.com" value={form.email}      onChange={e => setForm(p => ({ ...p, email:e.target.value }))} type="email" />
                  <F label="Phone"         placeholder="+91 9876543210"  value={form.phone}      onChange={e => setForm(p => ({ ...p, phone:e.target.value }))} />
                  <F label="Roll Number"   placeholder="e.g. 2024001"    value={form.rollNumber} onChange={e => setForm(p => ({ ...p, rollNumber:e.target.value }))} />
                  <F label="Class / Grade" placeholder="Grade 10 – A"    value={form.className}  onChange={e => setForm(p => ({ ...p, className:e.target.value }))} />
                  <F label="Gender">
                    <select className="input" value={form.gender} onChange={e => setForm(p => ({ ...p, gender:e.target.value }))}>
                      <option value="">Select…</option>
                      <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                    </select>
                  </F>
                  <F label="Blood Group">
                    <select className="input" value={form.bloodGroup} onChange={e => setForm(p => ({ ...p, bloodGroup:e.target.value }))}>
                      <option value="">Select…</option>
                      {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </F>
                  <F label="Parent Name"  placeholder="Mr. Robert Doe"  value={form.parentName}  onChange={e => setForm(p => ({ ...p, parentName:e.target.value }))} />
                  <F label="Parent Phone" placeholder="+91 9876543210"   value={form.parentPhone} onChange={e => setForm(p => ({ ...p, parentPhone:e.target.value }))} />
                  <F label="Address" type="textarea" placeholder="Full address" value={form.address} onChange={e => setForm(p => ({ ...p, address:e.target.value }))} col2 />
                </div>
                <div className="modal-footer">
                  <button type="submit" className="btn-accent" style={{ flex:1 }} disabled={saving}>
                    {saving ? 'Saving…' : modal === 'add' ? 'Enroll Student' : 'Save Changes'}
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
            <h3 className="del-title">Delete Student?</h3>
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