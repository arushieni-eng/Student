import { useEffect, useState } from 'react';
import api from '../../services/api';
import { BookOpen, Download, FileText, Image, File, Search, X, ExternalLink } from 'lucide-react';

const FILE_ICONS = {
  'application/pdf':       { icon:<FileText size={18}/>, color:'#FCA5A5', bg:'rgba(239,68,68,0.12)',   label:'PDF'  },
  'image/jpeg':            { icon:<Image size={18}/>,    color:'#93C5FD', bg:'rgba(59,130,246,0.12)',  label:'IMG'  },
  'image/png':             { icon:<Image size={18}/>,    color:'#93C5FD', bg:'rgba(59,130,246,0.12)',  label:'IMG'  },
  'image/webp':            { icon:<Image size={18}/>,    color:'#93C5FD', bg:'rgba(59,130,246,0.12)',  label:'IMG'  },
  'application/msword':    { icon:<FileText size={18}/>, color:'#93C5FD', bg:'rgba(59,130,246,0.12)',  label:'DOC'  },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { icon:<FileText size={18}/>, color:'#93C5FD', bg:'rgba(59,130,246,0.12)', label:'DOCX' },
  'application/vnd.ms-powerpoint':                                           { icon:<File size={18}/>, color:'#FDBA74', bg:'rgba(249,115,22,0.12)', label:'PPT'  },
  'application/vnd.openxmlformats-officedocument.presentationml.presentation':{ icon:<File size={18}/>, color:'#FDBA74', bg:'rgba(249,115,22,0.12)', label:'PPTX' },
  'application/vnd.ms-excel':                                                { icon:<File size={18}/>, color:'#6EE7B7', bg:'rgba(16,185,129,0.12)', label:'XLS'  },
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':       { icon:<File size={18}/>, color:'#6EE7B7', bg:'rgba(16,185,129,0.12)', label:'XLSX' },
  'text/plain': { icon:<FileText size={18}/>, color:'rgba(255,255,255,0.5)', bg:'rgba(255,255,255,0.06)', label:'TXT' },
};

const getFileInfo = t => FILE_ICONS[t] || { icon:<File size={18}/>, color:'rgba(255,255,255,0.4)', bg:'rgba(255,255,255,0.06)', label:'FILE' };
const formatSize  = b => !b?'—':b<1024?`${b}B`:b<1048576?`${(b/1024).toFixed(1)}KB`:`${(b/1048576).toFixed(1)}MB`;

const GRADS = [
  'linear-gradient(135deg,#4F46E5,#818CF8)',
  'linear-gradient(135deg,#059669,#34D399)',
  'linear-gradient(135deg,#D97706,#FCD34D)',
  'linear-gradient(135deg,#DB2777,#F472B6)',
  'linear-gradient(135deg,#2563EB,#60A5FA)',
  'linear-gradient(135deg,#7C3AED,#A78BFA)',
];

