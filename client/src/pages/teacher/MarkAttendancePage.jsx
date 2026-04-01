import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { BarChart3, ClipboardList, Save, CheckCircle, XCircle, Clock, School, User, Lock } from "lucide-react";



const todayStr = () => new Date().toISOString().slice(0, 10);
const monthStart = off => { const d = new Date(); d.setMonth(d.getMonth() - off); d.setDate(1); return d.toISOString().slice(0, 10); };
const monthEnd   = off => { const d = new Date(); d.setMonth(d.getMonth() - off + 1); d.setDate(0); return d.toISOString().slice(0, 10); };
const yearStart  = ()  => { const d = new Date(); d.setMonth(0); d.setDate(1); return d.toISOString().slice(0, 10); };

const PERIODS = [
  { label: 'Today',      start: todayStr(),    end: todayStr() },
  { label: 'This Month', start: monthStart(0), end: todayStr() },
  { label: 'Last Month', start: monthStart(1), end: monthEnd(1) },
  { label: '3 Months',   start: monthStart(2), end: todayStr() },
  { label: '6 Months',   start: monthStart(5), end: todayStr() },
  { label: 'This Year',  start: yearStart(),   end: todayStr() },
];

const matchClass = (student, cls) => {
  if (!cls) return true;
  const normalize = str => str.toLowerCase().trim().replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ');
  const sc       = normalize(student?.class?.name || student?.className || '');
  const fullName = normalize(`${cls.name} - ${cls.section}`);
  const justName = normalize(cls.name || '');
  return sc === fullName || sc === justName ||
    sc === normalize(`${cls.name}${cls.section}`) ||
    sc === normalize(`${cls.name} ${cls.section}`);
};

const getName = s => s?.user?.name || s?.name || 'Unknown';

const fmtDate = iso => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' });
};


const GRADS = [
  'linear-gradient(135deg,#4F46E5,#818CF8)',
  'linear-gradient(135deg,#059669,#34D399)',
  'linear-gradient(135deg,#D97706,#FCD34D)',
  'linear-gradient(135deg,#DB2777,#F472B6)',
  'linear-gradient(135deg,#2563EB,#60A5FA)',
  'linear-gradient(135deg,#7C3AED,#A78BFA)',
];

const STATUS = {
  present: { label: 'Present', color: 'var(--green-text)',  bg: 'var(--green-soft)',  border: 'rgba(16,185,129,0.3)',  icon: <CheckCircle size={14} /> },
  absent:  { label: 'Absent',  color: 'var(--red-text)',    bg: 'var(--red-soft)',    border: 'rgba(239,68,68,0.3)',   icon: <XCircle size={14} /> },
  late:    { label: 'Late',    color: 'var(--amber-text)',  bg: 'var(--amber-soft)',  border: 'rgba(245,158,11,0.3)',  icon: <Clock size={14} /> },
};

const Avatar = ({ name, idx, photo, size = 38 }) => (
  <div style={{ position: 'relative', flexShrink: 0 }}>
    <div style={{ position: 'absolute', inset: -3, borderRadius: size * 0.35, background: GRADS[idx % GRADS.length], opacity: .18, filter: 'blur(5px)', zIndex: 0 }} />
    <div style={{ position: 'relative', zIndex: 1, width: size, height: size, borderRadius: size * 0.3, background: GRADS[idx % GRADS.length], display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: size * 0.37, color: '#fff', overflow: 'hidden', flexShrink: 0 }}>
      {photo ? <img src={photo} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (name || '?').charAt(0).toUpperCase()}
    </div>
  </div>
);

const StatusBadge = ({ status }) => {
  const s = STATUS[status] || STATUS.present;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 11px', borderRadius: 99, fontSize: 12, fontWeight: 600, background: s.bg, color: s.color, border: `1px solid ${s.border}`, whiteSpace: 'nowrap' }}>
      {s.icon} {s.label}
    </span>
  );
};

