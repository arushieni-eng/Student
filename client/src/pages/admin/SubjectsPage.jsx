import { useEffect, useState } from 'react';
import api from '../../services/api';
import { BookOpen, Target, CheckCircle, UserCog, AlertTriangle } from "lucide-react";

// ── Avatar gradients (same palette as Students / Classes) ─────────────────────
const avatarGrads = [
  { bg:'linear-gradient(135deg,#4F46E5,#818CF8)', shadow:'rgba(79,70,229,0.5)',  ring:'rgba(129,140,248,0.3)' },
  { bg:'linear-gradient(135deg,#059669,#34D399)', shadow:'rgba(5,150,105,0.5)',  ring:'rgba(52,211,153,0.3)'  },
  { bg:'linear-gradient(135deg,#D97706,#FCD34D)', shadow:'rgba(217,119,6,0.5)',  ring:'rgba(252,211,77,0.3)'  },
  { bg:'linear-gradient(135deg,#DB2777,#F472B6)', shadow:'rgba(219,39,119,0.5)', ring:'rgba(244,114,182,0.3)' },
  { bg:'linear-gradient(135deg,#2563EB,#60A5FA)', shadow:'rgba(37,99,235,0.5)',  ring:'rgba(96,165,250,0.3)'  },
  { bg:'linear-gradient(135deg,#0D9488,#2DD4BF)', shadow:'rgba(13,148,136,0.5)', ring:'rgba(45,212,191,0.3)'  },
  { bg:'linear-gradient(135deg,#7C3AED,#A78BFA)', shadow:'rgba(124,58,237,0.5)', ring:'rgba(167,139,250,0.3)' },
];