export default function StudentMaterialsPage() {
  const [materials, setMaterials] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');
  const [filterSub, setFilterSub] = useState('');
  const [className, setClassName] = useState('');

  useEffect(() => {
    // Get student's class first
    api.get('/dashboard/student')
      .then(async r => {
        const cls = r.data.data?.student?.class?.name || '';
        setClassName(cls);
        // Fetch materials filtered by class
        const params = cls ? { className: cls } : {};
        const mRes = await api.get('/study-materials', { params });
        setMaterials(mRes.data.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const subjects = [...new Set(materials.map(m => m.subject).filter(Boolean))];

  const filtered = materials.filter(m => {
    const matchSub    = !filterSub || m.subject === filterSub;
    const matchSearch = !search   || m.title?.toLowerCase().includes(search.toLowerCase()) ||
                        m.subject?.toLowerCase().includes(search.toLowerCase()) ||
                        m.description?.toLowerCase().includes(search.toLowerCase()) ||
                        (m.tags||[]).some(t => t.toLowerCase().includes(search.toLowerCase()));
    return matchSub && matchSearch;
  });

  // Group by subject
  const grouped = filtered.reduce((acc, m) => {
    if (!acc[m.subject]) acc[m.subject] = [];
    acc[m.subject].push(m);
    return acc;
  }, {});

  const Card = ({ children, style }) => (
    <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, ...style }}>
      {children}
    </div>
  );

  if (loading) return (
    <div className="spinner-wrap">
      <div className="spinner" style={{ borderTopColor:'#FCD34D' }}/>
      <p style={{ fontSize:13, color:'var(--text-muted)' }}>Loading materials…</p>
    </div>
  );

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

      {/* Header */}
      <div className="page-header">
        <div>
          <div className="page-breadcrumb" style={{ display:'flex', alignItems:'center', gap:6 }}>
            <BookOpen size={14}/> Student · Study Materials
          </div>
          <h1 className="page-title">Study Materials</h1>
          <p className="page-subtitle">
            {materials.length} resource{materials.length!==1?'s':''} available
            {className && ` for ${className}`}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))', gap:12 }}>
        {[
          { label:'Total Files',  val:materials.length,  color:'#C4B5FD', bg:'rgba(139,92,246,0.1)', border:'rgba(139,92,246,0.2)' },
          { label:'Subjects',     val:subjects.length,   color:'#34D399', bg:'rgba(52,211,153,0.1)', border:'rgba(52,211,153,0.2)' },
          { label:'PDFs',         val:materials.filter(m=>m.fileType==='application/pdf').length, color:'#FCA5A5', bg:'rgba(239,68,68,0.1)', border:'rgba(239,68,68,0.2)' },
          { label:'Images',       val:materials.filter(m=>m.fileType?.startsWith('image/')).length, color:'#93C5FD', bg:'rgba(59,130,246,0.1)', border:'rgba(59,130,246,0.2)' },
        ].map((s,i) => (
          <div key={i} style={{ padding:'14px 16px', borderRadius:14, background:s.bg, border:`1px solid ${s.border}` }}>
            <div style={{ fontSize:24, fontWeight:800, color:s.color, fontFamily:"'Bricolage Grotesque',sans-serif", letterSpacing:'-.04em', lineHeight:1 }}>{s.val}</div>
            <div style={{ fontSize:10.5, fontWeight:600, color:'var(--text-muted)', marginTop:5, textTransform:'uppercase', letterSpacing:'.06em', fontFamily:"'DM Sans',sans-serif" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <Card style={{ padding:'14px 20px' }}>
        <div style={{ display:'flex', gap:10, flexWrap:'wrap', alignItems:'center' }}>
          <div className="search-wrap" style={{ flex:1, maxWidth:300 }}>
            <Search size={13} color="var(--text-muted)"/>
            <input placeholder="Search by title, subject, tag…" value={search} onChange={e=>setSearch(e.target.value)}/>
          </div>
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            <button onClick={()=>setFilterSub('')}
              style={{ padding:'6px 13px', borderRadius:8, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", transition:'all .15s', border:`1px solid ${!filterSub?'rgba(139,92,246,0.4)':'var(--border-mid)'}`, background:!filterSub?'var(--accent-soft)':'var(--bg-overlay)', color:!filterSub?'var(--accent-text)':'var(--text-muted)' }}>
              All Subjects
            </button>
            {subjects.map(sub => (
              <button key={sub} onClick={()=>setFilterSub(sub===filterSub?'':sub)}
                style={{ padding:'6px 13px', borderRadius:8, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", transition:'all .15s', border:`1px solid ${filterSub===sub?'rgba(52,211,153,0.4)':'var(--border-mid)'}`, background:filterSub===sub?'rgba(52,211,153,0.1)':'var(--bg-overlay)', color:filterSub===sub?'#34D399':'var(--text-muted)' }}>
                {sub}
              </button>
            ))}
          </div>
          {(search || filterSub) && (
            <button onClick={()=>{setSearch('');setFilterSub('');}}
              style={{ padding:'6px 11px', borderRadius:8, border:'1px solid rgba(239,68,68,0.25)', background:'rgba(239,68,68,0.07)', color:'#FCA5A5', cursor:'pointer', fontSize:12, fontWeight:600, fontFamily:"'DM Sans',sans-serif", display:'flex', alignItems:'center', gap:5 }}>
              <X size={12}/> Clear
            </button>
          )}
          <span className="result-count">{filtered.length} found</span>
        </div>
      </Card>

      {/* Materials */}
      {filtered.length === 0 ? (
        <Card style={{ padding:'60px 20px', textAlign:'center' }}>
          <BookOpen size={44} color="var(--border-mid)" style={{ margin:'0 auto 14px', display:'block' }}/>
          <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'var(--text-muted)' }}>
            {materials.length===0 ? 'No study materials available yet' : 'No materials match your search'}
          </p>
          <p style={{ fontSize:12, color:'var(--text-xmuted)', marginTop:5, fontFamily:"'DM Sans',sans-serif" }}>
            {materials.length===0 ? 'Your teacher hasn\'t uploaded any materials yet' : 'Try a different search or filter'}
          </p>
        </Card>
      ) : (
        Object.entries(grouped).map(([subject, items], gi) => (
          <div key={subject}>
            {/* Subject header */}
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
              <div style={{ width:34, height:34, borderRadius:10, background:GRADS[gi%GRADS.length], display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'JetBrains Mono',monospace", fontWeight:700, fontSize:11, color:'#fff', flexShrink:0 }}>
                {subject.slice(0,3).toUpperCase()}
              </div>
              <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, color:'var(--text-primary)', letterSpacing:'-.02em' }}>{subject}</div>
              <span style={{ fontSize:11, fontWeight:600, padding:'2px 8px', borderRadius:5, background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.35)', border:'1px solid rgba(255,255,255,0.08)', fontFamily:"'DM Sans',sans-serif" }}>
                {items.length} file{items.length!==1?'s':''}
              </span>
            </div>

            {/* Material cards grid */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:12 }}>
              {items.map((m, i) => {
                const fi = getFileInfo(m.fileType);
                return (
                  <Card key={m._id} style={{ padding:'18px', transition:'all .2s' }}
                    onMouseEnter={e=>{e.currentTarget.style.background='rgba(255,255,255,0.05)';e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,0.3)';}}
                    onMouseLeave={e=>{e.currentTarget.style.background='rgba(255,255,255,0.03)';e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='none';}}>
                    <div style={{ display:'flex', gap:12, marginBottom:12 }}>
                      {/* File type icon */}
                      <div style={{ width:44, height:44, borderRadius:12, background:fi.bg, border:`1px solid ${fi.color}25`, display:'flex', alignItems:'center', justifyContent:'center', color:fi.color, flexShrink:0 }}>
                        {fi.icon}
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:13.5, color:'rgba(255,255,255,0.9)', letterSpacing:'-.02em', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                          {m.title}
                        </div>
                        {m.description && (
                          <div style={{ fontSize:11.5, color:'rgba(255,255,255,0.4)', marginTop:3, fontFamily:"'DM Sans',sans-serif", overflow:'hidden', display:'-webkit-box', WebkitLineClamp:1, WebkitBoxOrient:'vertical' }}>
                            {m.description}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Tags */}
                    {(m.tags||[]).length > 0 && (
                      <div style={{ display:'flex', gap:4, flexWrap:'wrap', marginBottom:12 }}>
                        {(m.tags||[]).slice(0,3).map((tag,ti) => (
                          <span key={ti} style={{ fontSize:10, fontWeight:600, padding:'2px 7px', borderRadius:4, background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.35)', border:'1px solid rgba(255,255,255,0.08)', fontFamily:"'DM Sans',sans-serif" }}>#{tag}</span>
                        ))}
                      </div>
                    )}

                    {/* Meta row */}
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
                      <span style={{ fontSize:10.5, fontWeight:700, padding:'2px 7px', borderRadius:5, background:fi.bg, color:fi.color, border:`1px solid ${fi.color}25`, fontFamily:"'JetBrains Mono',monospace" }}>{fi.label}</span>
                      <span style={{ fontSize:11, color:'rgba(255,255,255,0.25)', fontFamily:"'JetBrains Mono',monospace" }}>{formatSize(m.fileSize)}</span>
                      <span style={{ flex:1 }}/>
                      <span style={{ fontSize:11, color:'rgba(255,255,255,0.2)', fontFamily:"'DM Sans',sans-serif" }}>By {m.teacherName||'Teacher'}</span>
                    </div>

                    {/* Download / Open buttons */}
                    <div style={{ display:'flex', gap:8 }}>
                      <a href={m.fileUrl} target="_blank" rel="noreferrer"
                        style={{ flex:1, padding:'9px', borderRadius:10, textAlign:'center', fontSize:12.5, fontWeight:700, background:'var(--accent-soft)', border:'1px solid rgba(139,92,246,0.3)', color:'var(--accent-text)', textDecoration:'none', fontFamily:"'DM Sans',sans-serif", display:'flex', alignItems:'center', justifyContent:'center', gap:6, transition:'all .15s' }}
                        onMouseEnter={e=>{e.currentTarget.style.background='rgba(139,92,246,0.2)';}}
                        onMouseLeave={e=>{e.currentTarget.style.background='var(--accent-soft)';}}>
                        <ExternalLink size={13}/> Open
                      </a>
                      <a href={m.fileUrl} download={m.fileName} target="_blank" rel="noreferrer"
                        style={{ flex:1, padding:'9px', borderRadius:10, textAlign:'center', fontSize:12.5, fontWeight:700, background:'rgba(52,211,153,0.08)', border:'1px solid rgba(52,211,153,0.25)', color:'#34D399', textDecoration:'none', fontFamily:"'DM Sans',sans-serif", display:'flex', alignItems:'center', justifyContent:'center', gap:6, transition:'all .15s' }}
                        onMouseEnter={e=>{e.currentTarget.style.background='rgba(52,211,153,0.15)';}}
                        onMouseLeave={e=>{e.currentTarget.style.background='rgba(52,211,153,0.08)';}}>
                        <Download size={13}/> Download
                      </a>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}