export default function MarkAttendancePage() {
  const { passingPct, canTeacherMarkAttendance } = useSettings();
  const pctColor = p => p == null ? 'var(--text-muted)' : p >= passingPct ? 'var(--green-text)' : p >= (passingPct * 0.67) ? 'var(--amber-text)' : 'var(--red-text)';
  const pctBg    = p => p == null ? 'transparent' : p >= passingPct ? 'var(--green-soft)' : p >= (passingPct * 0.67) ? 'var(--amber-soft)' : 'var(--red-soft)';

  // Permission gate
  if (!canTeacherMarkAttendance) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'80px 20px', gap:16, textAlign:'center' }}>
      <div style={{ width:64, height:64, borderRadius:18, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
        <Lock size={28} color="#F87171"/>
      </div>
      <div>
        <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:20, color:'var(--text-primary)', marginBottom:6 }}>Permission Disabled</div>
        <div style={{ fontSize:13.5, color:'var(--text-muted)', maxWidth:340, lineHeight:1.6 }}>
          Teacher attendance marking has been disabled by the admin in System Settings → Permissions.
        </div>
      </div>
    </div>
  );

  const [tab, setTab] = useState('mark');
  const [classes,     setClasses]     = useState([]);
  const [allStudents, setAllStudents] = useState([]);

  // Mark tab
  const [selClass,   setSelClass]   = useState('');
  const [markDate,   setMarkDate]   = useState(todayStr());
  const [students,   setStudents]   = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading,    setLoading]    = useState(false);
  const [saving,     setSaving]     = useState(false);
  const [msg,        setMsg]        = useState(null); // { ok, text }
  const [search,     setSearch]     = useState('');

  // Records tab
  const [recClass,   setRecClass]   = useState('');
  const [recStudent, setRecStudent] = useState('');
  const [recDate,    setRecDate]    = useState(todayStr());
  const [records,    setRecords]    = useState([]);
  const [recLoad,    setRecLoad]    = useState(false);
  const [editId,     setEditId]     = useState(null);
  const [editStatus, setEditStatus] = useState('');

  // Analytics tab
  const [statClass,    setStatClass]    = useState('');
  const [statStudent,  setStatStudent]  = useState('');
  const [periodIdx,    setPeriodIdx]    = useState(1);
  const [customStart,  setCustomStart]  = useState('');
  const [customEnd,    setCustomEnd]    = useState(todayStr());
  const [statsData,    setStatsData]    = useState([]);
  const [summary,      setSummary]      = useState(null);
  const [statsLoad,    setStatsLoad]    = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/classes'),
      api.get('/students'),
      api.get('/teachers/me').catch(() => ({ data: { data: null } })),
    ]).then(([c, s, tm]) => {
      const allClasses = c.data.data || [];
      const teacherProf = tm.data.data;
      // Filter to only teacher's assigned classes
      if (teacherProf?.assignedClasses?.length) {
        const normalize = str => str.toLowerCase().trim().replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ');
        const assigned = teacherProf.assignedClasses.map(normalize);
        setClasses(allClasses.filter(c => {
          const fullName = normalize(`${c.name} - ${c.section}`);
          const justName = normalize(c.name);
          return assigned.includes(fullName) || assigned.includes(justName);
        }));
      } else {
        setClasses(allClasses);
      }
      setAllStudents(s.data.data || []);
    }).catch(() => {});
  }, []);

  // Load students for selected class + pre-fill
  useEffect(() => {
    if (!selClass) { setStudents([]); setAttendance({}); return; }
    const cls = classes.find(c => c._id === selClass);
    if (!cls) return;
    setLoading(true); setMsg(null);
    const filtered = allStudents.filter(s => matchClass(s, cls));
    const map = {};
    filtered.forEach(s => { map[s._id] = 'present'; });
    api.get('/attendance', { params: { startDate: markDate, endDate: markDate } })
      .then(res => { (res.data.data || []).forEach(r => { const sid = r.student?._id?.toString(); if (sid && sid in map) map[sid] = r.status; }); })
      .catch(() => {})
      .finally(() => { setStudents(filtered); setAttendance(map); setLoading(false); });
  }, [selClass, markDate, allStudents, classes]);

  const setAll = v => { const m = {}; students.forEach(s => { m[s._id] = v; }); setAttendance(m); };

  const handleSave = async () => {
    if (!selClass || !students.length) return;
    setSaving(true); setMsg(null);
    try {
      const recs = students.map(s => ({ studentId: s._id, status: attendance[s._id] || 'present' }));
      await api.post('/attendance', { date: markDate, records: recs, classId: selClass });
      setMsg({ ok: true, text: `Attendance saved for ${students.length} students on ${fmtDate(markDate)}` });
    } catch (err) {
      setMsg({ ok: false, text: err.response?.data?.message || 'Failed to save. Try again.' });
    }
    setSaving(false);
  };

  // Records
  const fetchRecords = useCallback(async () => {
    setRecLoad(true);
    try {
      const res = await api.get('/attendance', { params: { startDate: recDate, endDate: recDate } });
      let recs = res.data.data || [];
      const cls = classes.find(c => c._id === recClass);
      if (cls) recs = recs.filter(r => matchClass(r.student, cls));
      if (recStudent) recs = recs.filter(r => r.student?._id?.toString() === recStudent);
      setRecords(recs);
    } catch { setRecords([]); }
    setRecLoad(false);
  }, [recDate, recClass, recStudent, classes]);

  useEffect(() => { if (tab === 'records') fetchRecords(); }, [tab, fetchRecords]);
  useEffect(() => { setRecStudent(''); }, [recClass]);

  const saveEdit = async id => {
    try { await api.put(`/attendance/${id}`, { status: editStatus }); setEditId(null); fetchRecords(); } catch {}
  };
  const deleteRec = async id => {
    if (!window.confirm('Delete this record?')) return;
    try { await api.delete(`/attendance/${id}`); fetchRecords(); } catch {}
  };

  // Analytics
  const getRange = () => periodIdx === -1 ? { start: customStart, end: customEnd } : { start: PERIODS[periodIdx].start, end: PERIODS[periodIdx].end };

  const fetchStats = useCallback(async () => {
    setStatsLoad(true);
    const { start, end } = getRange();
    if (!start || !end) { setStatsLoad(false); return; }
    try {
      const res = await api.get('/attendance', { params: { startDate: start, endDate: end } });
      let recs = res.data.data || [];
      const cls = classes.find(c => c._id === statClass);
      if (cls) recs = recs.filter(r => matchClass(r.student, cls));
      if (statStudent) recs = recs.filter(r => r.student?._id?.toString() === statStudent);
      const map = {};
      recs.forEach(r => {
        const sid = r.student?._id?.toString(); if (!sid) return;
        if (!map[sid]) map[sid] = { student: r.student, present: 0, absent: 0, late: 0, total: 0, byMonth: {} };
        map[sid].total++; map[sid][r.status]++;
        const mo = (r.date || '').slice(0, 7);
        if (mo) {
          if (!map[sid].byMonth[mo]) map[sid].byMonth[mo] = { present: 0, absent: 0, late: 0, total: 0 };
          map[sid].byMonth[mo].total++; map[sid].byMonth[mo][r.status]++;
        }
      });
      const list = Object.values(map).map(s => ({ ...s, pct: s.total > 0 ? Math.round(((s.present + s.late) / s.total) * 100) : null }))
        .sort((a, b) => (b.pct ?? -1) - (a.pct ?? -1));
      const total = list.length;
      const avgPct = total ? Math.round(list.reduce((s, x) => s + (x.pct ?? 0), 0) / total) : 0;
      setSummary({ total, avgPct, above75: list.filter(x => (x.pct ?? 0) >= 75).length, below50: list.filter(x => x.pct != null && x.pct < 50).length });
      setStatsData(list);
    } catch { setStatsData([]); setSummary(null); }
    setStatsLoad(false);
  }, [statClass, statStudent, periodIdx, customStart, customEnd, classes]);

  useEffect(() => { if (tab === 'analytics') fetchStats(); }, [tab, fetchStats]);
  useEffect(() => { setStatStudent(''); }, [statClass]);

  const recClassStudents  = recClass  ? allStudents.filter(s => matchClass(s, classes.find(c => c._id === recClass)))  : allStudents;
  const statClassStudents = statClass ? allStudents.filter(s => matchClass(s, classes.find(c => c._id === statClass))) : allStudents;
  const counts     = Object.values(attendance).reduce((a, s) => { a[s] = (a[s] || 0) + 1; return a; }, {});
  const allMonths  = [...new Set(statsData.flatMap(s => Object.keys(s.byMonth)))].sort();
  const visStudents = search ? students.filter(s => getName(s).toLowerCase().includes(search.toLowerCase()) || (s.rollNumber || '').includes(search)) : students;

  const Empty = ({ icon, text, sub }) => (
    <div style={{ textAlign: 'center', padding: '56px 20px' }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>{icon}</div>
      <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-muted)' }}>{text}</p>
      {sub && <p style={{ fontSize: 12, color: 'var(--text-xmuted)', marginTop: 5 }}>{sub}</p>}
    </div>
  );

  const Spinner = () => (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '52px 0' }}>
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinecap="round" style={{ animation: 'spin 0.8s linear infinite' }}>
        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
      </svg>
    </div>
  );

  // Reusable filter bar select
  const Sel = ({ value, onChange, children, placeholder }) => (
    <select className="input" value={value} onChange={e => onChange(e.target.value)} style={{ minWidth: 150 }}>
      {placeholder && <option value="">{placeholder}</option>}
      {children}
    </select>
  );

  return (
    <div>
      {/* ── Header ── */}
      <div className="page-header">
        <div>
          <div className="page-breadcrumb">Teacher · Attendance</div>
          <h1 className="page-title">Attendance</h1>
          <p className="page-subtitle">Mark, review and analyse student attendance</p>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'var(--bg-surface)', border: '1px solid var(--border-soft)', borderRadius: 'var(--r-lg)', padding: 5, width: 'fit-content' }}>
        {[
          { id: 'mark',      label: 'Mark Attendance' },
          { id: 'records',   label: 'Records' },
          { id: 'analytics', label: 'Analytics' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ padding: '8px 20px', borderRadius: 'var(--r-md)', border: 'none', fontFamily: 'DM Sans, sans-serif', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all .2s var(--smooth)',
              background: tab === t.id ? 'var(--accent-soft)' : 'transparent',
              color:      tab === t.id ? 'var(--accent-text)' : 'var(--text-muted)',
              boxShadow:  tab === t.id ? `0 0 0 1px rgba(var(--accent-rgb),.25)` : 'none',
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ══════════ MARK TAB ══════════ */}
      {tab === 'mark' && (
        <>
          {/* Filter card */}
          <div className="section-card" style={{ marginBottom: 20 }}>
            <div style={{ padding: '20px 24px', display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end' }}>
              <div>
                <label className="label">Class</label>
                <Sel value={selClass} onChange={setSelClass} placeholder="— Select class —">
                  {classes.map(c => <option key={c._id} value={c._id}>{c.name} – {c.section} · Grade {c.grade}</option>)}
                </Sel>
              </div>
              <div>
                <label className="label">Date</label>
                <input type="date" className="input" value={markDate} max={todayStr()} onChange={e => setMarkDate(e.target.value)} />
              </div>
              {students.length > 0 && (
                <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
                  {Object.entries(STATUS).map(([v, s]) => (
                    <button key={v} onClick={() => setAll(v)}
                      style={{ padding: '7px 14px', borderRadius: 'var(--r-sm)', border: `1px solid ${s.border}`, background: s.bg, color: s.color, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'opacity .15s', whiteSpace: 'nowrap' }}
                      onMouseEnter={e => e.currentTarget.style.opacity = '.75'}
                      onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                      {s.icon} All {s.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

        {/* Message */}
{msg && (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderRadius: 'var(--r-md)', marginBottom: 16, fontSize: 13.5, fontWeight: 500,
    background: msg.ok ? 'var(--green-soft)' : 'var(--red-soft)',
    color:      msg.ok ? 'var(--green-text)' : 'var(--red-text)',
    border:     `1px solid ${msg.ok ? 'rgba(16,185,129,.25)' : 'rgba(239,68,68,.25)'}`,
  }}>
    {msg.ok ? <CheckCircle size={16} /> : <XCircle size={16} />} {msg.text}
  </div>
)}
{/* Student table */}
{!selClass ? (
  <div className="section-card">
    <Empty
      icon={<School size={32} />}
      text="Select a class to begin"
      sub="Choose a class from the dropdown above"
    />
  </div>
) : loading ? (
  <div className="section-card">
    <Spinner />
  </div>
) : students.length === 0 ? (
  <div className="section-card">
    <Empty
      icon={<User size={32} />}
      text="No students in this class"
      sub="Make sure students have the correct class name assigned"
    />
  </div>
) : (
  <div className="section-card">
              {/* Toolbar */}
              <div className="toolbar">
                <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                  {Object.entries(STATUS).map(([v, s]) => (
                    <div key={v} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 7, height: 7, borderRadius: '50%', background: s.color }} />
                      <span style={{ fontSize: 13, fontWeight: 700, color: s.color }}>{counts[v] || 0}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.label}</span>
                    </div>
                  ))}
                  <span style={{ color: 'var(--border-mid)', fontSize: 14 }}>·</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>{students.length} students</span>
                </div>
                <div className="search-wrap" style={{ maxWidth: 220 }}>
                  <svg width={13} height={13} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                  <input placeholder="Search student…" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>{['#', 'Student', 'Class', 'Roll No', 'Status'].map(h => <th key={h}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {visStudents.map((s, i) => {
                      const cur  = attendance[s._id] || 'present';
                      const name = getName(s);
                      return (
                        <tr key={s._id} style={{ background: cur === 'absent' ? 'rgba(239,68,68,.04)' : cur === 'late' ? 'rgba(245,158,11,.04)' : 'transparent' }}>
                          <td style={{ color: 'var(--text-xmuted)', fontSize: 12, fontFamily: 'JetBrains Mono, monospace', width: 40 }}>{i + 1}</td>
                          <td style={{ minWidth: 200 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <Avatar name={name} idx={i} photo={s.photo} />
                              <div>
                                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', letterSpacing: '-.02em' }}>{name}</div>
                                <div style={{ fontSize: 11.5, color: 'var(--text-xmuted)', marginTop: 2, fontFamily: 'JetBrains Mono, monospace' }}>{s.studentId || ''}</div>
                              </div>
                            </div>
                          </td>
                          <td><span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', background: 'var(--bg-overlay)', padding: '3px 9px', borderRadius: 6, border: '1px solid var(--border-soft)', fontFamily: 'JetBrains Mono, monospace' }}>{s.class?.name || s.className || '—'}</span></td>
                          <td style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', fontFamily: 'JetBrains Mono, monospace' }}>{s.rollNumber || '—'}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              {Object.entries(STATUS).map(([v, st]) => (
                                <button key={v}
                                  onClick={() => setAttendance(p => ({ ...p, [s._id]: v }))}
                                  style={{ padding: '5px 13px', borderRadius: 'var(--r-sm)', border: `1.5px solid ${cur === v ? st.border : 'var(--border-soft)'}`, background: cur === v ? st.bg : 'transparent', color: cur === v ? st.color : 'var(--text-muted)', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'all .15s', transform: cur === v ? 'scale(1.03)' : 'scale(1)', whiteSpace: 'nowrap' }}>
                                  {st.icon} {st.label}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Save footer */}
              <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border-soft)', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 14 }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Marking for <strong style={{ color: 'var(--text-primary)' }}>{fmtDate(markDate)}</strong>
                </span>
               <button
  className="btn-accent"
  onClick={handleSave}
  disabled={saving}
  style={{ display: 'flex', alignItems: 'center', gap: 8 }}
>
  {saving ? (
    <>
      <svg
        width={14}
        height={14}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        style={{ animation: 'spin .7s linear infinite' }}
      >
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
      Saving…
    </>
  ) : (
    <>
      <Save size={16} /> Save Attendance
    </>
  )}
</button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ══════════ RECORDS TAB ══════════ */}
      {tab === 'records' && (
        <>
          <div className="section-card" style={{ marginBottom: 20 }}>
            <div style={{ padding: '20px 24px', display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'flex-end' }}>
              <div>
                <label className="label">Class</label>
                <Sel value={recClass} onChange={setRecClass} placeholder="All Classes">
                  {classes.map(c => <option key={c._id} value={c._id}>{c.name} – {c.section}</option>)}
                </Sel>
              </div>
              <div>
                <label className="label">Student</label>
                <Sel value={recStudent} onChange={setRecStudent} placeholder="All Students">
                  {recClassStudents.map(s => <option key={s._id} value={s._id}>{getName(s)}</option>)}
                </Sel>
              </div>
              <div>
                <label className="label">Date</label>
                <input type="date" className="input" value={recDate} max={todayStr()} onChange={e => setRecDate(e.target.value)} />
              </div>
              <button className="btn-accent" onClick={fetchRecords} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.5"/></svg>
                Load
              </button>
            </div>
          </div>

          {recLoad ? (
            <div className="section-card"><Spinner /></div>
          ) : records.length === 0 ? (
            <div className="section-card">
  <Empty icon={<ClipboardList size={28} />} text="No records found" sub="Try a different date or class filter" />
</div>
          ) : (
            <div className="section-card">
              <div className="toolbar">
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>{records.length} record{records.length !== 1 ? 's' : ''}</span>
                <span className="result-count">{fmtDate(recDate)}</span>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>{['Student', 'Class', 'Date', 'Status', 'Marked By', 'Actions'].map(h => <th key={h}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {records.map((r, i) => {
                      const name = r.student?.name || 'Unknown';
                      const isEd = editId === r._id;
                      return (
                        <tr key={r._id}>
                          <td style={{ minWidth: 180 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <Avatar name={name} idx={i} size={34} />
                              <div>
                                <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--text-primary)' }}>{name}</div>
                                <div style={{ fontSize: 11, color: 'var(--text-xmuted)', fontFamily: 'JetBrains Mono, monospace' }}>Roll: {r.student?.rollNumber || '—'}</div>
                              </div>
                            </div>
                          </td>
                          <td><span className="id-badge">{r.student?.className || '—'}</span></td>
                          <td style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>{fmtDate(r.date)}</td>
                          <td>
                            {isEd ? (
                              <div style={{ display: 'flex', gap: 5 }}>
                                {Object.entries(STATUS).map(([v, st]) => (
                                  <button key={v} onClick={() => setEditStatus(v)}
                                    style={{ padding: '4px 10px', borderRadius: 'var(--r-sm)', border: `1.5px solid ${editStatus === v ? st.border : 'var(--border-soft)'}`, background: editStatus === v ? st.bg : 'transparent', color: editStatus === v ? st.color : 'var(--text-muted)', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>
                                    {st.icon} {st.label}
                                  </button>
                                ))}
                              </div>
                            ) : <StatusBadge status={r.status} />}
                          </td>
                          <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{r.markedBy?.name || '—'}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              {isEd ? (
                                <>
                                  <button onClick={() => saveEdit(r._id)} style={{ padding: '5px 13px', borderRadius: 'var(--r-sm)', border: '1px solid rgba(16,185,129,.3)', background: 'var(--green-soft)', color: 'var(--green-text)', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Save</button>
                                  <button onClick={() => setEditId(null)} style={{ padding: '5px 13px', borderRadius: 'var(--r-sm)', border: '1px solid var(--border-mid)', background: 'var(--bg-overlay)', color: 'var(--text-secondary)', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                                </>
                              ) : (
                                <>
                                  <button onClick={() => { setEditId(r._id); setEditStatus(r.status); }}
                                    style={{ padding: '5px 13px', borderRadius: 'var(--r-sm)', border: '1px solid var(--border-mid)', background: 'var(--bg-overlay)', color: 'var(--text-secondary)', fontSize: 11.5, fontWeight: 600, cursor: 'pointer', transition: 'all .14s' }}
                                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent-text)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-mid)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}>
                                    Edit
                                  </button>
                                  <button onClick={() => deleteRec(r._id)}
                                    style={{ padding: '5px 13px', borderRadius: 'var(--r-sm)', border: '1px solid rgba(239,68,68,.2)', background: 'rgba(239,68,68,.06)', color: 'rgba(248,113,113,.8)', fontSize: 11.5, fontWeight: 600, cursor: 'pointer', transition: 'all .14s' }}
                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,.15)'; e.currentTarget.style.color = '#FCA5A5'; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,.06)'; e.currentTarget.style.color = 'rgba(248,113,113,.8)'; }}>
                                    Delete
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* ══════════ ANALYTICS TAB ══════════ */}
      {tab === 'analytics' && (
        <>
          <div className="section-card" style={{ marginBottom: 20 }}>
            <div style={{ padding: '20px 24px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'flex-end', marginBottom: 16 }}>
                <div>
                  <label className="label">Class</label>
                  <Sel value={statClass} onChange={setStatClass} placeholder="All Classes">
                    {classes.map(c => <option key={c._id} value={c._id}>{c.name} – {c.section}</option>)}
                  </Sel>
                </div>
                <div>
                  <label className="label">Student</label>
                  <Sel value={statStudent} onChange={setStatStudent} placeholder="All Students">
                    {statClassStudents.map(s => <option key={s._id} value={s._id}>{getName(s)}</option>)}
                  </Sel>
                </div>
                <button className="btn-accent" onClick={fetchStats} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.5"/></svg>
                  Load
                </button>
              </div>
              <div>
                <label className="label">Period</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {PERIODS.map((p, i) => (
                    <button key={i} onClick={() => setPeriodIdx(i)}
                      style={{ padding: '6px 14px', borderRadius: 99, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'all .15s', border: `1px solid ${periodIdx === i ? 'rgba(var(--accent-rgb),.4)' : 'var(--border-mid)'}`, background: periodIdx === i ? 'var(--accent-soft)' : 'var(--bg-overlay)', color: periodIdx === i ? 'var(--accent-text)' : 'var(--text-muted)' }}>
                      {p.label}
                    </button>
                  ))}
                  <button onClick={() => setPeriodIdx(-1)}
                    style={{ padding: '6px 14px', borderRadius: 99, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'all .15s', border: `1px solid ${periodIdx === -1 ? 'rgba(var(--accent-rgb),.4)' : 'var(--border-mid)'}`, background: periodIdx === -1 ? 'var(--accent-soft)' : 'var(--bg-overlay)', color: periodIdx === -1 ? 'var(--accent-text)' : 'var(--text-muted)' }}>
                    Custom
                  </button>
                </div>
                {periodIdx === -1 && (
                  <div style={{ display: 'flex', gap: 10, marginTop: 10, alignItems: 'center' }}>
                    <input type="date" className="input" value={customStart} max={customEnd} onChange={e => setCustomStart(e.target.value)} style={{ width: 160 }} />
                    <span style={{ color: 'var(--text-muted)' }}>→</span>
                    <input type="date" className="input" value={customEnd} min={customStart} max={todayStr()} onChange={e => setCustomEnd(e.target.value)} style={{ width: 160 }} />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Summary stat cards */}
          {summary && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 20 }}>
              {[
                { label: 'Total Students', val: summary.total,        color: 'var(--blue-text)',  bg: 'var(--blue-soft)',  border: 'rgba(59,130,246,.2)'  },
                { label: 'Avg Attendance', val: `${summary.avgPct}%`, color: pctColor(summary.avgPct), bg: pctBg(summary.avgPct), border: summary.avgPct >= 75 ? 'rgba(16,185,129,.2)' : summary.avgPct >= 50 ? 'rgba(245,158,11,.2)' : 'rgba(239,68,68,.2)' },
                { label: 'Above 75%',      val: summary.above75,      color: 'var(--green-text)', bg: 'var(--green-soft)', border: 'rgba(16,185,129,.2)'  },
                { label: 'Below 50%',      val: summary.below50,      color: 'var(--red-text)',   bg: 'var(--red-soft)',   border: 'rgba(239,68,68,.2)'   },
              ].map((c, i) => (
                <div key={i} style={{ background: c.bg, border: `1px solid ${c.border}`, borderRadius: 'var(--r-lg)', padding: '18px 20px' }}>
                  <div style={{ fontSize: 30, fontWeight: 800, color: c.color, fontFamily: 'Bricolage Grotesque, sans-serif', letterSpacing: '-.04em', lineHeight: 1 }}>{c.val}</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginTop: 6, textTransform: 'uppercase', letterSpacing: '.06em' }}>{c.label}</div>
                </div>
              ))}
            </div>
          )}

          {statsLoad ? (
            <div className="section-card"><Spinner /></div>
          ) : statsData.length === 0 ? (
            <div className="section-card">
  <Empty icon={<BarChart3 size={28} />} text="No data for this period" sub="Select a period and click Load" />
</div>
          ) : (
            <div className="section-card">
              <div className="toolbar">
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>{statsData.length} students</span>
                <span className="result-count">{periodIdx >= 0 ? PERIODS[periodIdx].label : 'Custom range'}</span>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ minWidth: 190 }}>Student</th>
                      <th>Class</th>
                      <th style={{ textAlign: 'center' }}>Days</th>
                      <th style={{ textAlign: 'center' }}>Present</th>
                      <th style={{ textAlign: 'center' }}>Absent</th>
                      <th style={{ textAlign: 'center' }}>Late</th>
                      {allMonths.map(mo => (
                        <th key={mo} style={{ textAlign: 'center', minWidth: 72 }}>
                          {new Date(mo + '-15').toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })}
                        </th>
                      ))}
                      <th style={{ minWidth: 160 }}>Overall %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {statsData.map((s, i) => {
                      const name = getName(s.student);
                      const clr  = pctColor(s.pct);
                      return (
                        <tr key={s.student?._id || i}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <Avatar name={name} idx={i} size={34} />
                              <div>
                                <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--text-primary)' }}>{name}</div>
                                <div style={{ fontSize: 11, color: 'var(--text-xmuted)', fontFamily: 'JetBrains Mono, monospace' }}>{s.student?.studentId || ''}</div>
                              </div>
                            </div>
                          </td>
                          <td><span className="id-badge">{s.student?.className || '—'}</span></td>
                          <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--text-secondary)' }}>{s.total}</td>
                          <td style={{ textAlign: 'center', fontWeight: 800, color: 'var(--green-text)' }}>{s.present}</td>
                          <td style={{ textAlign: 'center', fontWeight: 800, color: 'var(--red-text)'   }}>{s.absent}</td>
                          <td style={{ textAlign: 'center', fontWeight: 800, color: 'var(--amber-text)' }}>{s.late}</td>
                          {allMonths.map(mo => {
                            const m  = s.byMonth[mo];
                            const mp = m ? Math.round(((m.present + m.late) / m.total) * 100) : null;
                            return (
                              <td key={mo} style={{ textAlign: 'center' }}>
                                {mp != null
                                  ? <span style={{ fontSize: 12, fontWeight: 700, color: pctColor(mp), background: pctBg(mp), padding: '3px 8px', borderRadius: 6, fontFamily: 'JetBrains Mono, monospace' }}>{mp}%</span>
                                  : <span style={{ color: 'var(--text-xmuted)', fontSize: 12 }}>—</span>}
                              </td>
                            );
                          })}
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 150 }}>
                              <div style={{ flex: 1, height: 5, borderRadius: 99, background: 'var(--bg-overlay)', overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${s.pct ?? 0}%`, background: clr, borderRadius: 99, transition: 'width .4s var(--ease)', animation: 'barFill .6s var(--ease) both' }} />
                              </div>
                              <span style={{ fontSize: 13, fontWeight: 800, color: clr, fontFamily: 'JetBrains Mono, monospace', minWidth: 40, textAlign: 'right' }}>
                                {s.pct != null ? `${s.pct}%` : '—'}
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}