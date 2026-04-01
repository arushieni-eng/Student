import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import {
  CalendarCheck, Users, CheckCircle, XCircle, Clock,
  Filter, ChevronDown, Search, TrendingUp, AlertTriangle,
} from 'lucide-react';

/* ── style ── */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;700;800&family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');

  @keyframes atIn  { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
  @keyframes spin  { to{transform:rotate(360deg)} }

  .atp { font-family:'DM Sans',sans-serif; }
  .atp-title { font-family:'Bricolage Grotesque',sans-serif; font-size:28px; font-weight:800; color:rgba(255,255,255,0.93); letter-spacing:-0.03em; }
  .atp-sub   { font-size:13px; color:rgba(255,255,255,0.35); margin-top:4px; }
  .atp-bc    { font-family:'DM Mono',monospace; font-size:10px; font-weight:500; letter-spacing:0.12em; text-transform:uppercase; color:rgba(255,255,255,0.3); display:flex; align-items:center; gap:5px; margin-bottom:8px; }

  .atp-stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:12px; margin-bottom:22px; }
  .atp-stat  { border-radius:16px; padding:16px 18px; border:1px solid rgba(255,255,255,0.07); display:flex; align-items:center; gap:12px; animation:atIn 0.4s ease both; }
  .atp-stat-icon { width:40px; height:40px; border-radius:12px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .atp-stat-val  { font-family:'Bricolage Grotesque',sans-serif; font-size:24px; font-weight:800; color:rgba(255,255,255,0.93); line-height:1; }
  .atp-stat-lbl  { font-size:11px; color:rgba(255,255,255,0.32); margin-top:3px; font-family:'DM Mono',monospace; letter-spacing:0.06em; text-transform:uppercase; }

  .atp-card  { background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); border-radius:20px; overflow:hidden; animation:atIn 0.4s ease 0.12s both; }

  /* filter bar */
  .atp-filters { display:flex; align-items:center; gap:10px; padding:16px 20px; border-bottom:1px solid rgba(255,255,255,0.06); flex-wrap:wrap; }
  .atp-select-wrap { position:relative; display:flex; align-items:center; }
  .atp-select-wrap svg { position:absolute; left:11px; pointer-events:none; color:rgba(255,255,255,0.3); }
  .atp-select-wrap .atp-chev { left:auto; right:10px; }
  .atp-sel {
    appearance:none; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.09);
    border-radius:10px; padding:8px 32px 8px 34px; font-size:12.5px; font-weight:600;
    color:rgba(255,255,255,0.7); font-family:'DM Sans',sans-serif; cursor:pointer; outline:none;
    transition:border-color 0.15s; min-width:160px;
  }
  .atp-sel:focus { border-color:rgba(99,102,241,0.5); }
  .atp-sel option { background:#1e1b4b; color:#fff; }

  .atp-date-pair { display:flex; align-items:center; gap:6px; }
  .atp-date-input {
    background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.09);
    border-radius:10px; padding:8px 12px; font-size:12.5px; color:rgba(255,255,255,0.7);
    font-family:'DM Sans',sans-serif; outline:none; transition:border-color 0.15s;
  }
  .atp-date-input:focus { border-color:rgba(99,102,241,0.5); }
  .atp-date-input::-webkit-calendar-picker-indicator { filter:invert(0.5); cursor:pointer; }
  .atp-date-sep { color:rgba(255,255,255,0.2); font-size:11px; font-family:'DM Mono',monospace; }

  .atp-quick-btns { display:flex; gap:6px; flex-wrap:wrap; }
  .atp-qbtn {
    padding:7px 13px; border-radius:9px; font-size:11.5px; font-weight:700;
    font-family:'DM Mono',monospace; letter-spacing:0.04em;
    background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08);
    color:rgba(255,255,255,0.4); cursor:pointer; transition:all 0.15s;
  }
  .atp-qbtn:hover    { background:rgba(255,255,255,0.08); color:rgba(255,255,255,0.8); }
  .atp-qbtn.active   { background:rgba(99,102,241,0.15); border-color:rgba(99,102,241,0.4); color:#a5b4fc; }

  .atp-search-wrap { margin-left:auto; display:flex; align-items:center; gap:8px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:7px 12px; }
  .atp-search-wrap input { background:none; border:none; outline:none; font-size:12.5px; color:rgba(255,255,255,0.7); font-family:'DM Sans',sans-serif; width:140px; }
  .atp-search-wrap input::placeholder { color:rgba(255,255,255,0.2); }

  /* stats sub-header */
  .atp-view-tabs { display:flex; gap:4px; padding:12px 20px 0; }
  .atp-tab { padding:7px 14px; border-radius:9px 9px 0 0; font-size:12px; font-weight:700; font-family:'DM Mono',monospace; letter-spacing:0.04em; cursor:pointer; transition:all 0.15s; border:1px solid transparent; }
  .atp-tab.active { background:rgba(255,255,255,0.06); border-color:rgba(255,255,255,0.08); border-bottom-color:transparent; color:rgba(255,255,255,0.9); }
  .atp-tab:not(.active) { color:rgba(255,255,255,0.3); }
  .atp-tab:not(.active):hover { color:rgba(255,255,255,0.6); }

  /* table */
  .atp-table { width:100%; border-collapse:collapse; }
  .atp-table thead tr { border-bottom:1px solid rgba(255,255,255,0.06); }
  .atp-table th { padding:11px 16px; text-align:left; font-family:'DM Mono',monospace; font-size:10px; font-weight:500; letter-spacing:0.12em; text-transform:uppercase; color:rgba(255,255,255,0.22); }
  .atp-table tbody tr { border-bottom:1px solid rgba(255,255,255,0.04); transition:background 0.15s; }
  .atp-table tbody tr:hover { background:rgba(255,255,255,0.02); }
  .atp-table td { padding:13px 16px; vertical-align:middle; }

  /* badges */
  .badge { display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:7px; font-size:11.5px; font-weight:700; font-family:'DM Mono',monospace; letter-spacing:0.04em; }
  .badge-present { background:rgba(52,211,153,0.1);  border:1px solid rgba(52,211,153,0.2);  color:#6ee7b7; }
  .badge-absent  { background:rgba(239,68,68,0.1);   border:1px solid rgba(239,68,68,0.2);   color:#fca5a5; }
  .badge-late    { background:rgba(251,191,36,0.1);  border:1px solid rgba(251,191,36,0.2);  color:#fde68a; }

  /* progress bar */
  .prog-bar { height:6px; border-radius:3px; background:rgba(255,255,255,0.06); overflow:hidden; margin-top:5px; }
  .prog-fill { height:100%; border-radius:3px; transition:width 0.6s cubic-bezier(0.34,1.56,0.64,1); }

  /* spinner */
  .spinner { width:26px; height:26px; border-radius:50%; border:2.5px solid rgba(255,255,255,0.08); border-top-color:#818cf8; animation:spin 0.8s linear infinite; }

  /* read-only notice */
  .ro-notice { display:flex; align-items:center; gap:8px; padding:10px 16px; border-radius:11px; margin-bottom:18px; background:rgba(99,102,241,0.07); border:1px solid rgba(99,102,241,0.18); font-size:12.5px; font-weight:600; color:rgba(165,180,252,0.8); font-family:'DM Mono',monospace; letter-spacing:0.04em; animation:atIn 0.3s ease both; }
`;

const today     = () => new Date().toISOString().slice(0, 10);
const pastDate  = (months) => { const d = new Date(); d.setMonth(d.getMonth() - months); return d.toISOString().slice(0, 10); };
const pastYear  = () => { const d = new Date(); d.setFullYear(d.getFullYear() - 1); return d.toISOString().slice(0, 10); };

const QUICK = [
  { label: '1M',  start: () => pastDate(1),  end: today },
  { label: '6M',  start: () => pastDate(6),  end: today },
  { label: '1Y',  start: () => pastYear(),   end: today },
];

const avatarGrads = [
  'linear-gradient(135deg,#6366f1,#8b5cf6)',
  'linear-gradient(135deg,#059669,#34d399)',
  'linear-gradient(135deg,#d97706,#fbbf24)',
  'linear-gradient(135deg,#db2777,#f472b6)',
  'linear-gradient(135deg,#2563eb,#60a5fa)',
];

export default function AdminAttendancePage() {
  const { passingPct, isAttendanceLow, isAttendanceWarn } = useSettings();
  const [tab,       setTab]       = useState('records');  // 'records' | 'stats'
  const [classes,   setClasses]   = useState([]);
  const [students,  setStudents]  = useState([]);
  const [records,   setRecords]   = useState([]);
  const [statsData, setStatsData] = useState([]);
  const [summary,   setSummary]   = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [statsLoad, setStatsLoad] = useState(false);
  const [error,     setError]     = useState('');

  // Filters
  const [className,  setClassName]  = useState('');
  const [studentId,  setStudentId]  = useState('');
  const [startDate,  setStartDate]  = useState(today());
  const [endDate,    setEndDate]    = useState(today());
  const [activeQuick, setActiveQuick] = useState(null);
  const [search,     setSearch]     = useState('');

  /* Fetch class list & summary on mount */
  useEffect(() => {
    api.get('/classes').then(r => setClasses(r.data.data || [])).catch(() => {});
    api.get('/attendance/summary').then(r => setSummary(r.data.data)).catch(() => {});
  }, []);

  /* Fetch students when class filter changes */
  useEffect(() => {
    if (!className) { setStudents([]); setStudentId(''); return; }
    api.get('/students').then(r => {
      const all = r.data.data || [];
      setStudents(all.filter(s => (s.class?.name || s.className || '') === className));
      setStudentId('');
    }).catch(() => {});
  }, [className]);

  /* Fetch records */
  const fetchRecords = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams();
      if (startDate && endDate) { params.set('startDate', startDate); params.set('endDate', endDate); }
      if (studentId) params.set('studentId', studentId);
      if (className && !studentId) params.set('className', className);
      const res = await api.get(`/attendance?${params}`);
      setRecords(res.data.data || []);
    } catch { setError('Failed to load attendance records.'); }
    setLoading(false);
  }, [startDate, endDate, studentId, className]);

  /* Fetch student stats */
  const fetchStats = useCallback(async () => {
    setStatsLoad(true);
    try {
      const params = new URLSearchParams();
      if (startDate && endDate) { params.set('startDate', startDate); params.set('endDate', endDate); }
      if (studentId) params.set('studentId', studentId);
      if (className && !studentId) params.set('className', className);
      const res = await api.get(`/attendance/stats?${params}`);
      setStatsData(res.data.data || []);
    } catch {}
    setStatsLoad(false);
  }, [startDate, endDate, studentId, className]);

  useEffect(() => { fetchRecords(); }, [fetchRecords]);
  useEffect(() => { if (tab === 'stats') fetchStats(); }, [tab, fetchStats]);

  const applyQuick = (q, idx) => {
    setActiveQuick(idx);
    setStartDate(q.start());
    setEndDate(q.end());
  };

  /* derive className options from classes */
  const classNames = [...new Set(classes.map(c => c.name).filter(Boolean))];

  /* filtered records by search */
  const shown = records.filter(r => {
    if (!search) return true;
    const name = r.student?.name || '';
    return name.toLowerCase().includes(search.toLowerCase()) ||
           (r.student?.studentId || '').toLowerCase().includes(search.toLowerCase());
  });

  const counts = {
    present: records.filter(r => r.status === 'present').length,
    absent:  records.filter(r => r.status === 'absent').length,
    late:    records.filter(r => r.status === 'late').length,
  };

  const pctColor = (p) =>
    p === null ? '#94a3b8' : p >= passingPct ? '#34d399' : p >= (passingPct * 0.67) ? '#fbbf24' : '#f87171';

  const dateLabel = (iso) => new Date(iso).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'2-digit' });

  return (
    <>
      <style>{css}</style>
      <div className="atp">

        {/* Header */}
        <div style={{ marginBottom: 24, animation: 'atIn 0.4s ease both' }}>
          <div className="atp-bc"><CalendarCheck size={12} /> Admin · Attendance</div>
          <h1 className="atp-title">Attendance Records</h1>
          <p className="atp-sub">View and analyse student attendance — read only</p>
        </div>

        {/* Summary stats */}
        <div className="atp-stats">
          {[
            { icon: <Users size={17} color="#818cf8" />,      val: summary?.total   ?? '—', lbl: 'Total Students', bg: 'rgba(129,140,248,0.07)', ib: 'rgba(129,140,248,0.15)' },
            { icon: <CheckCircle size={17} color="#34d399" />, val: summary?.present ?? counts.present, lbl: 'Present Today', bg: 'rgba(52,211,153,0.07)',  ib: 'rgba(52,211,153,0.15)'  },
            { icon: <XCircle size={17} color="#f87171" />,     val: summary?.absent  ?? counts.absent,  lbl: 'Absent Today',  bg: 'rgba(239,68,68,0.07)',   ib: 'rgba(239,68,68,0.15)'   },
            { icon: <Clock size={17} color="#fbbf24" />,       val: summary?.late    ?? counts.late,    lbl: 'Late Today',    bg: 'rgba(251,191,36,0.07)',  ib: 'rgba(251,191,36,0.15)'  },
            { icon: <TrendingUp size={17} color="#60a5fa" />,  val: summary?.total > 0 ? `${Math.round((summary.present / summary.total) * 100)}%` : '—', lbl: 'Avg Attendance', bg: 'rgba(96,165,250,0.07)',  ib: 'rgba(96,165,250,0.15)'  },
          ].map((s, i) => (
            <div key={i} className="atp-stat" style={{ background: s.bg, animationDelay: `${i * 50}ms` }}>
              <div className="atp-stat-icon" style={{ background: s.ib }}>{s.icon}</div>
              <div>
                <div className="atp-stat-val">{s.val}</div>
                <div className="atp-stat-lbl">{s.lbl}</div>
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 14px', borderRadius:12, marginBottom:16, background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.18)', fontSize:13, color:'#fca5a5', fontWeight:600, fontFamily:"'DM Mono',monospace" }}>
            <AlertTriangle size={14} /> {error}
          </div>
        )}

        {/* Main card */}
        <div className="atp-card">

          {/* Filters */}
          <div className="atp-filters">
            <Filter size={13} color="rgba(255,255,255,0.25)" style={{ flexShrink: 0 }} />

            {/* Quick range buttons */}
            <div className="atp-quick-btns">
              {QUICK.map((q, i) => (
                <button key={q.label} className={`atp-qbtn${activeQuick === i ? ' active' : ''}`} onClick={() => applyQuick(q, i)}>
                  {q.label}
                </button>
              ))}
            </div>

            {/* Custom date range */}
            <div className="atp-date-pair">
              <input className="atp-date-input" type="date" value={startDate} max={endDate || today()} onChange={e => { setStartDate(e.target.value); setActiveQuick(null); }} />
              <span className="atp-date-sep">→</span>
              <input className="atp-date-input" type="date" value={endDate} min={startDate} max={today()} onChange={e => { setEndDate(e.target.value); setActiveQuick(null); }} />
            </div>

            {/* Class filter */}
            <div className="atp-select-wrap">
              <Filter size={13} style={{ left: 11 }} />
              <select className="atp-sel" value={className} onChange={e => setClassName(e.target.value)}>
                <option value="">All Classes</option>
                {classNames.map(n => <option key={n}>{n}</option>)}
              </select>
              <ChevronDown size={12} className="atp-chev" style={{ position:'absolute', right:10, pointerEvents:'none', color:'rgba(255,255,255,0.3)' }} />
            </div>

            {/* Student filter */}
            {students.length > 0 && (
              <div className="atp-select-wrap">
                <Users size={13} style={{ left: 11 }} />
                <select className="atp-sel" value={studentId} onChange={e => setStudentId(e.target.value)}>
                  <option value="">All Students</option>
                  {students.map(s => <option key={s._id} value={s._id}>{s.user?.name || s.name}</option>)}
                </select>
                <ChevronDown size={12} className="atp-chev" style={{ position:'absolute', right:10, pointerEvents:'none', color:'rgba(255,255,255,0.3)' }} />
              </div>
            )}

            {/* Search */}
            <div className="atp-search-wrap">
              <Search size={13} color="rgba(255,255,255,0.25)" />
              <input placeholder="Search student…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>

          {/* View tabs */}
          <div className="atp-view-tabs">
            {[{ id:'records', label:'RECORDS' }, { id:'stats', label:'STATS' }].map(t => (
              <button key={t.id} className={`atp-tab${tab === t.id ? ' active' : ''}`} onClick={() => setTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>

          {/* ── RECORDS VIEW ── */}
          {tab === 'records' && (
            <div style={{ overflowX: 'auto' }}>
              <table className="atp-table">
                <thead>
                  <tr>
                    {['Student', 'Roll No', 'Class', 'Date', 'Status', 'Marked By'].map(h => <th key={h}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={6}>
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'52px 0', gap:12 }}>
                        <div className="spinner" />
                        <span style={{ fontSize:13, color:'rgba(255,255,255,0.25)', fontFamily:"'DM Mono',monospace" }}>Loading records…</span>
                      </div>
                    </td></tr>
                  ) : shown.length === 0 ? (
                    <tr><td colSpan={6}>
                      <div style={{ textAlign:'center', padding:'52px 0' }}>
                        <CalendarCheck size={38} color="rgba(255,255,255,0.07)" style={{ margin:'0 auto 12px', display:'block' }} />
                        <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'rgba(255,255,255,0.18)' }}>No records found</p>
                        <p style={{ fontSize:12, color:'rgba(255,255,255,0.15)', marginTop:4, fontFamily:"'DM Mono',monospace" }}>Try adjusting your filters</p>
                      </div>
                    </td></tr>
                  ) : shown.map((r, i) => {
                    const av = avatarGrads[i % avatarGrads.length];
                    const name = r.student?.name || 'Unknown';
                    const initials = name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
                    return (
                      <tr key={r._id}>
                        <td style={{ minWidth: 200 }}>
                          <div style={{ display:'flex', alignItems:'center', gap:11 }}>
                            <div style={{ width:38, height:38, borderRadius:11, background:av, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:13, color:'#fff', flexShrink:0, overflow:'hidden' }}>
                              {r.student?.photo ? <img src={r.student.photo} alt={name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/> : initials}
                            </div>
                            <div>
                              <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:13.5, color:'rgba(255,255,255,0.88)', letterSpacing:'-0.02em' }}>{name}</div>
                              <div style={{ fontSize:11, color:'rgba(255,255,255,0.28)', marginTop:2, fontFamily:"'DM Mono',monospace" }}>{r.student?.studentId || ''}</div>
                            </div>
                          </div>
                        </td>
                        <td><span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, padding:'3px 8px', borderRadius:6, background:'rgba(255,255,255,0.04)', color:'rgba(255,255,255,0.35)', border:'1px solid rgba(255,255,255,0.07)' }}>{r.student?.rollNumber || '—'}</span></td>
                        <td><span style={{ fontSize:12.5, fontWeight:600, color:'rgba(255,255,255,0.55)', fontFamily:"'DM Sans',sans-serif" }}>{r.student?.className || '—'}</span></td>
                        <td><span style={{ fontFamily:"'DM Mono',monospace", fontSize:11.5, color:'rgba(255,255,255,0.45)' }}>{dateLabel(r.date)}</span></td>
                        <td>
                          <span className={`badge badge-${r.status}`}>
                            {r.status === 'present' ? <CheckCircle size={11} /> : r.status === 'absent' ? <XCircle size={11} /> : <Clock size={11} />}
                            {r.status}
                          </span>
                        </td>
                        <td><span style={{ fontSize:12, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif" }}>{r.markedBy?.name || '—'}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* ── STATS VIEW ── */}
          {tab === 'stats' && (
            <div style={{ padding: '0 0 8px' }}>
              {statsLoad ? (
                <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'52px 0', gap:12 }}>
                  <div className="spinner" />
                  <span style={{ fontSize:13, color:'rgba(255,255,255,0.25)', fontFamily:"'DM Mono',monospace" }}>Computing stats…</span>
                </div>
              ) : statsData.length === 0 ? (
                <div style={{ textAlign:'center', padding:'52px 0' }}>
                  <TrendingUp size={38} color="rgba(255,255,255,0.07)" style={{ margin:'0 auto 12px', display:'block' }} />
                  <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'rgba(255,255,255,0.18)' }}>No stats available</p>
                </div>
              ) : (
                <table className="atp-table">
                  <thead>
                    <tr>{['Student', 'Class', 'Total Days', 'Present', 'Absent', 'Late', 'Attendance %'].map(h => <th key={h}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {[...statsData].sort((a, b) => (b.percentage ?? -1) - (a.percentage ?? -1)).map((s, i) => {
                      const av = avatarGrads[i % avatarGrads.length];
                      const name = s.student?.name || 'Unknown';
                      const initials = name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
                      const pct = s.percentage;
                      const color = pctColor(pct);
                      return (
                        <tr key={s.student?._id || i}>
                          <td style={{ minWidth: 200 }}>
                            <div style={{ display:'flex', alignItems:'center', gap:11 }}>
                              <div style={{ width:36, height:36, borderRadius:10, background:av, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:12, color:'#fff', flexShrink:0, overflow:'hidden' }}>{s.student?.photo ? <img src={s.student.photo} alt={name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/> : initials}</div>
                              <div>
                                <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:13, color:'rgba(255,255,255,0.88)', letterSpacing:'-0.02em' }}>{name}</div>
                                <div style={{ fontSize:10.5, color:'rgba(255,255,255,0.28)', fontFamily:"'DM Mono',monospace" }}>{s.student?.studentId || ''}</div>
                              </div>
                            </div>
                          </td>
                          <td><span style={{ fontSize:12.5, fontWeight:600, color:'rgba(255,255,255,0.55)' }}>{s.student?.className || '—'}</span></td>
                          <td><span style={{ fontFamily:"'DM Mono',monospace", fontSize:13, fontWeight:600, color:'rgba(255,255,255,0.7)' }}>{s.total}</span></td>
                          <td><span style={{ fontFamily:"'DM Mono',monospace", fontSize:13, color:'#6ee7b7' }}>{s.present}</span></td>
                          <td><span style={{ fontFamily:"'DM Mono',monospace", fontSize:13, color:'#fca5a5' }}>{s.absent}</span></td>
                          <td><span style={{ fontFamily:"'DM Mono',monospace", fontSize:13, color:'#fde68a' }}>{s.late}</span></td>
                          <td style={{ minWidth: 140 }}>
                            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                              <div style={{ flex:1 }}>
                                <div className="prog-bar">
                                  <div className="prog-fill" style={{ width: `${pct ?? 0}%`, background: color }} />
                                </div>
                              </div>
                              <span style={{ fontFamily:"'Bricolage Grotesque',monospace", fontSize:13, fontWeight:800, color, minWidth:36, textAlign:'right' }}>
                                {pct !== null ? `${pct}%` : '—'}
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}

        </div>
      </div>
    </>
  );
}