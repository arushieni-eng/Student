import { useEffect, useState, useRef } from 'react';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { Upload, Trash2, Download, BookOpen, FileText, Image, File, Search, Plus, X, CheckCircle, XCircle, Lock } from 'lucide-react';

const FILE_ICONS = {
  'application/pdf':       { icon: <FileText size={18}/>, color:'#FCA5A5', bg:'rgba(239,68,68,0.12)',   label:'PDF'  },
  'image/jpeg':            { icon: <Image size={18}/>,    color:'#93C5FD', bg:'rgba(59,130,246,0.12)',  label:'IMG'  },
  'image/png':             { icon: <Image size={18}/>,    color:'#93C5FD', bg:'rgba(59,130,246,0.12)',  label:'IMG'  },
  'image/webp':            { icon: <Image size={18}/>,    color:'#93C5FD', bg:'rgba(59,130,246,0.12)',  label:'IMG'  },
  'application/msword':    { icon: <FileText size={18}/>, color:'#93C5FD', bg:'rgba(59,130,246,0.12)',  label:'DOC'  },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { icon:<FileText size={18}/>, color:'#93C5FD', bg:'rgba(59,130,246,0.12)', label:'DOCX' },
  'application/vnd.ms-powerpoint': { icon:<File size={18}/>, color:'#FDBA74', bg:'rgba(249,115,22,0.12)', label:'PPT' },
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': { icon:<File size={18}/>, color:'#FDBA74', bg:'rgba(249,115,22,0.12)', label:'PPTX' },
  'application/vnd.ms-excel': { icon:<File size={18}/>, color:'#6EE7B7', bg:'rgba(16,185,129,0.12)', label:'XLS' },
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': { icon:<File size={18}/>, color:'#6EE7B7', bg:'rgba(16,185,129,0.12)', label:'XLSX' },
  'text/plain': { icon:<FileText size={18}/>, color:'rgba(255,255,255,0.5)', bg:'rgba(255,255,255,0.06)', label:'TXT' },
};

const getFileInfo = (type) => FILE_ICONS[type] || { icon:<File size={18}/>, color:'rgba(255,255,255,0.4)', bg:'rgba(255,255,255,0.06)', label:'FILE' };

const formatSize = (bytes) => {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024*1024) return `${(bytes/1024).toFixed(1)} KB`;
  return `${(bytes/1024/1024).toFixed(1)} MB`;
};

const GRADS = [
  'linear-gradient(135deg,#4F46E5,#818CF8)',
  'linear-gradient(135deg,#059669,#34D399)',
  'linear-gradient(135deg,#D97706,#FCD34D)',
  'linear-gradient(135deg,#DB2777,#F472B6)',
  'linear-gradient(135deg,#2563EB,#60A5FA)',
  'linear-gradient(135deg,#7C3AED,#A78BFA)',
];

