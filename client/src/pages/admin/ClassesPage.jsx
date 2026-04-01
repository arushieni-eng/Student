import { useEffect, useState } from 'react';
import api from '../../services/api';
import { School, Users, Armchair, BarChart3, UserCog, DoorOpen, AlertTriangle } from "lucide-react";

// ── Avatar gradients (same palette as Students) ──────────────────────────────
const avatarGrads = [
  { bg:'linear-gradient(135deg,#4F46E5,#818CF8)', shadow:'rgba(79,70,229,0.5)',  ring:'rgba(129,140,248,0.3)' },
  { bg:'linear-gradient(135deg,#059669,#34D399)', shadow:'rgba(5,150,105,0.5)',  ring:'rgba(52,211,153,0.3)'  },
  { bg:'linear-gradient(135deg,#D97706,#FCD34D)', shadow:'rgba(217,119,6,0.5)',  ring:'rgba(252,211,77,0.3)'  },
  { bg:'linear-gradient(135deg,#DB2777,#F472B6)', shadow:'rgba(219,39,119,0.5)', ring:'rgba(244,114,182,0.3)' },
  { bg:'linear-gradient(135deg,#2563EB,#60A5FA)', shadow:'rgba(37,99,235,0.5)',  ring:'rgba(96,165,250,0.3)'  },
  { bg:'linear-gradient(135deg,#0D9488,#2DD4BF)', shadow:'rgba(13,148,136,0.5)', ring:'rgba(45,212,191,0.3)'  },
  { bg:'linear-gradient(135deg,#7C3AED,#A78BFA)', shadow:'rgba(124,58,237,0.5)', ring:'rgba(167,139,250,0.3)' },
];

const getAvatarForGrade = grade => avatarGrads[(parseInt(grade) || 1) % avatarGrads.length];

