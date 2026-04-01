import { useEffect, useState, useRef } from 'react';
import api from '../../services/api';
import { Wallet, CheckCircle, Clock, AlertTriangle, TrendingUp, Plus, X, Search, User } from 'lucide-react';

const avatarGrads = [
  { bg:'linear-gradient(135deg,#4F46E5,#818CF8)', shadow:'rgba(79,70,229,0.5)',  ring:'rgba(129,140,248,0.3)' },
  { bg:'linear-gradient(135deg,#059669,#34D399)', shadow:'rgba(5,150,105,0.5)',  ring:'rgba(52,211,153,0.3)'  },
  { bg:'linear-gradient(135deg,#D97706,#FCD34D)', shadow:'rgba(217,119,6,0.5)',  ring:'rgba(252,211,77,0.3)'  },
  { bg:'linear-gradient(135deg,#DB2777,#F472B6)', shadow:'rgba(219,39,119,0.5)', ring:'rgba(244,114,182,0.3)' },
  { bg:'linear-gradient(135deg,#2563EB,#60A5FA)', shadow:'rgba(37,99,235,0.5)',  ring:'rgba(96,165,250,0.3)'  },
];

const fmt = n => '₹' + Number(n).toLocaleString('en-IN');
const defaultForm = { student:'', title:'', amount:'', dueDate:'', note:'' };