export default function StudyMaterialPage() {
  const { canTeacherUploadMaterials, canStudentDownload } = useSettings();

  // Permission gate for upload
  if (!canTeacherUploadMaterials) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'80px 20px', gap:16, textAlign:'center' }}>
      <div style={{ width:64, height:64, borderRadius:18, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
        <Lock size={28} color="#F87171"/>
      </div>
      <div>
        <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:20, color:'var(--text-primary)', marginBottom:6 }}>Upload Disabled</div>
        <div style={{ fontSize:13.5, color:'var(--text-muted)', maxWidth:340, lineHeight:1.6 }}>
          Study material uploads have been disabled by the admin in System Settings → Permissions.
        </div>
      </div>
    </div>
  );

  const [materials,   setMaterials]   = useState([]);
  const [classes,     setClasses]     = useState([]);
  const [subjects,    setSubjects]    = useState([]);
  const [teacherProf, setTeacherProf] = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [uploading,   setUploading]   = useState(false);
  const [msg,         setMsg]         = useState(null);
  const [search,      setSearch]      = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [filterSubj,  setFilterSubj]  = useState('');
  const [showUpload,  setShowUpload]  = useState(false);

  // Upload form
  const [form, setForm] = useState({ title:'', description:'', subject:'', className:'', tags:'' });
  const [file, setFile] = useState(null);
  const fileRef = useRef();

  useEffect(() => {
    Promise.all([
      api.get('/study-materials'),
      api.get('/classes'),
      api.get('/subjects'),
      api.get('/teachers/me').catch(() => ({ data:{ data:null } })),
    ]).then(([m, c, s, t]) => {
      setMaterials(m.data.data || []);
      const prof = t.data.data;
      setTeacherProf(prof);
      // Filter classes/subjects to teacher's assigned ones
      const allClasses  = c.data.data || [];
      const allSubjects = s.data.data || [];
      if (prof?.assignedClasses?.length) {
        const normalize = str => str.toLowerCase().trim().replace(/\s*-\s*/g,'-');
        const assigned  = prof.assignedClasses.map(normalize);
        setClasses(allClasses.filter(c => assigned.some(a => normalize(`${c.name} - ${c.section}`).includes(a) || a.includes(normalize(c.name)))));
      } else { setClasses(allClasses); }
      if (prof?.subjects?.length) {
        setSubjects(allSubjects.filter(s => prof.subjects.includes(s.name)));
      } else { setSubjects(allSubjects); }
    }).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  const fetchMaterials = async () => {
    try {
      const params = {};
      if (filterClass) params.className = filterClass;
      if (filterSubj)  params.subject   = filterSubj;
      const r = await api.get('/study-materials', { params });
      setMaterials(r.data.data || []);
    } catch {}
  };

  useEffect(() => { fetchMaterials(); }, [filterClass, filterSubj]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file)           { setMsg({ ok:false, text:'Please select a file' }); return; }
    if (!form.title)     { setMsg({ ok:false, text:'Title is required' }); return; }
    if (!form.subject)   { setMsg({ ok:false, text:'Subject is required' }); return; }
    if (!form.className) { setMsg({ ok:false, text:'Class is required' }); return; }

    setUploading(true); setMsg(null);
    try {
      const fd = new FormData();
      fd.append('file',        file);
      fd.append('title',       form.title);
      fd.append('description', form.description);
      fd.append('subject',     form.subject);
      fd.append('className',   form.className);
      fd.append('tags',        form.tags);
      await api.post('/study-materials', fd);
      setMsg({ ok:true, text:'Material uploaded successfully!' });
      setForm({ title:'', description:'', subject:'', className:'', tags:'' });
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
      setShowUpload(false);
      fetchMaterials();
    } catch (err) { setMsg({ ok:false, text:err.response?.data?.message || 'Upload failed' }); }
    setUploading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this material?')) return;
    try { await api.delete(`/study-materials/${id}`); fetchMaterials(); } catch {}
  };

  const filtered = materials.filter(m =>
    m.title?.toLowerCase().includes(search.toLowerCase()) ||
    m.subject?.toLowerCase().includes(search.toLowerCase()) ||
    m.className?.toLowerCase().includes(search.toLowerCase()) ||
    m.teacherName?.toLowerCase().includes(search.toLowerCase())
  );

  // Group by subject
  const grouped = filtered.reduce((acc, m) => {
    if (!acc[m.subject]) acc[m.subject] = [];
    acc[m.subject].push(m);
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
            <BookOpen size={14}/> Teacher · Study Materials
          </div>
          <h1 className="page-title">Study Materials</h1>
          <p className="page-subtitle">{materials.length} resource{materials.length !== 1 ? 's' : ''} shared</p>
        </div>
        <button className="btn-accent" onClick={() => { setShowUpload(true); setMsg(null); }}
          style={{ display:'flex', alignItems:'center', gap:8 }}>
          <Plus size={15}/> Upload Material
        </button>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowUpload(false)}>
          <div className="modal" style={{ maxWidth:520 }}>
            <div className="modal-head">
              <h2 className="modal-title">Upload Study Material</h2>
              <button className="modal-close" onClick={() => setShowUpload(false)}>✕</button>
            </div>
            <div className="modal-body">
              {msg && (
                <div style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 14px', borderRadius:10, marginBottom:16, fontSize:13, fontWeight:500,
                  background: msg.ok ? 'var(--green-soft)' : 'var(--red-soft)',
                  color:      msg.ok ? 'var(--green-text)' : 'var(--red-text)',
                  border:`1px solid ${msg.ok ? 'rgba(16,185,129,.25)' : 'rgba(239,68,68,.25)'}` }}>
                  {msg.ok ? <CheckCircle size={15}/> : <XCircle size={15}/>} {msg.text}
                </div>
              )}

              {/* File drop zone */}
              <div onClick={() => fileRef.current?.click()}
                style={{ border:`2px dashed ${file ? 'rgba(139,92,246,0.5)' : 'rgba(255,255,255,0.1)'}`, borderRadius:14, padding:'24px 20px', textAlign:'center', cursor:'pointer', marginBottom:16, background: file ? 'rgba(139,92,246,0.06)' : 'rgba(255,255,255,0.02)', transition:'all .2s' }}
                onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor='rgba(139,92,246,0.5)'; }}
                onDragLeave={e => { e.currentTarget.style.borderColor = file ? 'rgba(139,92,246,0.5)' : 'rgba(255,255,255,0.1)'; }}
                onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) setFile(f); }}>
                <input ref={fileRef} type="file" style={{ display:'none' }}
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.webp"
                  onChange={e => setFile(e.target.files[0])} />
                {file ? (
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:10 }}>
                    {(() => { const fi = getFileInfo(file.type); return (
                      <div style={{ width:40, height:40, borderRadius:10, background:fi.bg, display:'flex', alignItems:'center', justifyContent:'center', color:fi.color, flexShrink:0 }}>{fi.icon}</div>
                    ); })()}
                    <div style={{ textAlign:'left' }}>
                      <div style={{ fontSize:13.5, fontWeight:700, color:'var(--text-primary)' }}>{file.name}</div>
                      <div style={{ fontSize:11.5, color:'var(--text-muted)', marginTop:2 }}>{formatSize(file.size)}</div>
                    </div>
                    <button onClick={e => { e.stopPropagation(); setFile(null); if (fileRef.current) fileRef.current.value=''; }}
                      style={{ marginLeft:8, background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', display:'flex' }}>
                      <X size={16}/>
                    </button>
                  </div>
                ) : (
                  <>
                    <Upload size={28} color="rgba(255,255,255,0.2)" style={{ margin:'0 auto 10px', display:'block' }}/>
                    <div style={{ fontSize:13.5, fontWeight:600, color:'var(--text-secondary)' }}>Click or drag file here</div>
                    <div style={{ fontSize:11.5, color:'var(--text-muted)', marginTop:4 }}>PDF, Word, PPT, Excel, Images, TXT · Max 20MB</div>
                  </>
                )}
              </div>

              <form onSubmit={handleUpload}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  <div style={{ gridColumn:'span 2' }}>
                    <label className="label">Title *</label>
                    <input className="input" placeholder="e.g. Chapter 5 Notes" value={form.title} onChange={e => setForm(p=>({...p,title:e.target.value}))}/>
                  </div>
                  <div>
                    <label className="label">Subject *</label>
                    <select className="input" value={form.subject} onChange={e => setForm(p=>({...p,subject:e.target.value}))}>
                      <option value="">— Select —</option>
                      {subjects.map(s => <option key={s._id} value={s.name}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Class *</label>
                    <select className="input" value={form.className} onChange={e => setForm(p=>({...p,className:e.target.value}))}>
                      <option value="">— Select —</option>
                      {classes.map(c => <option key={c._id} value={`${c.name} - ${c.section}`}>{c.name} – {c.section}</option>)}
                    </select>
                  </div>
                  <div style={{ gridColumn:'span 2' }}>
                    <label className="label">Description</label>
                    <textarea className="input" rows={2} placeholder="Brief description of this material…" value={form.description} onChange={e => setForm(p=>({...p,description:e.target.value}))} style={{ resize:'vertical' }}/>
                  </div>
                  <div style={{ gridColumn:'span 2' }}>
                    <label className="label">Tags <span style={{ fontWeight:400, fontSize:11, color:'rgba(255,255,255,0.25)', textTransform:'none', letterSpacing:0 }}>(comma separated)</span></label>
                    <input className="input" placeholder="e.g. exam, chapter5, important" value={form.tags} onChange={e => setForm(p=>({...p,tags:e.target.value}))}/>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="submit" className="btn-accent" style={{ flex:1 }} disabled={uploading}>
                    {uploading
                      ? <><svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" style={{ animation:'spin .7s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Uploading…</>
                      : <><Upload size={14}/> Upload Material</>}
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => setShowUpload(false)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="section-card" style={{ marginBottom:20, padding:'16px 20px' }}>
        <div style={{ display:'flex', gap:12, flexWrap:'wrap', alignItems:'center' }}>
          <div className="search-wrap" style={{ flex:1, maxWidth:320 }}>
            <Search size={13} color="var(--text-muted)"/>
            <input placeholder="Search materials…" value={search} onChange={e => setSearch(e.target.value)}/>
          </div>
          <select className="input" value={filterClass} onChange={e => setFilterClass(e.target.value)} style={{ minWidth:160 }}>
            <option value="">All Classes</option>
            {classes.map(c => <option key={c._id} value={`${c.name} - ${c.section}`}>{c.name} – {c.section}</option>)}
          </select>
          <select className="input" value={filterSubj} onChange={e => setFilterSubj(e.target.value)} style={{ minWidth:150 }}>
            <option value="">All Subjects</option>
            {subjects.map(s => <option key={s._id} value={s.name}>{s.name}</option>)}
          </select>
          {(filterClass || filterSubj || search) && (
            <button onClick={() => { setFilterClass(''); setFilterSubj(''); setSearch(''); }}
              style={{ padding:'7px 12px', borderRadius:8, border:'1px solid rgba(239,68,68,0.25)', background:'rgba(239,68,68,0.07)', color:'#FCA5A5', cursor:'pointer', fontSize:12, fontWeight:600, fontFamily:"'DM Sans',sans-serif", display:'flex', alignItems:'center', gap:5 }}>
              <X size={12}/> Clear
            </button>
          )}
          <span className="result-count">{filtered.length} found</span>
        </div>
      </div>

      {/* Materials */}
      {filtered.length === 0 ? (
        <div className="section-card">
          <div style={{ textAlign:'center', padding:'60px 20px' }}>
            <BookOpen size={44} color="var(--border-mid)" style={{ margin:'0 auto 14px', display:'block' }}/>
            <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'var(--text-muted)' }}>
              {search || filterClass || filterSubj ? 'No materials match your filters' : 'No materials uploaded yet'}
            </p>
            <p style={{ fontSize:12, color:'var(--text-xmuted)', marginTop:5 }}>
              {!(search || filterClass || filterSubj) && 'Click "Upload Material" to share your first resource'}
            </p>
          </div>
        </div>
      ) : (
        Object.entries(grouped).map(([subject, items], gi) => (
          <div key={subject} style={{ marginBottom:20 }}>
            {/* Subject header */}
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
              <div style={{ width:32, height:32, borderRadius:9, background:GRADS[gi%GRADS.length], display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'JetBrains Mono',monospace", fontWeight:700, fontSize:11, color:'#fff', flexShrink:0 }}>
                {subject.slice(0,3).toUpperCase()}
              </div>
              <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:16, color:'var(--text-primary)', letterSpacing:'-.02em' }}>{subject}</div>
              <span style={{ fontSize:11, fontWeight:600, padding:'2px 8px', borderRadius:5, background:'rgba(255,255,255,0.06)', color:'rgba(255,255,255,0.35)', border:'1px solid rgba(255,255,255,0.08)', fontFamily:"'DM Sans',sans-serif" }}>
                {items.length} file{items.length!==1?'s':''}
              </span>
            </div>

            <div className="section-card" style={{ overflow:'hidden' }}>
              <div style={{ overflowX:'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>{['File','Class','Size','Uploaded By','Date','Actions'].map(h=><th key={h}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {items.map((m, i) => {
                      const fi = getFileInfo(m.fileType);
                      return (
                        <tr key={m._id}>
                          <td style={{ minWidth:240 }}>
                            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                              <div style={{ width:40, height:40, borderRadius:11, background:fi.bg, display:'flex', alignItems:'center', justifyContent:'center', color:fi.color, flexShrink:0, border:`1px solid ${fi.color}20` }}>
                                {fi.icon}
                              </div>
                              <div>
                                <div style={{ fontWeight:700, fontSize:13.5, color:'var(--text-primary)', letterSpacing:'-.02em' }}>{m.title}</div>
                                {m.description && <div style={{ fontSize:11.5, color:'var(--text-muted)', marginTop:2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:200 }}>{m.description}</div>}
                                <div style={{ display:'flex', gap:4, marginTop:4, flexWrap:'wrap' }}>
                                  <span style={{ fontSize:10, fontWeight:700, padding:'1px 6px', borderRadius:4, background:fi.bg, color:fi.color, border:`1px solid ${fi.color}30`, fontFamily:"'JetBrains Mono',monospace" }}>{fi.label}</span>
                                  {(m.tags||[]).slice(0,2).map((tag,ti) => (
                                    <span key={ti} style={{ fontSize:10, fontWeight:600, padding:'1px 6px', borderRadius:4, background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.35)', border:'1px solid rgba(255,255,255,0.08)', fontFamily:"'DM Sans',sans-serif" }}>#{tag}</span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td><span className="id-badge">{m.className}</span></td>
                          <td style={{ fontSize:12, color:'var(--text-muted)', fontFamily:"'JetBrains Mono',monospace" }}>{formatSize(m.fileSize)}</td>
                          <td style={{ fontSize:13, color:'var(--text-secondary)' }}>{m.teacherName||'—'}</td>
                          <td style={{ fontSize:12, color:'var(--text-muted)', fontFamily:"'JetBrains Mono',monospace" }}>
                            {new Date(m.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'2-digit'})}
                          </td>
                          <td>
                            <div style={{ display:'flex', gap:6 }}>
                              <a href={m.fileUrl} target="_blank" rel="noreferrer"
                                style={{ padding:'6px 12px', fontSize:11.5, fontWeight:600, borderRadius:8, border:'1px solid var(--border-mid)', background:'var(--bg-overlay)', color:'var(--text-secondary)', cursor:'pointer', transition:'all 140ms', fontFamily:"'DM Sans',sans-serif", display:'flex', alignItems:'center', gap:5, textDecoration:'none' }}
                                onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--accent)';e.currentTarget.style.color='var(--accent-text)';e.currentTarget.style.background='var(--accent-soft)';}}
                                onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border-mid)';e.currentTarget.style.color='var(--text-secondary)';e.currentTarget.style.background='var(--bg-overlay)';}}>
                                <Download size={12}/> Open
                              </a>
                              <button onClick={() => handleDelete(m._id)}
                                style={{ padding:'6px 12px', fontSize:11.5, fontWeight:600, borderRadius:8, border:'1px solid rgba(239,68,68,0.2)', background:'rgba(239,68,68,0.06)', color:'rgba(248,113,113,0.8)', cursor:'pointer', transition:'all 140ms', fontFamily:"'DM Sans',sans-serif", display:'flex', alignItems:'center', gap:5 }}
                                onMouseEnter={e=>{e.currentTarget.style.background='rgba(239,68,68,0.15)';e.currentTarget.style.color='#FCA5A5';}}
                                onMouseLeave={e=>{e.currentTarget.style.background='rgba(239,68,68,0.06)';e.currentTarget.style.color='rgba(248,113,113,0.8)';}}>
                                <Trash2 size={12}/> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}