const defaultForm = { name:'', section:'', grade:'', room:'', capacity:40, classTeacher:'' };

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;700;800&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap');

  @keyframes cpIn    { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
  @keyframes cpSpin  { to{transform:rotate(360deg)} }
  @keyframes cpFade  { from{opacity:0} to{opacity:1} }
  @keyframes cpShake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-5px)} 40%{transform:translateX(5px)} 60%{transform:translateX(-3px)} 80%{transform:translateX(3px)} }
  @keyframes spin    { to{transform:rotate(360deg)} }

  .cp { font-family:'DM Sans',sans-serif; }

  /* ── Page header ── */
  .cp-header { margin-bottom:24px; animation:cpIn 0.4s ease both; }
  .cp-breadcrumb { font-family:'DM Sans',sans-serif; font-size:11px; font-weight:600; letter-spacing:0.08em; text-transform:uppercase; color:rgba(255,255,255,0.35); display:flex; align-items:center; gap:5px; margin-bottom:6px; }
  .cp-title { font-family:'Bricolage Grotesque',sans-serif; font-size:28px; font-weight:800; color:rgba(255,255,255,0.93); letter-spacing:-0.03em; }
  .cp-sub { font-size:13px; color:rgba(255,255,255,0.35); margin-top:4px; font-family:'DM Sans',sans-serif; }

  .cp-add-btn {
    display:flex; align-items:center; gap:8px;
    padding:10px 20px; border-radius:12px; border:none; cursor:pointer;
    font-family:'Bricolage Grotesque',sans-serif; font-size:13px; font-weight:700;
    background:linear-gradient(135deg,#d97706,#f59e0b); color:#fff;
    box-shadow:0 6px 20px rgba(217,119,6,0.4);
    transition:all 0.22s cubic-bezier(0.22,1,0.36,1);
  }
  .cp-add-btn:hover { transform:translateY(-2px); box-shadow:0 12px 30px rgba(217,119,6,0.5); }

  /* ── Stats ── */
  .cp-stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:12px; margin-bottom:22px; animation:cpIn 0.4s ease both; }
  .cp-stat-box {
    border-radius:16px; padding:16px 18px;
    border:1px solid rgba(255,255,255,0.07);
    background:rgba(255,255,255,0.04);
    display:flex; align-items:center; gap:12px;
    backdrop-filter:blur(8px);
  }
  .cp-stat-icon { width:40px; height:40px; border-radius:12px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .cp-stat-val { font-family:'Bricolage Grotesque',sans-serif; font-size:22px; font-weight:800; color:rgba(255,255,255,0.93); line-height:1; }
  .cp-stat-lbl { font-size:11px; color:rgba(255,255,255,0.35); margin-top:2px; font-weight:500; }

  /* ── Section card ── */
  .cp-section-card {
    background:rgba(255,255,255,0.03);
    border-radius:20px;
    border:1px solid rgba(255,255,255,0.07);
    overflow:hidden;
    animation:cpIn 0.5s ease 0.1s both;
  }

  /* ── Toolbar ── */
  .cp-toolbar {
    display:flex; align-items:center; justify-content:space-between;
    padding:16px 20px; border-bottom:1px solid rgba(255,255,255,0.06);
    gap:12px; flex-wrap:wrap;
  }
  .cp-search-wrap {
    display:flex; align-items:center; gap:9px;
    background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.08);
    border-radius:10px; padding:8px 14px; flex:1; max-width:340px;
  }
  .cp-search-wrap input {
    background:none; border:none; outline:none; font-size:13px;
    color:rgba(255,255,255,0.8); width:100%;
    font-family:'DM Sans',sans-serif;
  }
  .cp-search-wrap input::placeholder { color:rgba(255,255,255,0.25); }
  .cp-result-count { font-size:12px; color:rgba(255,255,255,0.3); font-weight:500; white-space:nowrap; }

  /* ── Table ── */
  .cp-table { width:100%; border-collapse:collapse; }
  .cp-table thead tr { border-bottom:1px solid rgba(255,255,255,0.06); }
  .cp-table th {
    padding:10px 16px; text-align:left;
    font-family:'DM Sans',sans-serif; font-size:10.5px; font-weight:700;
    letter-spacing:0.1em; text-transform:uppercase;
    color:rgba(255,255,255,0.25);
  }
  .cp-table tbody tr {
    border-bottom:1px solid rgba(255,255,255,0.04);
    transition:background 0.15s;
    animation:cpIn 0.4s ease both;
  }
  .cp-table tbody tr:hover { background:rgba(255,255,255,0.03); }
  .cp-table td { padding:14px 16px; vertical-align:middle; }

  /* ── Avatar ── */
  .av-glow {
    position:absolute; inset:-3px; border-radius:15px;
    opacity:0.25; filter:blur(6px); z-index:0;
  }
  .av-box {
    position:relative; z-index:1;
    width:46px; height:46px; border-radius:13px;
    display:flex; align-items:center; justify-content:center;
    font-family:'Bricolage Grotesque',sans-serif;
    font-weight:800; font-size:17px; color:#fff;
    letter-spacing:'-0.03em';
    transition:transform 0.25s cubic-bezier(0.34,1.56,0.64,1); cursor:default;
  }
  .av-box:hover { transform:scale(1.1) rotate(-5deg); }

  /* ── Badges ── */
  .id-badge {
    font-family:'JetBrains Mono',monospace; font-size:11px; font-weight:700;
    padding:3px 9px; border-radius:7px;
    background:rgba(255,255,255,0.05); color:rgba(255,255,255,0.4);
    border:1px solid rgba(255,255,255,0.07);
  }
  .status-badge {
    display:inline-flex; align-items:center; gap:6px;
    padding:4px 10px; border-radius:8px; font-size:11.5px; font-weight:600;
    font-family:'DM Sans',sans-serif;
  }
  .status-led { width:6px; height:6px; border-radius:50%; flex-shrink:0; }

  /* ── Fill bar ── */
  .fill-bar-wrap { height:5px; border-radius:99px; background:rgba(255,255,255,0.07); overflow:hidden; min-width:80px; }
  .fill-bar { height:100%; border-radius:99px; transition:width 1s cubic-bezier(0.22,1,0.36,1); }

  /* ── Empty / Loading ── */
  .cp-empty { text-align:center; padding:72px 24px; }
  .cp-spinner { width:28px; height:28px; border-radius:50%; border:2.5px solid rgba(255,255,255,0.08); border-top-color:#f59e0b; animation:cpSpin 0.8s linear infinite; }

  /* ── Overlay / Modal ── */
  .cp-overlay {
    position:fixed; inset:0; background:rgba(0,0,0,0.7); backdrop-filter:blur(8px);
    z-index:50; display:flex; align-items:center; justify-content:center; padding:20px;
    animation:cpFade 0.2s ease;
  }
  .cp-modal {
    background:#13151c; border:1px solid rgba(255,255,255,0.1);
    border-radius:24px; width:100%; max-width:520px;
    box-shadow:0 40px 100px rgba(0,0,0,0.6);
    animation:cpIn 0.3s cubic-bezier(0.22,1,0.36,1); overflow:hidden;
  }
  .cp-modal-head { padding:24px 28px 0; display:flex; align-items:center; justify-content:space-between; }
  .cp-modal-title { font-family:'Bricolage Grotesque',sans-serif; font-size:19px; font-weight:800; color:rgba(255,255,255,0.93); letter-spacing:-0.025em; }
  .cp-modal-close {
    width:34px; height:34px; border-radius:10px;
    border:1px solid rgba(255,255,255,0.1); background:rgba(255,255,255,0.05);
    cursor:pointer; display:flex; align-items:center; justify-content:center;
    color:rgba(255,255,255,0.4); font-size:15px; transition:all 0.15s;
  }
  .cp-modal-close:hover { border-color:rgba(239,68,68,0.4); color:#FCA5A5; background:rgba(239,68,68,0.08); }
  .cp-modal-body { padding:20px 28px 28px; }

  .cp-label {
    font-family:'DM Sans',sans-serif; font-size:10.5px; font-weight:700;
    letter-spacing:0.1em; text-transform:uppercase; color:rgba(255,255,255,0.3);
    margin-bottom:6px; display:block;
  }
  .cp-input {
    width:100%; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1);
    border-radius:10px; padding:10px 13px;
    font-family:'DM Sans',sans-serif; font-size:13.5px; color:rgba(255,255,255,0.88);
    outline:none; transition:all 0.2s; box-sizing:border-box;
  }
  .cp-input:focus { background:rgba(255,255,255,0.07); border-color:#f59e0b; box-shadow:0 0 0 3px rgba(245,158,11,0.12); }
  .cp-input::placeholder { color:rgba(255,255,255,0.2); }
  .cp-grid2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
  .cp-form-footer {
    display:flex; gap:10px; padding-top:18px;
    border-top:1px solid rgba(255,255,255,0.07); margin-top:4px;
  }
  .cp-submit {
    flex:1; padding:12px; border-radius:11px; border:none; cursor:pointer;
    font-family:'Bricolage Grotesque',sans-serif; font-size:13.5px; font-weight:700; color:#fff;
    background:linear-gradient(135deg,#d97706,#f59e0b);
    box-shadow:0 6px 20px rgba(217,119,6,0.35); transition:all 0.2s;
  }
  .cp-submit:hover { transform:translateY(-1px); }
  .cp-submit:disabled { opacity:0.6; cursor:not-allowed; transform:none; }
  .cp-cancel {
    padding:12px 20px; border-radius:11px;
    border:1px solid rgba(255,255,255,0.1); background:rgba(255,255,255,0.05);
    cursor:pointer; font-family:'Bricolage Grotesque',sans-serif; font-size:13.5px; font-weight:700;
    color:rgba(255,255,255,0.5); transition:all 0.2s;
  }
  .cp-cancel:hover { background:rgba(255,255,255,0.08); color:rgba(255,255,255,0.7); }
  .cp-error {
    background:rgba(239,68,68,0.08); border:1px solid rgba(239,68,68,0.25);
    border-radius:10px; padding:10px 14px; margin-bottom:16px;
    font-size:13px; color:#FCA5A5; font-weight:500;
  }

  /* ── Delete modal ── */
  .cp-del-modal {
    background:#13151c; border:1px solid rgba(255,255,255,0.1);
    border-radius:24px; width:100%; max-width:400px; padding:32px;
    box-shadow:0 40px 100px rgba(0,0,0,0.6);
    animation:cpShake 0.4s ease; text-align:center;
  }
  .cp-del-title { font-family:'Bricolage Grotesque',sans-serif; font-size:20px; font-weight:800; color:rgba(255,255,255,0.93); margin-bottom:8px; }
  .cp-del-sub { font-size:13px; color:rgba(255,255,255,0.4); line-height:1.6; margin-bottom:24px; font-family:'DM Sans',sans-serif; }
`;

export default function ClassesPage() {
  const [classes,  setClasses]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [modal,    setModal]    = useState(null);
  const [selected, setSelected] = useState(null);
  const [form,     setForm]     = useState(defaultForm);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState('');
  const [search,   setSearch]   = useState('');

  const fetchClasses = async () => {
    setLoading(true);
    try { const { data } = await api.get('/classes'); setClasses(data.data || []); }
    catch { setClasses([]); }
    setLoading(false);
  };
  useEffect(() => { fetchClasses(); }, []);

  const openAdd  = () => { setForm(defaultForm); setSelected(null); setError(''); setModal('add'); };
  const openEdit = c => {
    setSelected(c);
    setForm({ name:c.name||'', section:c.section||'', grade:c.grade||'', room:c.room||'', capacity:c.capacity||40, classTeacher:c.classTeacher?.user?.name||'' });
    setError(''); setModal('edit');
  };

  const handleSubmit = async e => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      modal==='add' ? await api.post('/classes', form) : await api.put(`/classes/${selected._id}`, form);
      setModal(null); fetchClasses();
    } catch (err) { setError(err.response?.data?.message || 'Something went wrong'); }
    setSaving(false);
  };

  const handleDelete = async () => {
    setSaving(true); setError('');
    try { await api.delete(`/classes/${selected._id}`); setModal(null); fetchClasses(); }
    catch (err) { setError(err.response?.data?.message || 'Error deleting'); }
    setSaving(false);
  };

  const totalCapacity = classes.reduce((s,c)=>s+(c.capacity||0),0);
  const totalStudents = classes.reduce((s,c)=>s+(c.studentCount||0),0);

  const filtered = classes.filter(c =>
    [c.name, c.section, c.grade, c.room, c.classTeacher?.user?.name].some(v => v?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <>
      <style>{css}</style>
      <div className="cp">

        {/* ── Header ── */}
        <div className="cp-header">
          <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:16 }}>
            <div>
              <div className="cp-breadcrumb">
                <School size={13} />
                <span>Admin</span>
                <span>·</span>
                <span>Classes</span>
              </div>
              <h1 className="cp-title">Classes</h1>
              <p className="cp-sub">{classes.length} total classes</p>
            </div>
            <button className="cp-add-btn" onClick={openAdd}>
              <span style={{ fontSize:18, lineHeight:1 }}>+</span> Add Class
            </button>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="cp-stats">
          {[
            { icon:<School size={17} color="#f59e0b"/>,  val:classes.length, lbl:'Total Classes',  bg:'rgba(245,158,11,0.12)',  iconBg:'rgba(245,158,11,0.18)' },
            { icon:<Users  size={17} color="#34d399"/>,  val:totalStudents,  lbl:'Total Students', bg:'rgba(52,211,153,0.08)',  iconBg:'rgba(52,211,153,0.15)'  },
            { icon:<Armchair size={17} color="#60a5fa"/>,val:totalCapacity,  lbl:'Total Capacity', bg:'rgba(96,165,250,0.08)',  iconBg:'rgba(96,165,250,0.15)'  },
            { icon:<BarChart3 size={17} color="#a78bfa"/>,val:totalCapacity>0?`${Math.round((totalStudents/totalCapacity)*100)}%`:'0%', lbl:'Occupancy', bg:'rgba(167,139,250,0.08)', iconBg:'rgba(167,139,250,0.15)' },
          ].map(s => (
            <div key={s.lbl} className="cp-stat-box" style={{ background:s.bg }}>
              <div className="cp-stat-icon" style={{ background:s.iconBg }}>{s.icon}</div>
              <div>
                <div className="cp-stat-val">{s.val}</div>
                <div className="cp-stat-lbl">{s.lbl}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Table card ── */}
        <div className="cp-section-card">
          {/* Toolbar */}
          <div className="cp-toolbar">
            <div className="cp-search-wrap">
              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" style={{ color:'rgba(255,255,255,0.25)', flexShrink:0 }}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input placeholder="Search by name, grade, room…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <span className="cp-result-count">{filtered.length} found</span>
          </div>

          <div style={{ overflowX:'auto' }}>
            <table className="cp-table">
              <thead>
                <tr>
                  {['Class', 'Grade', 'Students', 'Capacity', 'Teacher', 'Room', 'Status', 'Actions'].map(h =>
                    <th key={h}>{h}</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'52px 0', gap:12 }}>
                      <div className="cp-spinner" />
                      <span style={{ fontSize:13, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif" }}>Loading classes…</span>
                    </div>
                  </td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={8}>
                    <div className="cp-empty">
                      <School size={44} color="rgba(255,255,255,0.1)" style={{ margin:'0 auto 14px', display:'block' }} />
                      <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'rgba(255,255,255,0.25)', letterSpacing:'-0.02em' }}>No classes found</p>
                      <p style={{ fontSize:12, color:'rgba(255,255,255,0.15)', marginTop:5, fontFamily:"'DM Sans',sans-serif" }}>
                        {search ? 'Try a different search term' : 'Click "Add Class" to create your first class'}
                      </p>
                    </div>
                  </td></tr>
                ) : filtered.map((c, i) => {
                  const av      = getAvatarForGrade(c.grade);
                  const label   = c.name || `Grade ${c.grade}`;
                  const initials = label.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
                  const fillPct = c.capacity > 0 ? Math.min((c.studentCount / c.capacity) * 100, 100) : 0;
                  const isNearFull = fillPct >= 85;
                  const teacher = c.classTeacher?.user?.name;

                  return (
                    <tr key={c._id} style={{ animationDelay:`${i * 35}ms` }}>

                      {/* ── Class cell (avatar style) ── */}
                      <td style={{ minWidth:220 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:13 }}>
                          {/* Avatar */}
                          <div style={{ position:'relative', flexShrink:0 }}>
                            <div className="av-glow" style={{ background:av.bg }} />
                            <div
                              className="av-box"
                              style={{ background:av.bg, boxShadow:`0 6px 18px ${av.shadow}`, border:`1.5px solid ${av.ring}` }}
                            >
                              {initials}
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
                              {c.name}
                            </div>
                            <div style={{ fontSize:11.5, color:'rgba(255,255,255,0.3)', marginTop:3, display:'flex', alignItems:'center', gap:5, fontFamily:"'DM Sans',sans-serif" }}>
                              <span>Section {c.section}</span>
                              {c.grade && <><span style={{ opacity:0.3 }}>·</span><span>Grade {c.grade}</span></>}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Grade badge */}
                      <td>
                        <span style={{
                          fontFamily:"'JetBrains Mono',monospace", fontWeight:700, fontSize:13,
                          padding:'4px 10px', borderRadius:8,
                          background:av.ring, color:'rgba(255,255,255,0.8)',
                          border:`1px solid ${av.ring}`,
                        }}>
                          {c.grade || '—'}
                        </span>
                      </td>

                      {/* Students */}
                      <td>
                        <span style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, color:'rgba(255,255,255,0.88)' }}>
                          {c.studentCount ?? 0}
                        </span>
                      </td>

                      {/* Capacity + fill bar */}
                      <td style={{ minWidth:120 }}>
                        <div style={{ fontSize:12, color:'rgba(255,255,255,0.4)', marginBottom:5, fontFamily:"'DM Sans',sans-serif" }}>
                          {c.studentCount ?? 0} / {c.capacity}
                        </div>
                        <div className="fill-bar-wrap">
                          <div className="fill-bar" style={{
                            width:`${fillPct}%`,
                            background: isNearFull
                              ? 'linear-gradient(90deg,#ef4444,#f87171)'
                              : av.bg,
                          }} />
                        </div>
                      </td>

                      {/* Teacher */}
                      <td>
                        {teacher
                          ? <div style={{ display:'flex', alignItems:'center', gap:7 }}>
                              <UserCog size={13} color="rgba(255,255,255,0.25)" />
                              <span style={{ fontSize:13, fontWeight:600, color:'rgba(255,255,255,0.75)', fontFamily:"'DM Sans',sans-serif", whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', maxWidth:130 }}>{teacher}</span>
                            </div>
                          : <span style={{ color:'rgba(255,255,255,0.2)', fontSize:12 }}>No teacher</span>
                        }
                      </td>

                      {/* Room */}
                      <td>
                        {c.room
                          ? <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                              <DoorOpen size={12} color="rgba(255,255,255,0.25)" />
                              <span className="id-badge">{c.room}</span>
                            </div>
                          : <span style={{ color:'rgba(255,255,255,0.2)' }}>—</span>
                        }
                      </td>

                      {/* Status */}
                      <td>
                        <span className="status-badge" style={{
                          background: isNearFull ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)',
                          color:      isNearFull ? '#FCA5A5' : '#6EE7B7',
                          border:     `1px solid ${isNearFull ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}`,
                        }}>
                          <span className="status-led" style={{
                            background:  isNearFull ? '#ef4444' : '#10B981',
                            boxShadow:   `0 0 6px ${isNearFull ? 'rgba(239,68,68,0.6)' : 'rgba(16,185,129,0.6)'}`,
                          }} />
                          {isNearFull ? 'Near Full' : 'Active'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          <button
                            onClick={() => openEdit(c)}
                            style={{ padding:'6px 14px', fontSize:11.5, fontWeight:600, borderRadius:8, border:'1px solid rgba(255,255,255,0.1)', background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.5)', cursor:'pointer', transition:'all 140ms', whiteSpace:'nowrap', fontFamily:"'DM Sans',sans-serif" }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor='#f59e0b'; e.currentTarget.style.color='#fcd34d'; e.currentTarget.style.background='rgba(245,158,11,0.1)'; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.1)'; e.currentTarget.style.color='rgba(255,255,255,0.5)'; e.currentTarget.style.background='rgba(255,255,255,0.05)'; }}
                          >Edit</button>
                          <button
                            onClick={() => { setSelected(c); setError(''); setModal('delete'); }}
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
          <div className="cp-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
            <div className="cp-modal">
              <div className="cp-modal-head">
                <h2 className="cp-modal-title">{modal === 'add' ? '+ Add New Class' : 'Edit Class'}</h2>
                <button className="cp-modal-close" onClick={() => setModal(null)}>✕</button>
              </div>
              <div className="cp-modal-body">
                {error && <div className="cp-error">{error}</div>}

                {/* Live preview */}
                {form.name && (
                  <div style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 16px', marginBottom:16, borderRadius:12, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)' }}>
                    {(() => {
                      const av  = getAvatarForGrade(form.grade);
                      const ini = form.name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
                      return (
                        <>
                          <div style={{ width:46, height:46, borderRadius:13, background:av.bg, boxShadow:`0 6px 18px ${av.shadow}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:17, color:'#fff', border:`1.5px solid ${av.ring}`, flexShrink:0 }}>
                            {ini}
                          </div>
                          <div>
                            <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, color:'rgba(255,255,255,0.9)', letterSpacing:'-0.03em' }}>{form.name}</div>
                            <div style={{ fontSize:11.5, color:'rgba(255,255,255,0.3)', marginTop:3, fontFamily:"'DM Sans',sans-serif" }}>
                              {form.section ? `Section ${form.section}` : 'No section'}{form.grade ? ` · Grade ${form.grade}` : ''}
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="cp-grid2">
                    <div><label className="cp-label">Class Name *</label><input className="cp-input" required placeholder="e.g. Class 10" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))}/></div>
                    <div><label className="cp-label">Section *</label><input className="cp-input" required placeholder="A, B, C…" value={form.section} onChange={e=>setForm(p=>({...p,section:e.target.value}))}/></div>
                    <div><label className="cp-label">Grade *</label><input className="cp-input" required placeholder="10, 11, 12…" value={form.grade} onChange={e=>setForm(p=>({...p,grade:e.target.value}))}/></div>
                    <div><label className="cp-label">Room</label><input className="cp-input" placeholder="Room 101" value={form.room} onChange={e=>setForm(p=>({...p,room:e.target.value}))}/></div>
                    <div><label className="cp-label">Capacity</label><input type="number" className="cp-input" value={form.capacity} min={1} max={100} onChange={e=>setForm(p=>({...p,capacity:e.target.value}))}/></div>
                    <div><label className="cp-label">Class Teacher</label><input className="cp-input" placeholder="Teacher name" value={form.classTeacher} onChange={e=>setForm(p=>({...p,classTeacher:e.target.value}))}/></div>
                  </div>
                  <div className="cp-form-footer">
                    <button type="submit" className="cp-submit" disabled={saving}>{saving ? 'Saving…' : modal==='add' ? 'Add Class' : 'Save Changes'}</button>
                    <button type="button" className="cp-cancel" onClick={()=>setModal(null)}>Cancel</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ── Delete Modal ── */}
        {modal === 'delete' && (
          <div className="cp-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
            <div className="cp-del-modal">
              <div style={{ width:54, height:54, borderRadius:14, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
                <AlertTriangle size={26} color="#F87171" />
              </div>
              <h3 className="cp-del-title">Delete Class?</h3>
              <p className="cp-del-sub">Permanently delete <strong style={{ color:'rgba(255,255,255,0.8)' }}>{selected?.name} – {selected?.section}</strong>? This cannot be undone.</p>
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