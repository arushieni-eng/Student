import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Bell, Plus, Trash2, Edit2, Pin, AlertTriangle, Info, CheckCircle, Zap, Users, GraduationCap, BookOpen } from 'lucide-react';

const TYPE_CFG = {
  info:    { color:'#93C5FD', bg:'rgba(59,130,246,0.1)',  border:'rgba(59,130,246,0.25)',  icon:<Info size={15}/>,          label:'Info'    },
  success: { color:'#6EE7B7', bg:'rgba(16,185,129,0.1)',  border:'rgba(16,185,129,0.25)',  icon:<CheckCircle size={15}/>,   label:'Success' },
  warning: { color:'#FDE68A', bg:'rgba(245,158,11,0.1)',  border:'rgba(245,158,11,0.25)',  icon:<AlertTriangle size={15}/>, label:'Warning' },
  urgent:  { color:'#FCA5A5', bg:'rgba(239,68,68,0.1)',   border:'rgba(239,68,68,0.25)',   icon:<Zap size={15}/>,           label:'Urgent'  },
};

const TARGET_CFG = {
  all:      { color:'#C4B5FD', bg:'rgba(139,92,246,0.1)', icon:<Users size={12}/>,         label:'All Users'     },
  class:    { color:'#FDE68A', bg:'rgba(245,158,11,0.1)', icon:<GraduationCap size={12}/>, label:'Specific Class' },
  teachers: { color:'#6EE7B7', bg:'rgba(16,185,129,0.1)', icon:<BookOpen size={12}/>,      label:'Teachers Only'  },
  students: { color:'#93C5FD', bg:'rgba(59,130,246,0.1)', icon:<Users size={12}/>,         label:'Students Only'  },
};

const DEF = { title:'', message:'', type:'info', targetType:'all', targetClass:'', expiresAt:'', pinned:false };