const defaultForm = { name:'', code:'', description:'', className:'', teachers:[], maxMarks:100, passingMarks:35 };

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;700;800&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap');

  @keyframes subIn   { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
  @keyframes subSpin { to{transform:rotate(360deg)} }
  @keyframes subFade { from{opacity:0} to{opacity:1} }
  @keyframes subShake{ 0%,100%{transform:translateX(0)} 20%{transform:translateX(-5px)} 40%{transform:translateX(5px)} 60%{transform:translateX(-3px)} 80%{transform:translateX(3px)} }

  .subp { font-family:'DM Sans',sans-serif; }

  /* ── Header ── */
  .subp-header { margin-bottom:24px; animation:subIn 0.4s ease both; }
  .subp-breadcrumb { font-family:'DM Sans',sans-serif; font-size:11px; font-weight:600; letter-spacing:0.08em; text-transform:uppercase; color:rgba(255,255,255,0.35); display:flex; align-items:center; gap:5px; margin-bottom:6px; }
  .subp-title { font-family:'Bricolage Grotesque',sans-serif; font-size:28px; font-weight:800; color:rgba(255,255,255,0.93); letter-spacing:-0.03em; }
  .subp-sub { font-size:13px; color:rgba(255,255,255,0.35); margin-top:4px; font-family:'DM Sans',sans-serif; }

  .subp-add-btn {
    display:flex; align-items:center; gap:8px;
    padding:10px 20px; border-radius:12px; border:none; cursor:pointer;
    font-family:'Bricolage Grotesque',sans-serif; font-size:13px; font-weight:700;
    background:linear-gradient(135deg,#2563eb,#3b82f6); color:#fff;
    box-shadow:0 6px 20px rgba(37,99,235,0.4);
    transition:all 0.22s cubic-bezier(0.22,1,0.36,1);
  }
  .subp-add-btn:hover { transform:translateY(-2px); box-shadow:0 12px 30px rgba(37,99,235,0.5); }

  /* ── Stats ── */
  .subp-stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:12px; margin-bottom:22px; animation:subIn 0.4s ease both; }
  .subp-stat-box {
    border-radius:16px; padding:16px 18px;
    border:1px solid rgba(255,255,255,0.07);
    display:flex; align-items:center; gap:12px;
    backdrop-filter:blur(8px);
  }
  .subp-stat-icon { width:40px; height:40px; border-radius:12px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .subp-stat-val { font-family:'Bricolage Grotesque',sans-serif; font-size:22px; font-weight:800; color:rgba(255,255,255,0.93); line-height:1; }
  .subp-stat-lbl { font-size:11px; color:rgba(255,255,255,0.35); margin-top:2px; font-weight:500; }

  /* ── Section card ── */
  .subp-card {
    background:rgba(255,255,255,0.03);
    border-radius:20px;
    border:1px solid rgba(255,255,255,0.07);
    overflow:hidden;
    animation:subIn 0.5s ease 0.1s both;
  }

  /* ── Toolbar ── */
  .subp-toolbar {
    display:flex; align-items:center; justify-content:space-between;
    padding:16px 20px; border-bottom:1px solid rgba(255,255,255,0.06);
    gap:12px; flex-wrap:wrap;
  }
  .subp-search-wrap {
    display:flex; align-items:center; gap:9px;
    background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.08);
    border-radius:10px; padding:8px 14px; flex:1; max-width:340px;
  }
  .subp-search-wrap input {
    background:none; border:none; outline:none; font-size:13px;
    color:rgba(255,255,255,0.8); width:100%; font-family:'DM Sans',sans-serif;
  }
  .subp-search-wrap input::placeholder { color:rgba(255,255,255,0.25); }
  .subp-count { font-size:12px; color:rgba(255,255,255,0.3); font-weight:500; white-space:nowrap; }

  /* ── Table ── */
  .subp-table { width:100%; border-collapse:collapse; }
  .subp-table thead tr { border-bottom:1px solid rgba(255,255,255,0.06); }
  .subp-table th {
    padding:10px 16px; text-align:left;
    font-family:'DM Sans',sans-serif; font-size:10.5px; font-weight:700;
    letter-spacing:0.1em; text-transform:uppercase; color:rgba(255,255,255,0.25);
  }
  .subp-table tbody tr {
    border-bottom:1px solid rgba(255,255,255,0.04);
    transition:background 0.15s;
    animation:subIn 0.4s ease both;
  }
  .subp-table tbody tr:hover { background:rgba(255,255,255,0.03); }
  .subp-table tbody tr:last-child td { border-bottom:none; }
  .subp-table td { padding:14px 16px; vertical-align:middle; }

  /* ── Avatar ── */
  .subp-av-wrap { position:relative; flex-shrink:0; }
  .subp-av-glow { position:absolute; inset:-3px; border-radius:15px; opacity:0.25; filter:blur(6px); z-index:0; }
  .subp-av {
    position:relative; z-index:1;
    width:44px; height:44px; border-radius:13px;
    display:flex; align-items:center; justify-content:center;
    font-family:'JetBrains Mono',monospace;
    font-weight:700; font-size:11px; color:#fff; letter-spacing:0.05em;
    transition:transform 0.25s cubic-bezier(0.34,1.56,0.64,1); cursor:default;
  }
  .subp-av:hover { transform:scale(1.1) rotate(-5deg); }

  /* ── Badges ── */
  .subp-code-badge {
    font-family:'JetBrains Mono',monospace; font-size:11px; font-weight:700;
    padding:4px 10px; border-radius:8px;
  }
  .subp-marks-badge {
    display:inline-flex; align-items:center;
    font-family:'JetBrains Mono',monospace; font-size:12px; font-weight:700;
    padding:4px 10px; border-radius:8px;
  }

  /* ── Empty / Loading ── */
  .subp-empty { text-align:center; padding:72px 24px; }
  .subp-spinner { width:28px; height:28px; border-radius:50%; border:2.5px solid rgba(255,255,255,0.08); border-top-color:#3b82f6; animation:subSpin 0.8s linear infinite; }

  /* ── Overlay / Modal ── */
  .subp-overlay {
    position:fixed; inset:0; background:rgba(0,0,0,0.7); backdrop-filter:blur(8px);
    z-index:50; display:flex; align-items:center; justify-content:center; padding:20px;
    animation:subFade 0.2s ease;
  }
  .subp-modal {
    background:#13151c; border:1px solid rgba(255,255,255,0.1);
    border-radius:24px; width:100%; max-width:560px; max-height:90vh; overflow-y:auto;
    box-shadow:0 40px 100px rgba(0,0,0,0.6);
    animation:subIn 0.3s cubic-bezier(0.22,1,0.36,1);
  }
  .subp-modal-head { padding:24px 28px 0; display:flex; align-items:center; justify-content:space-between; }
  .subp-modal-title { font-family:'Bricolage Grotesque',sans-serif; font-size:19px; font-weight:800; color:rgba(255,255,255,0.93); letter-spacing:-0.025em; }
  .subp-modal-close {
    width:34px; height:34px; border-radius:10px;
    border:1px solid rgba(255,255,255,0.1); background:rgba(255,255,255,0.05);
    cursor:pointer; display:flex; align-items:center; justify-content:center;
    color:rgba(255,255,255,0.4); font-size:15px; transition:all 0.15s;
  }
  .subp-modal-close:hover { border-color:rgba(239,68,68,0.4); color:#FCA5A5; background:rgba(239,68,68,0.08); }
  .subp-modal-body { padding:20px 28px 28px; }

  .subp-label {
    font-family:'DM Sans',sans-serif; font-size:10.5px; font-weight:700;
    letter-spacing:0.1em; text-transform:uppercase; color:rgba(255,255,255,0.3);
    margin-bottom:6px; display:block;
  }
  .subp-input {
    width:100%; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1);
    border-radius:10px; padding:10px 13px;
    font-family:'DM Sans',sans-serif; font-size:13.5px; color:rgba(255,255,255,0.88);
    outline:none; transition:all 0.2s; box-sizing:border-box; resize:vertical;
  }
  .subp-input:focus { background:rgba(255,255,255,0.07); border-color:#3b82f6; box-shadow:0 0 0 3px rgba(59,130,246,0.12); }
  .subp-input::placeholder { color:rgba(255,255,255,0.2); }
  .subp-grid2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
  .subp-col2 { grid-column:span 2; }
  .subp-form-footer {
    display:flex; gap:10px; padding-top:18px;
    border-top:1px solid rgba(255,255,255,0.07); margin-top:4px;
  }
  .subp-submit {
    flex:1; padding:12px; border-radius:11px; border:none; cursor:pointer;
    font-family:'Bricolage Grotesque',sans-serif; font-size:13.5px; font-weight:700; color:#fff;
    background:linear-gradient(135deg,#2563eb,#3b82f6);
    box-shadow:0 6px 20px rgba(37,99,235,0.35); transition:all 0.2s;
  }
  .subp-submit:hover { transform:translateY(-1px); }
  .subp-submit:disabled { opacity:0.6; cursor:not-allowed; transform:none; }
  .subp-cancel {
    padding:12px 20px; border-radius:11px;
    border:1px solid rgba(255,255,255,0.1); background:rgba(255,255,255,0.05);
    cursor:pointer; font-family:'Bricolage Grotesque',sans-serif; font-size:13.5px; font-weight:700;
    color:rgba(255,255,255,0.5); transition:all 0.2s;
  }
  .subp-cancel:hover { background:rgba(255,255,255,0.08); color:rgba(255,255,255,0.7); }
  .subp-error {
    background:rgba(239,68,68,0.08); border:1px solid rgba(239,68,68,0.25);
    border-radius:10px; padding:10px 14px; margin-bottom:16px;
    font-size:13px; color:#FCA5A5; font-weight:500;
  }

  /* ── Delete modal ── */
  .subp-del-modal {
    background:#13151c; border:1px solid rgba(255,255,255,0.1);
    border-radius:24px; width:100%; max-width:400px; padding:32px;
    box-shadow:0 40px 100px rgba(0,0,0,0.6);
    animation:subShake 0.4s ease; text-align:center;
  }
  .subp-del-title { font-family:'Bricolage Grotesque',sans-serif; font-size:20px; font-weight:800; color:rgba(255,255,255,0.93); margin-bottom:8px; }
  .subp-del-sub { font-size:13px; color:rgba(255,255,255,0.4); line-height:1.6; margin-bottom:24px; font-family:'DM Sans',sans-serif; }
`;

export default function SubjectsPage() {
  const [subjects,      setSubjects]      = useState([]);
  const [teacherList,   setTeacherList]   = useState([]); // all teachers from DB
  const [loading,       setLoading]       = useState(true);
  const [modal,         setModal]         = useState(null);
  const [selected,      setSelected]      = useState(null);
  const [form,          setForm]          = useState(defaultForm);
  const [saving,        setSaving]        = useState(false);
  const [search,        setSearch]        = useState('');
  const [error,         setError]         = useState('');
  const [teacherInput,  setTeacherInput]  = useState('');
  const [showSuggest,   setShowSuggest]   = useState(false);

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const [subRes, tchRes] = await Promise.all([api.get('/subjects'), api.get('/teachers')]);
      setSubjects(subRes.data.data || []);
      setTeacherList(tchRes.data.data || []);
    } catch { setSubjects([]); }
    setLoading(false);
  };
  useEffect(() => { fetchSubjects(); }, []);

  const openAdd  = () => { setForm(defaultForm); setSelected(null); setError(''); setModal('add'); };
  const openEdit = s => {
    setSelected(s);
    setForm({ name:s.name||'', code:s.code||'', description:s.description||'', className:s.class?.name||'', teachers: s.teachers || (s.teacher?.user?.name ? [s.teacher.user.name] : []), maxMarks:s.maxMarks??100, passingMarks:s.passingMarks??35 });
    setError(''); setModal('edit');
  };

  const handleSubmit = async e => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { ...form, code: form.code.toUpperCase(), teacherName: form.teachers };
      modal==='add' ? await api.post('/subjects', payload) : await api.put(`/subjects/${selected._id}`, payload);
      setModal(null); fetchSubjects();
    } catch (err) { setError(err.response?.data?.message || 'Something went wrong'); }
    setSaving(false);
  };

  const handleDelete = async () => {
    setSaving(true); setError('');
    try { await api.delete(`/subjects/${selected._id}`); setModal(null); fetchSubjects(); }
    catch (err) { setError(err.response?.data?.message || 'Error deleting'); }
    setSaving(false);
  };

  const filtered = subjects.filter(s =>
    [s.name, s.code, s.class?.name, ...(s.teachers||[])].some(v => v?.toLowerCase().includes(search.toLowerCase()))
  );
  const avgMax = subjects.length ? Math.round(subjects.reduce((a,s)=>a+(s.maxMarks||0),0)/subjects.length) : 0;
  const teacherCount = new Set(subjects.flatMap(s => s.teachers || (s.teacher?.user?.name ? [s.teacher.user.name] : [])).filter(Boolean)).size;

  return (
    <>
      <style>{css}</style>
      <div className="subp">

        {/* ── Header ── */}
        <div className="subp-header">
          <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:16 }}>
            <div>
              <div className="subp-breadcrumb">
                <BookOpen size={13} />
                <span>Admin</span>
                <span>·</span>
                <span>Subjects</span>
              </div>
              <h1 className="subp-title">Subjects</h1>
              <p className="subp-sub">{subjects.length} subjects configured</p>
            </div>
            <button className="subp-add-btn" onClick={openAdd}>
              <span style={{ fontSize:18, lineHeight:1 }}>+</span> Add Subject
            </button>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="subp-stats">
          {[
            { icon:<BookOpen size={17} color="#60a5fa"/>,  val:subjects.length, lbl:'Total Subjects',    bg:'rgba(96,165,250,0.08)',  iconBg:'rgba(96,165,250,0.15)'   },
            { icon:<Target size={17} color="#34d399"/>,    val:avgMax,          lbl:'Avg Max Marks',     bg:'rgba(52,211,153,0.08)',  iconBg:'rgba(52,211,153,0.15)'   },
            { icon:<CheckCircle size={17} color="#fcd34d"/>,val:35,             lbl:'Default Pass',      bg:'rgba(252,211,77,0.08)',  iconBg:'rgba(252,211,77,0.15)'   },
            { icon:<UserCog size={17} color="#a78bfa"/>,   val:teacherCount,    lbl:'Teachers Assigned', bg:'rgba(167,139,250,0.08)', iconBg:'rgba(167,139,250,0.15)'  },
          ].map(s => (
            <div key={s.lbl} className="subp-stat-box" style={{ background:s.bg }}>
              <div className="subp-stat-icon" style={{ background:s.iconBg }}>{s.icon}</div>
              <div>
                <div className="subp-stat-val">{s.val}</div>
                <div className="subp-stat-lbl">{s.lbl}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Table card ── */}
        <div className="subp-card">
          <div className="subp-toolbar">
            <div className="subp-search-wrap">
              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" style={{ color:'rgba(255,255,255,0.25)', flexShrink:0 }}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input placeholder="Search by name, code, teacher…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <span className="subp-count">{filtered.length} found</span>
          </div>

          <div style={{ overflowX:'auto' }}>
            <table className="subp-table">
              <thead>
                <tr>
                  {['Subject', 'Code', 'Max Marks', 'Pass Marks', 'Actions'].map(h =>
                    <th key={h}>{h}</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'52px 0', gap:12 }}>
                      <div className="subp-spinner" />
                      <span style={{ fontSize:13, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif" }}>Loading subjects…</span>
                    </div>
                  </td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={5}>
                    <div className="subp-empty">
                      <BookOpen size={44} color="rgba(255,255,255,0.1)" style={{ margin:'0 auto 14px', display:'block' }} />
                      <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'rgba(255,255,255,0.25)', letterSpacing:'-0.02em' }}>No subjects found</p>
                      <p style={{ fontSize:12, color:'rgba(255,255,255,0.15)', marginTop:5, fontFamily:"'DM Sans',sans-serif" }}>
                        {search ? 'Try a different search term' : 'Click "Add Subject" to create your first subject'}
                      </p>
                    </div>
                  </td></tr>
                ) : filtered.map((s, i) => {
                  const av      = avatarGrads[i % avatarGrads.length];
                  const code    = s.code?.slice(0, 3) || '?';
                  const teachers = s.teachers?.length ? s.teachers : (s.teacher?.user?.name ? [s.teacher.user.name] : []);

                  return (
                    <tr key={s._id} style={{ animationDelay:`${i * 35}ms` }}>

                      {/* ── Subject cell — name + teacher + class stacked ── */}
                      <td style={{ minWidth:300 }}>
                        <div style={{ display:'flex', alignItems:'flex-start', gap:12 }}>
                          <div className="subp-av-wrap" style={{ flexShrink:0, marginTop:2 }}>
                            <div className="subp-av-glow" style={{ background:av.bg }} />
                            <div className="subp-av" style={{ background:av.bg, boxShadow:`0 6px 18px ${av.shadow}`, border:`1.5px solid ${av.ring}` }}>
                              {code}
                            </div>
                          </div>
                          <div style={{ minWidth:0, display:'flex', flexDirection:'column', gap:4 }}>
                            {/* Subject name */}
                            <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:14.5, color:'rgba(255,255,255,0.93)', letterSpacing:'-0.025em', lineHeight:1.2 }}>
                              {s.name}
                            </div>
                            {/* Teacher row */}
                            <div style={{ display:'flex', alignItems:'center', gap:5, flexWrap:'wrap' }}>
                              <UserCog size={10} color="rgba(255,255,255,0.22)" style={{ flexShrink:0 }}/>
                              {teachers.length
                                ? teachers.map((t,ti) => (
                                    <span key={ti} style={{ fontSize:11.5, fontWeight:600, color:'rgba(255,255,255,0.6)', background:'rgba(255,255,255,0.05)', padding:'2px 8px', borderRadius:6, border:'1px solid rgba(255,255,255,0.08)', fontFamily:"'DM Sans',sans-serif", whiteSpace:'nowrap' }}>{t}</span>
                                  ))
                                : <span style={{ fontSize:11, color:'rgba(255,255,255,0.2)', fontStyle:'italic', fontFamily:"'DM Sans',sans-serif" }}>No teacher assigned</span>
                              }
                            </div>
                            {/* Class row */}
                            {s.class?.name && (
                              <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                                <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={2} strokeLinecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
                                <span style={{ fontSize:11.5, fontWeight:700, color:av.ring.replace('0.3)','1)'), background:av.ring.replace('0.3)','0.1)'), padding:'2px 9px', borderRadius:6, border:`1px solid ${av.ring}`, fontFamily:"'DM Sans',sans-serif", whiteSpace:'nowrap' }}>
                                  {s.class.name}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Code */}
                      <td>
                        <span className="subp-code-badge" style={{ background:av.ring, color:'rgba(255,255,255,0.8)', border:`1px solid ${av.ring}` }}>
                          {s.code}
                        </span>
                      </td>

                      {/* Max Marks */}
                      <td>
                        <span className="subp-marks-badge" style={{ background:'rgba(52,211,153,0.1)', color:'#6EE7B7', border:'1px solid rgba(52,211,153,0.2)' }}>
                          {s.maxMarks}
                        </span>
                      </td>

                      {/* Pass Marks */}
                      <td>
                        <span className="subp-marks-badge" style={{ background:'rgba(239,68,68,0.1)', color:'#FCA5A5', border:'1px solid rgba(239,68,68,0.2)' }}>
                          {s.passingMarks}
                        </span>
                      </td>

                      {/* Actions */}
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          <button
                            onClick={() => openEdit(s)}
                            style={{ padding:'6px 14px', fontSize:11.5, fontWeight:600, borderRadius:8, border:'1px solid rgba(255,255,255,0.1)', background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.5)', cursor:'pointer', transition:'all 140ms', whiteSpace:'nowrap', fontFamily:"'DM Sans',sans-serif" }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor='#3b82f6'; e.currentTarget.style.color='#93c5fd'; e.currentTarget.style.background='rgba(59,130,246,0.1)'; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.1)'; e.currentTarget.style.color='rgba(255,255,255,0.5)'; e.currentTarget.style.background='rgba(255,255,255,0.05)'; }}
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
          <div className="subp-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
            <div className="subp-modal">
              <div className="subp-modal-head">
                <h2 className="subp-modal-title">{modal === 'add' ? '+ Add New Subject' : 'Edit Subject'}</h2>
                <button className="subp-modal-close" onClick={() => setModal(null)}>✕</button>
              </div>
              <div className="subp-modal-body">
                {error && <div className="subp-error">{error}</div>}

                {/* Live preview */}
                {form.name && (
                  <div style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 16px', marginBottom:16, borderRadius:12, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)' }}>
                    {(() => {
                      const idx = Math.abs((form.name.charCodeAt(0) || 0)) % avatarGrads.length;
                      const av  = avatarGrads[idx];
                      const code = (form.code || form.name).slice(0, 3).toUpperCase();
                      return (
                        <>
                          <div style={{ width:46, height:46, borderRadius:13, background:av.bg, boxShadow:`0 6px 18px ${av.shadow}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'JetBrains Mono',monospace", fontWeight:700, fontSize:11, color:'#fff', border:`1.5px solid ${av.ring}`, flexShrink:0, letterSpacing:'0.05em' }}>
                            {code}
                          </div>
                          <div>
                            <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, color:'rgba(255,255,255,0.9)', letterSpacing:'-0.03em' }}>{form.name}</div>
                            <div style={{ fontSize:11.5, color:'rgba(255,255,255,0.3)', marginTop:3, fontFamily:"'DM Sans',sans-serif" }}>
                              {form.code || 'No code'}{form.className ? ` · ${form.className}` : ''}
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="subp-grid2">
                    <div><label className="subp-label">Subject Name *</label><input className="subp-input" required placeholder="Mathematics" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))}/></div>
                    <div><label className="subp-label">Subject Code *</label><input className="subp-input" required placeholder="MATH10" value={form.code} onChange={e=>setForm(p=>({...p,code:e.target.value.toUpperCase()}))}/></div>
                    <div><label className="subp-label">Max Marks</label><input type="number" className="subp-input" value={form.maxMarks} min={0} onChange={e=>setForm(p=>({...p,maxMarks:e.target.value}))}/></div>
                    <div><label className="subp-label">Passing Marks</label><input type="number" className="subp-input" value={form.passingMarks} min={0} onChange={e=>setForm(p=>({...p,passingMarks:e.target.value}))}/></div>
                    <div><label className="subp-label">Class</label><input className="subp-input" placeholder="e.g. Class 10 – A" value={form.className} onChange={e=>setForm(p=>({...p,className:e.target.value}))}/></div>
                    <div style={{ gridColumn:'span 2' }}>
                      <label className="subp-label">Teachers <span style={{ textTransform:'none', fontWeight:500, color:'rgba(255,255,255,0.2)', letterSpacing:0 }}>(select from list or type to search)</span></label>
                      <div style={{ position:'relative' }}>
                        <div style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, padding:'8px 10px', display:'flex', flexWrap:'wrap', gap:6, minHeight:44, alignItems:'center', cursor:'text' }}
                          onClick={e => { e.currentTarget.querySelector('input')?.focus(); setShowSuggest(true); }}>
                          {(form.teachers||[]).map((t,ti) => (
                            <span key={ti} style={{ display:'inline-flex', alignItems:'center', gap:5, fontSize:12.5, fontWeight:600, color:'rgba(255,255,255,0.85)', background:'rgba(129,140,248,0.12)', padding:'4px 10px', borderRadius:7, border:'1px solid rgba(129,140,248,0.25)' }}>
                              {t}
                              <button type="button" onClick={e => { e.stopPropagation(); setForm(p => ({ ...p, teachers: p.teachers.filter((_,i)=>i!==ti) })); }}
                                style={{ background:'none', border:'none', cursor:'pointer', color:'rgba(255,255,255,0.4)', padding:0, lineHeight:1, fontSize:15, display:'flex' }}>×</button>
                            </span>
                          ))}
                          <input
                            value={teacherInput}
                            placeholder={form.teachers?.length ? '' : 'Search teacher name…'}
                            style={{ background:'none', border:'none', outline:'none', fontSize:13, color:'rgba(255,255,255,0.8)', fontFamily:"'DM Sans',sans-serif", flex:1, minWidth:140 }}
                            onChange={e => { setTeacherInput(e.target.value); setShowSuggest(true); }}
                            onFocus={() => setShowSuggest(true)}
                            onBlur={() => setTimeout(() => setShowSuggest(false), 150)}
                            onKeyDown={e => {
                              if (e.key==='Backspace' && !teacherInput && form.teachers?.length)
                                setForm(p => ({ ...p, teachers: p.teachers.slice(0,-1) }));
                              if (e.key==='Escape') setShowSuggest(false);
                            }}
                          />
                        </div>
                        {/* Dropdown suggestions */}
                        {showSuggest && (() => {
                          const q = teacherInput.toLowerCase();
                          const suggestions = teacherList
                            .map(t => t.user?.name || t.name || '')
                            .filter(n => n && !form.teachers?.includes(n) && (!q || n.toLowerCase().includes(q)));
                          if (!suggestions.length) return null;
                          return (
                            <div style={{ position:'absolute', top:'calc(100% + 6px)', left:0, right:0, zIndex:50, background:'#13151c', border:'1px solid rgba(255,255,255,0.1)', borderRadius:12, boxShadow:'0 16px 48px rgba(0,0,0,0.6)', overflow:'hidden', maxHeight:200, overflowY:'auto' }}>
                              {suggestions.map((name, si) => {
                                const t = teacherList.find(t => (t.user?.name||t.name)===name);
                                const subs = t?.subjects || [];
                                return (
                                  <button key={si} type="button"
                                    onMouseDown={e => { e.preventDefault(); setForm(p => ({ ...p, teachers:[...(p.teachers||[]),name] })); setTeacherInput(''); setShowSuggest(false); }}
                                    style={{ width:'100%', display:'flex', alignItems:'center', gap:10, padding:'10px 14px', background:'none', border:'none', cursor:'pointer', textAlign:'left', transition:'background 120ms' }}
                                    onMouseEnter={e => e.currentTarget.style.background='rgba(129,140,248,0.08)'}
                                    onMouseLeave={e => e.currentTarget.style.background='none'}
                                  >
                                    <div style={{ width:32, height:32, borderRadius:9, background:'linear-gradient(135deg,#4F46E5,#818CF8)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:12, color:'#fff', flexShrink:0 }}>
                                      {name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase()}
                                    </div>
                                    <div style={{ flex:1, minWidth:0 }}>
                                      <div style={{ fontSize:13.5, fontWeight:600, color:'rgba(255,255,255,0.88)', fontFamily:"'DM Sans',sans-serif" }}>{name}</div>
                                      {subs.length > 0 && (
                                        <div style={{ fontSize:11, color:'rgba(255,255,255,0.3)', marginTop:2 }}>
                                          Teaches: {subs.slice(0,3).join(', ')}{subs.length>3?` +${subs.length-3} more`:''}
                                        </div>
                                      )}
                                    </div>
                                    <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="rgba(129,140,248,0.5)" strokeWidth={2.5} strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                                  </button>
                                );
                              })}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                    <div className="subp-col2"><label className="subp-label">Description</label><textarea className="subp-input" rows={2} placeholder="Brief description…" value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))}/></div>
                  </div>
                  <div className="subp-form-footer">
                    <button type="submit" className="subp-submit" disabled={saving}>{saving ? 'Saving…' : modal==='add' ? 'Add Subject' : 'Save Changes'}</button>
                    <button type="button" className="subp-cancel" onClick={()=>setModal(null)}>Cancel</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ── Delete Modal ── */}
        {modal === 'delete' && (
          <div className="subp-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
            <div className="subp-del-modal">
              <div style={{ width:54, height:54, borderRadius:14, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
                <AlertTriangle size={26} color="#F87171" />
              </div>
              <h3 className="subp-del-title">Delete Subject?</h3>
              <p className="subp-del-sub">Permanently delete <strong style={{ color:'rgba(255,255,255,0.8)' }}>{selected?.name}</strong> ({selected?.code})? This cannot be undone.</p>
              {error && <p style={{ color:'#FCA5A5', fontSize:13, marginBottom:12, textAlign:'center' }}>{error}</p>}
              <div style={{ display:'flex', gap:10 }}>
                <button
                  onClick={handleDelete} disabled={saving}
                  style={{ flex:1, padding:'11px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#dc2626,#ef4444)', color:'#fff', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:13.5, cursor:saving?'not-allowed':'pointer', opacity:saving?0.7:1 }}
                >
                  {saving ? 'Deleting…' : 'Yes, Delete'}
                </button>
                <button
                  onClick={() => setModal(null)}
                  style={{ flex:1, padding:'11px', borderRadius:10, border:'1px solid rgba(255,255,255,0.1)', background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.5)', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:13.5, cursor:'pointer' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}