const css = `
  @keyframes fpIn   { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fpFade { from{opacity:0} to{opacity:1} }
  @keyframes fpSpin { to{transform:rotate(360deg)} }
  @keyframes fpShake{ 0%,100%{transform:translateX(0)} 20%{transform:translateX(-4px)} 40%{transform:translateX(4px)} 60%{transform:translateX(-3px)} 80%{transform:translateX(3px)} }
  .fep-stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:12px; margin-bottom:22px; animation:fpIn 0.4s ease both; }
  .fep-stat  { border-radius:16px; padding:16px 18px; border:1px solid rgba(255,255,255,0.07); display:flex; align-items:center; gap:12px; }
  .fep-stat-icon { width:40px; height:40px; border-radius:12px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .fep-stat-val  { font-family:'Bricolage Grotesque',sans-serif; font-size:18px; font-weight:800; color:rgba(255,255,255,0.93); line-height:1; }
  .fep-stat-lbl  { font-size:11px; color:rgba(255,255,255,0.35); margin-top:2px; }
  .fep-card  { background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); border-radius:20px; overflow:hidden; animation:fpIn 0.4s ease 0.1s both; }
  .fep-toolbar { display:flex; align-items:center; justify-content:space-between; padding:16px 20px; border-bottom:1px solid rgba(255,255,255,0.06); gap:12px; flex-wrap:wrap; }
  .fep-sw { display:flex; align-items:center; gap:9px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:8px 14px; flex:1; max-width:320px; }
  .fep-sw input { background:none; border:none; outline:none; font-size:13px; color:rgba(255,255,255,0.8); width:100%; font-family:'DM Sans',sans-serif; }
  .fep-sw input::placeholder { color:rgba(255,255,255,0.25); }
  .fep-filt-btn { padding:6px 14px; border-radius:8px; border:1px solid rgba(255,255,255,0.08); background:rgba(255,255,255,0.04); font-family:'DM Sans',sans-serif; font-size:12px; font-weight:600; color:rgba(255,255,255,0.4); cursor:pointer; transition:all 0.15s; }
  .fep-table { width:100%; border-collapse:collapse; }
  .fep-table thead tr { border-bottom:1px solid rgba(255,255,255,0.06); }
  .fep-table th { padding:10px 16px; text-align:left; font-family:'DM Sans',sans-serif; font-size:10.5px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase; color:rgba(255,255,255,0.25); }
  .fep-table tbody tr { border-bottom:1px solid rgba(255,255,255,0.04); transition:background 0.15s; }
  .fep-table tbody tr:hover { background:rgba(255,255,255,0.02); }
  .fep-table td { padding:13px 16px; vertical-align:middle; }
  .fep-spinner { width:28px; height:28px; border-radius:50%; border:2.5px solid rgba(255,255,255,0.08); border-top-color:#3b82f6; animation:fpSpin 0.8s linear infinite; }
  .fep-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.7); backdrop-filter:blur(8px); z-index:50; display:flex; align-items:center; justify-content:center; padding:20px; animation:fpFade 0.2s ease; }
  .fep-modal { background:#13151c; border:1px solid rgba(255,255,255,0.1); border-radius:24px; width:100%; max-width:500px; box-shadow:0 40px 100px rgba(0,0,0,0.6); animation:fpIn 0.3s cubic-bezier(0.22,1,0.36,1); overflow:visible; max-height:90vh; overflow-y:auto; }
  .fep-modal-head { padding:22px 26px 0; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; background:#13151c; z-index:10; padding-bottom:14px; border-bottom:1px solid rgba(255,255,255,0.06); }
  .fep-modal-title { font-family:'Bricolage Grotesque',sans-serif; font-size:19px; font-weight:800; color:rgba(255,255,255,0.93); letter-spacing:-0.02em; }
  .fep-modal-close { width:32px; height:32px; border-radius:9px; border:1px solid rgba(255,255,255,0.1); background:rgba(255,255,255,0.05); cursor:pointer; display:flex; align-items:center; justify-content:center; color:rgba(255,255,255,0.4); transition:all 0.15s; }
  .fep-modal-close:hover { border-color:rgba(239,68,68,0.4); color:#FCA5A5; background:rgba(239,68,68,0.08); }
  .fep-modal-body { padding:18px 26px 26px; }
  .fep-label { font-family:'DM Sans',sans-serif; font-size:10.5px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase; color:rgba(255,255,255,0.3); margin-bottom:6px; display:block; }
  .fep-input { width:100%; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:10px 13px; font-family:'DM Sans',sans-serif; font-size:13.5px; color:rgba(255,255,255,0.88); outline:none; transition:all 0.2s; box-sizing:border-box; }
  .fep-input:focus { background:rgba(255,255,255,0.07); border-color:#3b82f6; box-shadow:0 0 0 3px rgba(59,130,246,0.12); }
  .fep-input::placeholder { color:rgba(255,255,255,0.2); }
  .fep-input option { background:#1a1c27; }
  .fep-input::-webkit-calendar-picker-indicator { filter:invert(0.5); cursor:pointer; }
  .fep-grid2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
  .fep-submit { flex:1; padding:11px; border-radius:11px; border:none; cursor:pointer; font-family:'Bricolage Grotesque',sans-serif; font-size:13.5px; font-weight:700; color:#fff; background:linear-gradient(135deg,#2563eb,#3b82f6); box-shadow:0 6px 20px rgba(37,99,235,0.3); transition:all 0.2s; display:flex; align-items:center; justify-content:center; gap:7px; }
  .fep-submit:hover { transform:translateY(-1px); }
  .fep-submit:disabled { opacity:0.6; cursor:not-allowed; transform:none; }
  .fep-cancel { padding:11px 18px; border-radius:11px; border:1px solid rgba(255,255,255,0.1); background:rgba(255,255,255,0.05); cursor:pointer; font-family:'Bricolage Grotesque',sans-serif; font-size:13.5px; font-weight:700; color:rgba(255,255,255,0.5); transition:all 0.2s; }
  .fep-cancel:hover { background:rgba(255,255,255,0.08); }
  .fep-del-modal { background:#13151c; border:1px solid rgba(255,255,255,0.1); border-radius:22px; width:100%; max-width:380px; padding:28px; box-shadow:0 40px 100px rgba(0,0,0,0.6); animation:fpShake 0.4s ease; text-align:center; }
`;

const STATUS_STYLES = {
  paid:    { bg:'rgba(52,211,153,0.1)',  color:'#6EE7B7', border:'rgba(52,211,153,0.25)'  },
  pending: { bg:'rgba(252,211,77,0.1)',  color:'#FDE68A', border:'rgba(252,211,77,0.25)'  },
  overdue: { bg:'rgba(239,68,68,0.1)',   color:'#FCA5A5', border:'rgba(239,68,68,0.25)'   },
};