export default function AnnouncementsPage() {
  const [list,     setList]     = useState([]);
  const [classes,  setClasses]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [modal,    setModal]    = useState(null);
  const [selected, setSelected] = useState(null);
  const [form,     setForm]     = useState(DEF);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState('');
  const [search,   setSearch]   = useState('');
  const [filter,   setFilter]   = useState('');

  const fetch = async () => {
    try {
      const [a, c] = await Promise.all([api.get('/announcements'), api.get('/classes')]);
      setList(a.data.data || []);
      setClasses(c.data.data || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetch(); }, []);

  const openAdd  = () => { setForm(DEF); setSelected(null); setError(''); setModal('form'); };
  const openEdit = a  => { setSelected(a); setForm({ title:a.title, message:a.message, type:a.type, targetType:a.targetType, targetClass:a.targetClass||'', expiresAt:a.expiresAt?a.expiresAt.slice(0,10):'', pinned:a.pinned||false }); setError(''); setModal('form'); };

  const handleSubmit = async e => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      selected ? await api.put(`/announcements/${selected._id}`, form) : await api.post('/announcements', form);
      setModal(null); fetch();
    } catch (err) { setError(err.response?.data?.message || 'Something went wrong'); }
    setSaving(false);
  };

  const handleDelete = async () => {
    setSaving(true);
    try { await api.delete(`/announcements/${selected._id}`); setModal(null); fetch(); }
    catch (err) { setError(err.response?.data?.message || 'Error'); }
    setSaving(false);
  };

  const togglePin = async a => {
    try { await api.put(`/announcements/${a._id}`, { ...a, pinned: !a.pinned }); fetch(); } catch {}
  };

  const filtered = list.filter(a =>
    (!filter || a.type === filter) &&
    (!search || a.title?.toLowerCase().includes(search.toLowerCase()) || a.message?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-breadcrumb" style={{ display:'flex', alignItems:'center', gap:6 }}>
            <Bell size={14}/> Admin · Announcements
          </div>
          <h1 className="page-title">Announcements</h1>
          <p className="page-subtitle">{list.length} notice{list.length!==1?'s':''} · Send to all users or specific classes</p>
        </div>
        <button className="btn-accent" onClick={openAdd} style={{ display:'flex', alignItems:'center', gap:8 }}>
          <Plus size={15}/> New Announcement
        </button>
      </div>

      {/* Filters */}
      <div className="section-card" style={{ marginBottom:20, padding:'14px 20px' }}>
        <div style={{ display:'flex', gap:10, flexWrap:'wrap', alignItems:'center' }}>
          <div className="search-wrap" style={{ flex:1, maxWidth:300 }}>
            <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" style={{ color:'var(--text-muted)', flexShrink:0 }}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input placeholder="Search announcements…" value={search} onChange={e=>setSearch(e.target.value)}/>
          </div>
          <div style={{ display:'flex', gap:6 }}>
            {[['','All',<Bell size={12}/>],...Object.entries(TYPE_CFG).map(([k,v])=>[k,v.label,v.icon])].map(([t,lbl,icn]) => {
              const cfg = t ? TYPE_CFG[t] : null;
              const active = filter===t;
              return (
                <button key={t||'all'} onClick={()=>setFilter(t)}
                  style={{ padding:'6px 13px', borderRadius:8, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", transition:'all .15s', display:'flex', alignItems:'center', gap:5,
                    border:`1px solid ${active?(cfg?cfg.border:'rgba(139,92,246,.4)'):'var(--border-mid)'}`,
                    background:active?(cfg?cfg.bg:'var(--accent-soft)'):'var(--bg-overlay)',
                    color:active?(cfg?cfg.color:'var(--accent-text)'):'var(--text-muted)' }}>
                  {icn} {lbl}
                </button>
              );
            })}
          </div>
          <span className="result-count">{filtered.length} found</span>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))', gap:12, marginBottom:22 }}>
        {[
          { label:'Total',    val:list.length,                            color:'#C4B5FD', bg:'rgba(139,92,246,0.1)', border:'rgba(139,92,246,0.2)' },
          { label:'Pinned',   val:list.filter(a=>a.pinned).length,        color:'#FCD34D', bg:'rgba(245,158,11,0.1)', border:'rgba(245,158,11,0.2)' },
          { label:'Urgent',   val:list.filter(a=>a.type==='urgent').length,color:'#FCA5A5', bg:'rgba(239,68,68,0.1)', border:'rgba(239,68,68,0.2)' },
          { label:'Expired',  val:list.filter(a=>a.expiresAt&&new Date(a.expiresAt)<new Date()).length, color:'rgba(255,255,255,0.3)', bg:'rgba(255,255,255,0.04)', border:'rgba(255,255,255,0.08)' },
        ].map((s,i) => (
          <div key={i} style={{ padding:'14px 16px', borderRadius:12, background:s.bg, border:`1px solid ${s.border}` }}>
            <div style={{ fontSize:24, fontWeight:800, color:s.color, fontFamily:"'Bricolage Grotesque',sans-serif", letterSpacing:'-.04em', lineHeight:1 }}>{s.val}</div>
            <div style={{ fontSize:10.5, fontWeight:600, color:'var(--text-muted)', marginTop:5, textTransform:'uppercase', letterSpacing:'.06em', fontFamily:"'DM Sans',sans-serif" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Announcement cards */}
      {loading ? (
        <div className="section-card"><div style={{ display:'flex', justifyContent:'center', padding:'52px 0' }}><svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinecap="round" style={{ animation:'spin 0.8s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></div></div>
      ) : filtered.length === 0 ? (
        <div className="section-card">
          <div style={{ textAlign:'center', padding:'56px 0' }}>
            <Bell size={44} color="var(--border-mid)" style={{ margin:'0 auto 14px', display:'block' }}/>
            <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'var(--text-muted)' }}>No announcements yet</p>
            <p style={{ fontSize:12, color:'var(--text-xmuted)', marginTop:5 }}>Click "New Announcement" to send your first notice</p>
          </div>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {filtered.map(a => {
            const tc  = TYPE_CFG[a.type]       || TYPE_CFG.info;
            const tg  = TARGET_CFG[a.targetType] || TARGET_CFG.all;
            const exp = a.expiresAt && new Date(a.expiresAt) < new Date();
            return (
              <div key={a._id} style={{ padding:'18px 20px', borderRadius:16, background:'rgba(255,255,255,0.03)', border:`1px solid ${a.pinned?tc.border:'rgba(255,255,255,0.07)'}`, transition:'all .2s', opacity:exp?.65:1, position:'relative', overflow:'hidden' }}>
                {a.pinned && <div style={{ position:'absolute', left:0, top:0, bottom:0, width:3, background:tc.color, borderRadius:'16px 0 0 16px' }}/>}
                <div style={{ display:'flex', alignItems:'flex-start', gap:14, paddingLeft:a.pinned?8:0 }}>
                  <div style={{ width:42, height:42, borderRadius:12, background:tc.bg, border:`1px solid ${tc.border}`, display:'flex', alignItems:'center', justifyContent:'center', color:tc.color, flexShrink:0 }}>
                    {tc.icon}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:6 }}>
                      <span style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, color:'rgba(255,255,255,0.93)', letterSpacing:'-.02em' }}>{a.title}</span>
                      {a.pinned && <span style={{ fontSize:10, fontWeight:700, padding:'2px 7px', borderRadius:5, background:tc.bg, color:tc.color, border:`1px solid ${tc.border}`, fontFamily:"'DM Sans',sans-serif", display:'inline-flex', alignItems:'center', gap:3 }}><Pin size={8}/>PINNED</span>}
                      {exp && <span style={{ fontSize:10, fontWeight:700, padding:'2px 7px', borderRadius:5, background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif" }}>EXPIRED</span>}
                    </div>
                    <p style={{ fontSize:13.5, color:'rgba(255,255,255,0.55)', lineHeight:1.6, marginBottom:10, fontFamily:"'DM Sans',sans-serif" }}>{a.message}</p>
                    <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:5, fontSize:11.5, fontWeight:600, padding:'3px 9px', borderRadius:6, background:tc.bg, color:tc.color, border:`1px solid ${tc.border}`, fontFamily:"'DM Sans',sans-serif" }}>{tc.icon}{tc.label}</span>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:5, fontSize:11.5, fontWeight:600, padding:'3px 9px', borderRadius:6, background:tg.bg, color:tg.color, border:`1px solid ${tg.color}25`, fontFamily:"'DM Sans',sans-serif" }}>
                        {tg.icon} {a.targetType==='class'?`Class: ${a.targetClass}`:tg.label}
                      </span>
                      <span style={{ fontSize:11.5, color:'rgba(255,255,255,0.25)', fontFamily:"'DM Sans',sans-serif" }}>By {a.creatorName||'Admin'}</span>
                      <span style={{ fontSize:11.5, color:'rgba(255,255,255,0.2)', fontFamily:"'JetBrains Mono',monospace" }}>{new Date(a.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'2-digit'})}</span>
                      {a.expiresAt && <span style={{ fontSize:11, color:exp?'rgba(255,255,255,0.2)':'#FDE68A', fontFamily:"'DM Sans',sans-serif" }}>{exp?'Expired':'Expires'} {new Date(a.expiresAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short'})}</span>}
                    </div>
                  </div>
                  <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                    <button onClick={()=>togglePin(a)} title={a.pinned?'Unpin':'Pin'}
                      style={{ width:32, height:32, borderRadius:8, border:`1px solid ${a.pinned?tc.border:'var(--border-mid)'}`, background:a.pinned?tc.bg:'var(--bg-overlay)', color:a.pinned?tc.color:'var(--text-muted)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <Pin size={13}/>
                    </button>
                    <button onClick={()=>openEdit(a)}
                      style={{ width:32, height:32, borderRadius:8, border:'1px solid var(--border-mid)', background:'var(--bg-overlay)', color:'var(--text-secondary)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all .15s' }}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--accent)';e.currentTarget.style.color='var(--accent-text)';}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border-mid)';e.currentTarget.style.color='var(--text-secondary)';}}>
                      <Edit2 size={13}/>
                    </button>
                    <button onClick={()=>{setSelected(a);setError('');setModal('delete');}}
                      style={{ width:32, height:32, borderRadius:8, border:'1px solid rgba(239,68,68,0.2)', background:'rgba(239,68,68,0.06)', color:'rgba(248,113,113,0.8)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all .15s' }}
                      onMouseEnter={e=>{e.currentTarget.style.background='rgba(239,68,68,0.15)';e.currentTarget.style.color='#FCA5A5';}}
                      onMouseLeave={e=>{e.currentTarget.style.background='rgba(239,68,68,0.06)';e.currentTarget.style.color='rgba(248,113,113,0.8)';}}>
                      <Trash2 size={13}/>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Form Modal ── */}
      {modal === 'form' && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setModal(null)}>
          <div className="modal" style={{ maxWidth:520 }}>
            <div className="modal-head">
              <h2 className="modal-title">{selected?'Edit Announcement':'New Announcement'}</h2>
              <button className="modal-close" onClick={()=>setModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              {error && <div className="alert-error">{error}</div>}
              <form onSubmit={handleSubmit}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>

                  <div style={{ gridColumn:'span 2' }}>
                    <label className="label">Title *</label>
                    <input className="input" placeholder="e.g. School Closed Tomorrow" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} required/>
                  </div>

                  <div style={{ gridColumn:'span 2' }}>
                    <label className="label">Message *</label>
                    <textarea className="input" rows={4} placeholder="Write your announcement…" value={form.message} onChange={e=>setForm(p=>({...p,message:e.target.value}))} style={{ resize:'vertical' }} required/>
                  </div>

                  {/* Type selector */}
                  <div style={{ gridColumn:'span 2' }}>
                    <label className="label">Type</label>
                    <div style={{ display:'flex', gap:8 }}>
                      {Object.entries(TYPE_CFG).map(([k,v]) => (
                        <button key={k} type="button" onClick={()=>setForm(p=>({...p,type:k}))}
                          style={{ flex:1, padding:'9px 8px', borderRadius:10, border:`1.5px solid ${form.type===k?v.border:'var(--border-soft)'}`, background:form.type===k?v.bg:'var(--bg-overlay)', color:form.type===k?v.color:'var(--text-muted)', cursor:'pointer', fontSize:12, fontWeight:600, fontFamily:"'DM Sans',sans-serif", display:'flex', alignItems:'center', justifyContent:'center', gap:5, transition:'all .15s' }}>
                          {v.icon} {v.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Target selector */}
                  <div style={{ gridColumn:'span 2' }}>
                    <label className="label">Send To</label>
                    <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                      {Object.entries(TARGET_CFG).map(([k,v]) => (
                        <button key={k} type="button" onClick={()=>setForm(p=>({...p,targetType:k,targetClass:''}))}
                          style={{ padding:'9px 16px', borderRadius:10, border:`1.5px solid ${form.targetType===k?`${v.color}50`:'var(--border-soft)'}`, background:form.targetType===k?v.bg:'var(--bg-overlay)', color:form.targetType===k?v.color:'var(--text-muted)', cursor:'pointer', fontSize:12.5, fontWeight:600, fontFamily:"'DM Sans',sans-serif", display:'flex', alignItems:'center', gap:6, transition:'all .15s' }}>
                          {v.icon} {v.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Class selector — shown only when targetType === 'class' */}
                  {form.targetType === 'class' && (
                    <div style={{ gridColumn:'span 2' }}>
                      <label className="label">Select Class *</label>
                      <select className="input" value={form.targetClass} onChange={e=>setForm(p=>({...p,targetClass:e.target.value}))} required>
                        <option value="">— Select class —</option>
                        {classes.map(c=><option key={c._id} value={`${c.name} - ${c.section}`}>{c.name} – {c.section} · Grade {c.grade}</option>)}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="label">Expiry Date <span style={{ fontWeight:400, fontSize:11, color:'rgba(255,255,255,0.25)', textTransform:'none', letterSpacing:0 }}>(optional)</span></label>
                    <input type="date" className="input" value={form.expiresAt} min={new Date().toISOString().slice(0,10)} onChange={e=>setForm(p=>({...p,expiresAt:e.target.value}))}/>
                  </div>

                  <div style={{ display:'flex', alignItems:'center', gap:10, paddingTop:20 }}>
                    <button type="button" onClick={()=>setForm(p=>({...p,pinned:!p.pinned}))}
                      style={{ width:36, height:36, borderRadius:9, border:`1.5px solid ${form.pinned?'rgba(252,211,77,0.5)':'var(--border-mid)'}`, background:form.pinned?'rgba(252,211,77,0.1)':'var(--bg-overlay)', color:form.pinned?'#FCD34D':'var(--text-muted)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <Pin size={15}/>
                    </button>
                    <span style={{ fontSize:13, color:form.pinned?'#FCD34D':'var(--text-muted)', fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>
                      {form.pinned?'Pinned to top':'Pin to top'}
                    </span>
                  </div>

                </div>
                <div className="modal-footer">
                  <button type="submit" className="btn-accent" style={{ flex:1 }} disabled={saving}>
                    {saving?'Saving…':selected?'Save Changes':'Send Announcement'}
                  </button>
                  <button type="button" className="btn-secondary" onClick={()=>setModal(null)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Modal ── */}
      {modal === 'delete' && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setModal(null)}>
          <div className="del-modal">
            <div style={{ width:52, height:52, borderRadius:14, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
              <Trash2 size={24} color="#F87171"/>
            </div>
            <h3 className="del-title">Delete Announcement?</h3>
            <p className="del-sub">Permanently delete <strong style={{ color:'var(--text-primary)' }}>"{selected?.title}"</strong>? This cannot be undone.</p>
            {error && <p style={{ color:'#FCA5A5', fontSize:13, marginBottom:12, textAlign:'center' }}>{error}</p>}
            <div style={{ display:'flex', gap:10 }}>
              <button onClick={handleDelete} disabled={saving} style={{ flex:1, padding:'10px', borderRadius:9, border:'none', background:'linear-gradient(135deg,#dc2626,#ef4444)', color:'#fff', fontWeight:700, fontSize:13.5, cursor:saving?'not-allowed':'pointer', opacity:saving?.7:1, fontFamily:"'DM Sans',sans-serif" }}>
                {saving?'Deleting…':'Yes, Delete'}
              </button>
              <button onClick={()=>setModal(null)} style={{ flex:1, padding:'10px', borderRadius:9, border:'1px solid var(--border-mid)', background:'var(--bg-overlay)', color:'var(--text-secondary)', fontWeight:600, fontSize:13.5, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}