function StudentSearchInput({ students, value, onChange }) {
  const [query,       setQuery]       = useState('');
  const [open,        setOpen]        = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const ref = useRef();

  // Sync display when value cleared externally
  useEffect(() => {
    if (!value) setQuery('');
  }, [value]);

  const hits = query.trim()
    ? students.filter(s => {
        const q = query.toLowerCase();
        return (s.user?.name || s.name || '').toLowerCase().includes(q) ||
               (s.studentId || '').toLowerCase().includes(q) ||
               (s.rollNumber || '').toLowerCase().includes(q) ||
               (s.class?.name || s.className || '').toLowerCase().includes(q);
      }).slice(0, 7)
    : [];

  const pick = (s) => {
    onChange(s._id);
    setQuery(s.user?.name || s.name || '');
    setOpen(false);
    setHighlighted(-1);
  };

  const clear = () => { onChange(''); setQuery(''); setOpen(false); };

  // Close on outside click
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const selectedStudent = value ? students.find(s => s._id === value) : null;

  return (
    <div ref={ref}>
      {/* Search box */}
      <div style={{ position:'relative' }}>
        <div style={{ display:'flex', alignItems:'center', gap:9, background:'rgba(255,255,255,0.05)', border:`1px solid ${open ? '#3b82f6' : 'rgba(255,255,255,0.1)'}`, borderRadius:10, padding:'10px 13px', boxShadow: open ? '0 0 0 3px rgba(59,130,246,0.12)' : 'none', transition:'all .2s' }}>
          <Search size={14} color="rgba(255,255,255,0.3)" style={{ flexShrink:0 }}/>
          <input
            value={query}
            onChange={e => { setQuery(e.target.value); setOpen(true); onChange(''); }}
            onFocus={() => setOpen(true)}
            onKeyDown={e => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setHighlighted(h => Math.min(h+1, hits.length-1)); }
              if (e.key === 'ArrowUp')   { e.preventDefault(); setHighlighted(h => Math.max(h-1, 0)); }
              if (e.key === 'Enter' && highlighted >= 0) { e.preventDefault(); pick(hits[highlighted]); }
              if (e.key === 'Escape') setOpen(false);
            }}
            placeholder="Search by name, ID or roll number…"
            autoComplete="off"
            style={{ background:'none', border:'none', outline:'none', fontSize:13.5, color:'rgba(255,255,255,0.88)', width:'100%', fontFamily:"'DM Sans',sans-serif" }}
          />
          {query && (
            <button type="button" onClick={clear} style={{ background:'none', border:'none', cursor:'pointer', color:'rgba(255,255,255,0.3)', display:'flex', flexShrink:0, padding:0 }}>
              <X size={14}/>
            </button>
          )}
        </div>

        {/* Dropdown */}
        {open && query.trim() && (
          <div style={{ position:'absolute', top:'calc(100% + 6px)', left:0, right:0, zIndex:200, background:'#1C2030', border:'1px solid rgba(255,255,255,0.12)', borderRadius:14, overflow:'hidden', boxShadow:'0 20px 50px rgba(0,0,0,0.6)' }}>
            {hits.length === 0 ? (
              <div style={{ padding:'14px 16px', fontSize:13, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif", display:'flex', alignItems:'center', gap:8 }}>
                <User size={14}/> No students found for "{query}"
              </div>
            ) : hits.map((s, i) => {
              const sName = s.user?.name || s.name || 'Unknown';
              const av    = avatarGrads[i % avatarGrads.length];
              const init  = sName.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
              const isHigh = highlighted === i;
              return (
                <div key={s._id} onMouseDown={() => pick(s)}
                  onMouseEnter={() => setHighlighted(i)}
                  style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 14px', cursor:'pointer', background: isHigh ? 'rgba(59,130,246,0.1)' : 'transparent', borderBottom:'1px solid rgba(255,255,255,0.05)', transition:'background .1s' }}>
                  {/* Avatar */}
                  <div style={{ position:'relative', flexShrink:0 }}>
                    <div style={{ position:'absolute', inset:-2, borderRadius:11, background:av.bg, opacity:.2, filter:'blur(4px)' }}/>
                    <div style={{ position:'relative', width:38, height:38, borderRadius:10, background:av.bg, border:`1.5px solid ${av.ring}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:13, color:'#fff', overflow:'hidden' }}>
                      {s.photo ? <img src={s.photo} alt={sName} style={{ width:'100%', height:'100%', objectFit:'cover' }}/> : init}
                    </div>
                  </div>
                  {/* Info */}
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:13.5, color:'rgba(255,255,255,0.92)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{sName}</div>
                    <div style={{ display:'flex', gap:6, marginTop:3, flexWrap:'wrap' }}>
                      {s.studentId && <span style={{ fontSize:10.5, fontWeight:600, color:'rgba(255,255,255,0.35)', fontFamily:"'JetBrains Mono',monospace" }}>{s.studentId}</span>}
                      {(s.class?.name || s.className) && <span style={{ fontSize:10.5, color:'rgba(52,211,153,0.7)', fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>{s.class?.name || s.className}</span>}
                      {s.rollNumber && <span style={{ fontSize:10.5, color:'rgba(255,255,255,0.25)', fontFamily:"'JetBrains Mono',monospace" }}>Roll {s.rollNumber}</span>}
                    </div>
                  </div>
                  {/* Blood group */}
                  {s.bloodGroup && <span style={{ fontSize:11, fontWeight:700, color:'#FCA5A5', fontFamily:"'Bricolage Grotesque',sans-serif", flexShrink:0 }}>{s.bloodGroup}</span>}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected student profile card */}
      {selectedStudent && (() => {
        const sName = selectedStudent.user?.name || selectedStudent.name || 'Student';
        const init  = sName.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
        const idx   = students.indexOf(selectedStudent);
        const av    = avatarGrads[idx % avatarGrads.length];
        return (
          <div style={{ marginTop:10, padding:'14px 16px', borderRadius:14, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.1)', display:'flex', alignItems:'center', gap:14 }}>
            {/* Avatar */}
            <div style={{ position:'relative', flexShrink:0 }}>
              <div style={{ position:'absolute', inset:-3, borderRadius:14, background:av.bg, opacity:.18, filter:'blur(5px)' }}/>
              <div style={{ position:'relative', width:50, height:50, borderRadius:14, background:av.bg, boxShadow:`0 6px 18px ${av.shadow}`, border:`1.5px solid ${av.ring}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:17, color:'#fff', overflow:'hidden' }}>
                {selectedStudent.photo ? <img src={selectedStudent.photo} alt={sName} style={{ width:'100%', height:'100%', objectFit:'cover' }}/> : init}
              </div>
            </div>
            {/* Details */}
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, color:'rgba(255,255,255,0.93)', letterSpacing:'-.02em', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{sName}</div>
              <div style={{ display:'flex', gap:7, marginTop:6, flexWrap:'wrap' }}>
                {selectedStudent.studentId && <span style={{ fontSize:10.5, fontWeight:700, padding:'2px 8px', borderRadius:5, background:'rgba(129,140,248,0.1)', color:'#C4B5FD', border:'1px solid rgba(129,140,248,0.25)', fontFamily:"'JetBrains Mono',monospace" }}>{selectedStudent.studentId}</span>}
                {(selectedStudent.class?.name || selectedStudent.className) && <span style={{ fontSize:10.5, fontWeight:700, padding:'2px 8px', borderRadius:5, background:'rgba(52,211,153,0.1)', color:'#6EE7B7', border:'1px solid rgba(52,211,153,0.25)', fontFamily:"'DM Sans',sans-serif" }}>{selectedStudent.class?.name || selectedStudent.className}</span>}
                {selectedStudent.rollNumber && <span style={{ fontSize:10.5, fontWeight:600, padding:'2px 8px', borderRadius:5, background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.4)', border:'1px solid rgba(255,255,255,0.08)', fontFamily:"'JetBrains Mono',monospace" }}>Roll #{selectedStudent.rollNumber}</span>}
                {selectedStudent.gender && <span style={{ fontSize:10.5, fontWeight:600, padding:'2px 8px', borderRadius:5, background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.35)', fontFamily:"'DM Sans',sans-serif", textTransform:'capitalize' }}>{selectedStudent.gender}</span>}
              </div>
            </div>
            {/* Right side info */}
            <div style={{ textAlign:'right', flexShrink:0 }}>
              {selectedStudent.bloodGroup && <div style={{ fontSize:14, fontWeight:800, color:'#FCA5A5', fontFamily:"'Bricolage Grotesque',sans-serif" }}>{selectedStudent.bloodGroup}</div>}
              {selectedStudent.parentName && <div style={{ fontSize:11.5, color:'rgba(255,255,255,0.35)', marginTop:3, fontFamily:"'DM Sans',sans-serif" }}>{selectedStudent.parentName}</div>}
              {selectedStudent.phone && <div style={{ fontSize:11, color:'rgba(255,255,255,0.25)', fontFamily:"'JetBrains Mono',monospace", marginTop:2 }}>{selectedStudent.phone}</div>}
            </div>
          </div>
        );
      })()}

      {/* Hidden input for form validation */}
      <input type="hidden" value={value} readOnly/>
    </div>
  );
}

export default function FeesPage() {
  const [fees,      setFees]      = useState([]);
  const [students,  setStudents]  = useState([]);
  const [stats,     setStats]     = useState({});
  const [loading,   setLoading]   = useState(true);
  const [modal,     setModal]     = useState(null);
  const [selected,  setSelected]  = useState(null);
  const [form,      setForm]      = useState(defaultForm);
  const [saving,    setSaving]    = useState(false);
  const [error,     setError]     = useState('');
  const [search,    setSearch]    = useState('');
  const [filter,    setFilter]    = useState('all');
  const [payMethod, setPayMethod] = useState('cash');

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [feesRes, stuRes, statsRes] = await Promise.all([
        api.get('/fees'),
        api.get('/students'),
        api.get('/fees/stats').catch(() => ({ data:{ data:{} } })),
      ]);
      setFees(feesRes.data.data || []);
      setStudents(stuRes.data.data || []);
      setStats(statsRes.data.data || {});
    } catch { setFees([]); }
    setLoading(false);
  };
  useEffect(() => { fetchAll(); }, []);

  const openAdd = () => { setForm(defaultForm); setError(''); setModal('add'); };

  const handleAdd = async e => {
    e.preventDefault();
    if (!form.student) { setError('Please select a student'); return; }
    setSaving(true); setError('');
    try {
      await api.post('/fees', form);
      setModal(null); setForm(defaultForm); fetchAll();
    } catch (err) { setError(err.response?.data?.message || 'Failed to create'); }
    setSaving(false);
  };

  const handlePay = async () => {
    setSaving(true); setError('');
    try {
      await api.put(`/fees/${selected._id}/pay`, { method: payMethod });
      setModal(null); fetchAll();
    } catch (err) { setError(err.response?.data?.message || 'Failed to mark paid'); }
    setSaving(false);
  };

  const handleDelete = async () => {
    setSaving(true); setError('');
    try {
      await api.delete(`/fees/${selected._id}`);
      setModal(null); fetchAll();
    } catch (err) { setError(err.response?.data?.message || 'Failed to delete'); }
    setSaving(false);
  };

  const filtered = fees.filter(f => {
    const name = f.student?.name || '';
    const matchSearch = name.toLowerCase().includes(search.toLowerCase()) ||
      f.title?.toLowerCase().includes(search.toLowerCase()) ||
      f.student?.studentId?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || f.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <>
      <style>{css}</style>
      <div>
        {/* Header */}
        <div className="page-header">
          <div>
            <div className="page-breadcrumb" style={{ display:'flex', alignItems:'center', gap:6 }}>
              <Wallet size={14}/> Admin · Fees
            </div>
            <h1 className="page-title">Fee Management</h1>
            <p className="page-subtitle">Track, collect and manage student fees</p>
          </div>
          <button className="btn-accent" onClick={openAdd} style={{ display:'flex', alignItems:'center', gap:8 }}>
            <Plus size={15}/> Add Fee Record
          </button>
        </div>

        {/* Stats */}
        <div className="fep-stats">
          {[
            { icon:<TrendingUp size={17} color="#818CF8"/>,    val:fmt(stats.total||0),   lbl:'Total Billed', bg:'rgba(129,140,248,0.08)', iconBg:'rgba(129,140,248,0.15)' },
            { icon:<CheckCircle size={17} color="#34D399"/>,   val:fmt(stats.paid||0),    lbl:'Collected',    bg:'rgba(52,211,153,0.08)',  iconBg:'rgba(52,211,153,0.15)'  },
            { icon:<Clock size={17} color="#FCD34D"/>,         val:fmt(stats.pending||0), lbl:'Pending',      bg:'rgba(252,211,77,0.08)',  iconBg:'rgba(252,211,77,0.15)'  },
            { icon:<AlertTriangle size={17} color="#f87171"/>, val:fmt(stats.overdue||0), lbl:'Overdue',      bg:'rgba(239,68,68,0.08)',   iconBg:'rgba(239,68,68,0.15)'   },
          ].map(s => (
            <div key={s.lbl} className="fep-stat" style={{ background:s.bg }}>
              <div className="fep-stat-icon" style={{ background:s.iconBg }}>{s.icon}</div>
              <div><div className="fep-stat-val">{s.val}</div><div className="fep-stat-lbl">{s.lbl}</div></div>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="fep-card">
          <div className="fep-toolbar">
            <div className="fep-sw">
              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" style={{ color:'rgba(255,255,255,0.25)', flexShrink:0 }}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input placeholder="Search student, title, ID…" value={search} onChange={e => setSearch(e.target.value)}/>
            </div>
            <div style={{ display:'flex', gap:6 }}>
              {['all','pending','paid','overdue'].map(f => (
                <button key={f} className="fep-filt-btn" onClick={() => setFilter(f)}
                  style={{ borderColor: filter===f ? 'rgba(129,140,248,0.4)' : undefined, color: filter===f ? '#C7D2FE' : undefined, background: filter===f ? 'rgba(129,140,248,0.1)' : undefined }}>
                  {f.charAt(0).toUpperCase()+f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div style={{ overflowX:'auto' }}>
            <table className="fep-table">
              <thead><tr>{['Student','Fee Title','Amount','Due Date','Status','Actions'].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'52px 0', gap:12 }}>
                      <div className="fep-spinner"/><span style={{ fontSize:13, color:'rgba(255,255,255,0.3)' }}>Loading…</span>
                    </div>
                  </td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={6}>
                    <div style={{ textAlign:'center', padding:'52px 0' }}>
                      <Wallet size={40} color="rgba(255,255,255,0.08)" style={{ margin:'0 auto 12px', display:'block' }}/>
                      <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'rgba(255,255,255,0.2)' }}>No fee records found</p>
                    </div>
                  </td></tr>
                ) : filtered.map((f, i) => {
                  const av       = avatarGrads[i % avatarGrads.length];
                  const name     = f.student?.name || 'Unknown';
                  const initials = name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
                  const st       = STATUS_STYLES[f.status] || STATUS_STYLES.pending;
                  const due      = new Date(f.dueDate).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
                  return (
                    <tr key={f._id}>
                      <td style={{ minWidth:200 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                          <div style={{ position:'relative', flexShrink:0 }}>
                            <div style={{ position:'absolute', inset:-3, borderRadius:14, background:av.bg, opacity:0.2, filter:'blur(5px)', zIndex:0 }}/>
                            <div style={{ position:'relative', zIndex:1, width:40, height:40, borderRadius:12, background:av.bg, boxShadow:`0 4px 14px ${av.shadow}`, border:`1.5px solid ${av.ring}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:14, color:'#fff', overflow:'hidden' }}>
                              {f.student?.photo ? <img src={f.student.photo} alt={name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/> : initials}
                            </div>
                          </div>
                          <div>
                            <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:13.5, color:'rgba(255,255,255,0.9)', letterSpacing:'-0.02em' }}>{name}</div>
                            <div style={{ fontSize:11, color:'rgba(255,255,255,0.3)', marginTop:2, fontFamily:"'JetBrains Mono',monospace" }}>{f.student?.studentId || '—'}</div>
                          </div>
                        </div>
                      </td>
                      <td><span style={{ fontSize:13, fontWeight:600, color:'rgba(255,255,255,0.75)', fontFamily:"'DM Sans',sans-serif" }}>{f.title}</span></td>
                      <td><span style={{ fontFamily:"'JetBrains Mono',monospace", fontWeight:700, fontSize:14, color:'rgba(255,255,255,0.9)' }}>{fmt(f.amount)}</span></td>
                      <td><span style={{ fontSize:12.5, color:'rgba(255,255,255,0.45)', fontFamily:"'DM Sans',sans-serif" }}>{due}</span></td>
                      <td>
                        <span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'4px 10px', borderRadius:8, fontSize:12, fontWeight:700, fontFamily:"'DM Sans',sans-serif", background:st.bg, color:st.color, border:`1px solid ${st.border}` }}>
                          <span style={{ width:5, height:5, borderRadius:'50%', background:st.color, boxShadow:`0 0 6px ${st.color}` }}/>
                          {f.status.charAt(0).toUpperCase()+f.status.slice(1)}
                        </span>
                      </td>
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          {f.status !== 'paid' && (
                            <button onClick={() => { setSelected(f); setPayMethod('cash'); setError(''); setModal('pay'); }}
                              style={{ padding:'5px 12px', fontSize:11.5, fontWeight:600, borderRadius:8, border:'1px solid rgba(52,211,153,0.25)', background:'rgba(52,211,153,0.08)', color:'#6EE7B7', cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}
                              onMouseEnter={e => e.currentTarget.style.background='rgba(52,211,153,0.18)'}
                              onMouseLeave={e => e.currentTarget.style.background='rgba(52,211,153,0.08)'}>
                              Mark Paid
                            </button>
                          )}
                          <button onClick={() => { setSelected(f); setError(''); setModal('delete'); }}
                            style={{ padding:'5px 12px', fontSize:11.5, fontWeight:600, borderRadius:8, border:'1px solid rgba(239,68,68,0.2)', background:'rgba(239,68,68,0.06)', color:'rgba(248,113,113,0.8)', cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}
                            onMouseEnter={e => e.currentTarget.style.background='rgba(239,68,68,0.15)'}
                            onMouseLeave={e => e.currentTarget.style.background='rgba(239,68,68,0.06)'}>
                            Delete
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

        {/* ── Add Modal ── */}
        {modal === 'add' && (
          <div className="fep-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
            <div className="fep-modal">
              <div className="fep-modal-head">
                <h2 className="fep-modal-title">Add Fee Record</h2>
                <button className="fep-modal-close" onClick={() => setModal(null)}><X size={14}/></button>
              </div>
              <div className="fep-modal-body">
                {error && <div style={{ padding:'9px 12px', borderRadius:9, marginBottom:14, background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', fontSize:13, color:'#FCA5A5', fontWeight:600 }}>{error}</div>}
                <form onSubmit={handleAdd}>
                  <div className="fep-grid2" style={{ marginBottom:14 }}>
                    <div style={{ gridColumn:'span 2' }}>
                      <label className="fep-label">Student *</label>
                      <StudentSearchInput
                        students={students}
                        value={form.student}
                        onChange={v => setForm(p => ({ ...p, student: v }))}
                      />
                    </div>
                    <div style={{ gridColumn:'span 2' }}>
                      <label className="fep-label">Fee Title *</label>
                      <input className="fep-input" required placeholder="e.g. Tuition Fee – Term 1" value={form.title} onChange={e => setForm(p => ({ ...p, title:e.target.value }))}/>
                    </div>
                    <div>
                      <label className="fep-label">Amount (₹) *</label>
                      <input type="number" className="fep-input" required placeholder="5000" min={1} value={form.amount} onChange={e => setForm(p => ({ ...p, amount:e.target.value }))}/>
                    </div>
                    <div>
                      <label className="fep-label">Due Date *</label>
                      <input type="date" className="fep-input" required value={form.dueDate} onChange={e => setForm(p => ({ ...p, dueDate:e.target.value }))}/>
                    </div>
                    <div style={{ gridColumn:'span 2' }}>
                      <label className="fep-label">Note</label>
                      <input className="fep-input" placeholder="Optional note" value={form.note} onChange={e => setForm(p => ({ ...p, note:e.target.value }))}/>
                    </div>
                  </div>
                  <div style={{ display:'flex', gap:10, paddingTop:14, borderTop:'1px solid rgba(255,255,255,0.07)' }}>
                    <button type="submit" className="fep-submit" disabled={saving}>
                      {saving ? 'Saving…' : 'Add Fee Record'}
                    </button>
                    <button type="button" className="fep-cancel" onClick={() => setModal(null)}>Cancel</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ── Mark Paid Modal ── */}
        {modal === 'pay' && (
          <div className="fep-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
            <div className="fep-modal" style={{ maxWidth:380 }}>
              <div className="fep-modal-head">
                <h2 className="fep-modal-title">Mark as Paid</h2>
                <button className="fep-modal-close" onClick={() => setModal(null)}><X size={14}/></button>
              </div>
              <div className="fep-modal-body">
                {error && <div style={{ padding:'9px 12px', borderRadius:9, marginBottom:14, background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', fontSize:13, color:'#FCA5A5' }}>{error}</div>}
                <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:12, padding:'14px 16px', marginBottom:18 }}>
                  <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, color:'rgba(255,255,255,0.9)' }}>{selected?.title}</div>
                  <div style={{ fontSize:13, color:'rgba(255,255,255,0.4)', marginTop:4 }}>
                    {selected?.student?.name} · <span style={{ fontFamily:"'JetBrains Mono',monospace", fontWeight:700, color:'#6EE7B7' }}>{fmt(selected?.amount)}</span>
                  </div>
                </div>
                <div style={{ marginBottom:18 }}>
                  <label className="fep-label">Payment Method</label>
                  <select className="fep-input" value={payMethod} onChange={e => setPayMethod(e.target.value)}>
                    <option value="cash">Cash</option>
                    <option value="online">Online Transfer</option>
                    <option value="cheque">Cheque</option>
                  </select>
                </div>
                <div style={{ display:'flex', gap:10 }}>
                  <button onClick={handlePay} disabled={saving} className="fep-submit" style={{ background:'linear-gradient(135deg,#059669,#34D399)', boxShadow:'0 6px 20px rgba(5,150,105,0.3)' }}>
                    {saving ? 'Processing…' : <><CheckCircle size={14}/> Confirm Payment</>}
                  </button>
                  <button className="fep-cancel" onClick={() => setModal(null)}>Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Delete Modal ── */}
        {modal === 'delete' && (
          <div className="fep-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
            <div className="fep-del-modal">
              <div style={{ width:52, height:52, borderRadius:14, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px' }}>
                <AlertTriangle size={24} color="#F87171"/>
              </div>
              <h3 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:19, fontWeight:800, color:'rgba(255,255,255,0.93)', marginBottom:8 }}>Delete Fee Record?</h3>
              <p style={{ fontSize:13, color:'rgba(255,255,255,0.4)', lineHeight:1.6, marginBottom:22, fontFamily:"'DM Sans',sans-serif" }}>
                Permanently delete <strong style={{ color:'rgba(255,255,255,0.75)' }}>{selected?.title}</strong> for <strong style={{ color:'rgba(255,255,255,0.75)' }}>{selected?.student?.name}</strong>?
              </p>
              {error && <p style={{ color:'#FCA5A5', fontSize:12, marginBottom:12 }}>{error}</p>}
              <div style={{ display:'flex', gap:10 }}>
                <button onClick={handleDelete} disabled={saving} style={{ flex:1, padding:'11px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#dc2626,#ef4444)', color:'#fff', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:13.5, cursor:saving?'not-allowed':'pointer', opacity:saving?0.7:1 }}>
                  {saving ? 'Deleting…' : 'Yes, Delete'}
                </button>
                <button onClick={() => setModal(null)} style={{ flex:1, padding:'11px', borderRadius:10, border:'1px solid rgba(255,255,255,0.1)', background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.5)', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:13.5, cursor:'pointer' }}>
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