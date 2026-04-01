import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { BarChart3, Save, CheckCircle, XCircle, Users, Award, TrendingUp, Settings,BookOpen } from "lucide-react";


const EXAM_TYPES = ['midterm', 'final', 'quiz', 'assignment'];

const PERIODS = [
  { label: '1 Month',  months: 1  },
  { label: '3 Months', months: 3  },
  { label: '6 Months', months: 6  },
  { label: '1 Year',   months: 12 },
];

const GRADS = [
  'linear-gradient(135deg,#4F46E5,#818CF8)',
  'linear-gradient(135deg,#059669,#34D399)',
  'linear-gradient(135deg,#D97706,#FCD34D)',
  'linear-gradient(135deg,#DB2777,#F472B6)',
  'linear-gradient(135deg,#2563EB,#60A5FA)',
  'linear-gradient(135deg,#7C3AED,#A78BFA)',
];

const GC = {
  'A+': { color:'#6EE7B7', bg:'rgba(16,185,129,0.12)',  border:'rgba(16,185,129,0.3)'  },
  'A':  { color:'#6EE7B7', bg:'rgba(16,185,129,0.10)',  border:'rgba(16,185,129,0.25)' },
  'B+': { color:'#93C5FD', bg:'rgba(59,130,246,0.12)',  border:'rgba(59,130,246,0.3)'  },
  'B':  { color:'#93C5FD', bg:'rgba(59,130,246,0.10)',  border:'rgba(59,130,246,0.25)' },
  'C+': { color:'#FDE68A', bg:'rgba(245,158,11,0.12)',  border:'rgba(245,158,11,0.3)'  },
  'C':  { color:'#FDE68A', bg:'rgba(245,158,11,0.10)',  border:'rgba(245,158,11,0.25)' },
  'D':  { color:'#FDBA74', bg:'rgba(249,115,22,0.12)',  border:'rgba(249,115,22,0.3)'  },
  'F':  { color:'#FCA5A5', bg:'rgba(239,68,68,0.12)',   border:'rgba(239,68,68,0.3)'   },
  '—':  { color:'rgba(255,255,255,0.2)', bg:'transparent', border:'transparent' },
};

const pctColor  = p => p == null ? 'var(--text-muted)' : p >= 75 ? '#6EE7B7' : p >= 50 ? '#FDE68A' : '#FCA5A5';
const pctBg     = p => p == null ? 'transparent' : p >= 75 ? 'rgba(16,185,129,0.1)' : p >= 50 ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)';
const pctBorder = p => p == null ? 'transparent' : p >= 75 ? 'rgba(16,185,129,0.25)' : p >= 50 ? 'rgba(245,158,11,0.25)' : 'rgba(239,68,68,0.25)';

const calcGrade = (obtained, max) => {
  if (!obtained || !max) return '—';
  const p = (parseFloat(obtained) / parseFloat(max)) * 100;
  if (p >= 90) return 'A+'; if (p >= 80) return 'A'; if (p >= 70) return 'B+';
  if (p >= 60) return 'B';  if (p >= 50) return 'C+'; if (p >= 40) return 'C';
  if (p >= 35) return 'D';  return 'F';
};

const dateMonthsAgo = months => {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  return d.toISOString().slice(0, 10);
};

const Avatar = ({ name, photo, idx, size = 40 }) => (
  <div style={{ position:'relative', flexShrink:0 }}>
    <div style={{ position:'absolute', inset:-3, borderRadius:size*0.33, background:GRADS[idx%GRADS.length], opacity:0.18, filter:'blur(5px)', zIndex:0 }} />
    <div style={{ position:'relative', zIndex:1, width:size, height:size, borderRadius:size*0.3, background:GRADS[idx%GRADS.length], display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:size*0.38, color:'#fff', overflow:'hidden', flexShrink:0 }}>
      {photo ? <img src={photo} alt={name} style={{ width:'100%', height:'100%', objectFit:'cover' }} /> : (name||'?').charAt(0).toUpperCase()}
    </div>
  </div>
);

const GradeBadge = ({ grade }) => {
  const g = GC[grade] || GC['—'];
  return <span style={{ display:'inline-flex', padding:'4px 12px', borderRadius:99, fontSize:12.5, fontWeight:800, fontFamily:"'Bricolage Grotesque',sans-serif", background:g.bg, color:g.color, border:`1px solid ${g.border}` }}>{grade || '—'}</span>;
};

const Sel = ({ label, value, onChange, children, placeholder }) => (
  <div>
    <label style={{ display:'block', fontSize:10.5, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.3)', marginBottom:6, fontFamily:"'DM Sans',sans-serif" }}>{label}</label>
    <select className="input" value={value} onChange={e => onChange(e.target.value)} style={{ minWidth:170 }}>
      {placeholder && <option value="">{placeholder}</option>}
      {children}
    </select>
  </div>
);

const Spinner = () => (
  <div style={{ display:'flex', justifyContent:'center', padding:'52px 0' }}>
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinecap="round" style={{ animation:'spin 0.8s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
  </div>
);

const Empty = ({ icon, text, sub }) => (
  <div style={{ textAlign:'center', padding:'56px 20px' }}>
    <div style={{ fontSize:40, marginBottom:12 }}>{icon}</div>
    <p style={{ fontSize:14, fontWeight:700, color:'var(--text-muted)' }}>{text}</p>
    {sub && <p style={{ fontSize:12, color:'var(--text-xmuted)', marginTop:5 }}>{sub}</p>}
  </div>
);

const matchClass = (student, cls) => {
  if (!cls) return true;
  // Normalize both sides: remove spaces around dashes, lowercase, trim
  const normalize = str => str.toLowerCase().trim().replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ');
  const sc       = normalize(student?.class?.name || student?.className || '');
  const fullName = normalize(`${cls.name} - ${cls.section}`);
  const justName = normalize(cls.name || '');
  // Also try without section
  return sc === fullName || sc === justName ||
    sc === normalize(`${cls.name}${cls.section}`) ||
    sc === normalize(`${cls.name} ${cls.section}`);
};

export default function UploadMarksPage() {
  const [tab, setTab] = useState('upload');
  const [classes,     setClasses]     = useState([]);
  const [subjects,    setSubjects]    = useState([]);
  const [allStudents, setAllStudents] = useState([]);

  // ── Upload tab ──
  const [selClass,   setSelClass]   = useState('');
  const [selSubject, setSelSubject] = useState('');
  const [examType,   setExamType]   = useState('midterm');
  const [examDate,   setExamDate]   = useState(new Date().toISOString().slice(0,10));
  const [maxMarks,   setMaxMarks]   = useState(100);
  const [marks,      setMarks]      = useState({});
  const [students,   setStudents]   = useState([]);
  const [saving,     setSaving]     = useState(false);
  const [msg,        setMsg]        = useState(null);
  const [search,     setSearch]     = useState('');

  // ── Records tab ──
  const [recClass,   setRecClass]   = useState('');
  const [recSubject, setRecSubject] = useState('');
  const [recExam,    setRecExam]    = useState('');
  const [records,    setRecords]    = useState([]);
  const [recLoad,    setRecLoad]    = useState(false);

  // ── Analytics tab ──
  const [anClass,    setAnClass]    = useState('');
  const [anSubject,  setAnSubject]  = useState('');
  const [anStudent,  setAnStudent]  = useState('');
  const [anPeriod,   setAnPeriod]   = useState(1); // index into PERIODS
  const [anData,     setAnData]     = useState([]);
  const [anSummary,  setAnSummary]  = useState(null);
  const [anLoad,     setAnLoad]     = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/classes'),
      api.get('/subjects'),
      api.get('/students'),
      api.get('/teachers/me').catch(() => ({ data: { data: null } })),
    ]).then(([c, s, st, tm]) => {
      const allClasses  = c.data.data  || [];
      const allSubjects = s.data.data  || [];
      const allStu      = st.data.data || [];
      const teacherProf = tm.data.data;

      setAllStudents(allStu);

      // Filter to only teacher's assigned classes & subjects
      if (teacherProf?.assignedClasses?.length) {
        const assigned = teacherProf.assignedClasses.map(n => n.toLowerCase().trim());
        setClasses(allClasses.filter(c => assigned.includes(`${c.name} - ${c.section}`.toLowerCase().trim())));
      } else {
        setClasses(allClasses);
      }

      if (teacherProf?.subjects?.length) {
        const assignedSubs = teacherProf.subjects.map(n => n.toLowerCase().trim());
        setSubjects(allSubjects.filter(s => assignedSubs.includes(s.name.toLowerCase().trim())));
      } else {
        setSubjects(allSubjects);
      }
    }).catch(() => {});
  }, []);

  // Filter students when class changes (upload tab)
  useEffect(() => {
    if (!selClass) { setStudents([]); setMarks({}); return; }
    const cls = classes.find(c => c._id === selClass);
    if (!cls) return;
    console.log('Selected class:', cls.name, cls.section);
    console.log('All students sample:', allStudents.slice(0,3).map(s => s.className || s.class?.name));
    const filtered = allStudents.filter(s => matchClass(s, cls));
    console.log('Filtered students:', filtered.length);
    const init = {}; filtered.forEach(s => { init[s._id] = ''; });
    setStudents(filtered); setMarks(init); setMsg(null);
  }, [selClass, allStudents, classes]);

  const getName = s => s?.user?.name || s?.name || 'Unknown';

  // Show all teacher-assigned subjects regardless of class
  // (teacher's subjects are already pre-filtered to their assignments)
  const filteredSubjects = subjects;

  const visStudents = search
    ? students.filter(s => getName(s).toLowerCase().includes(search.toLowerCase()) || (s.rollNumber||'').includes(search))
    : students;

  const filled   = Object.values(marks).filter(v => v !== '').length;
  const avgScore = filled > 0 ? Math.round(Object.values(marks).filter(v => v !== '').reduce((a,v) => a+parseFloat(v), 0) / filled) : null;
  const selClassObj   = classes.find(c => c._id === selClass);
  const selSubjectObj = subjects.find(s => s._id === selSubject);

  const handleSubmit = async () => {
    if (!selClass || !selSubject) { setMsg({ ok:false, text:'Please select a class and subject first' }); return; }
    const toSave = students.filter(s => marks[s._id] !== '');
    if (!toSave.length) { setMsg({ ok:false, text:'Enter marks for at least one student' }); return; }
    setSaving(true); setMsg(null);
    try {
      const recs = toSave.map(s => ({ studentId:s._id, marksObtained:parseFloat(marks[s._id]) }));
      await api.post('/marks', { classId:selClass, subjectId:selSubject, examType, examDate, maxMarks, records:recs });
      setMsg({ ok:true, text:`Marks saved for ${toSave.length} students successfully!` });
    } catch (err) { setMsg({ ok:false, text:err.response?.data?.message||'Failed to save marks' }); }
    setSaving(false);
  };

  // Records
  const fetchRecords = useCallback(async () => {
    setRecLoad(true);
    try {
      const params = {};
      if (recClass)   params.classId   = recClass;
      if (recSubject) params.subjectId = recSubject;
      if (recExam)    params.examType  = recExam;
      const res = await api.get('/marks', { params });
      setRecords(res.data.data||[]);
    } catch { setRecords([]); }
    setRecLoad(false);
  }, [recClass, recSubject, recExam]);

  useEffect(() => { if (tab === 'records') fetchRecords(); }, [tab, fetchRecords]);

  // Analytics
  const anClassStudents = anClass ? allStudents.filter(s => matchClass(s, classes.find(c => c._id === anClass))) : allStudents;

  const fetchAnalytics = useCallback(async () => {
    setAnLoad(true);
    const startDate = dateMonthsAgo(PERIODS[anPeriod].months);
    const endDate   = new Date().toISOString().slice(0,10);
    try {
      const params = { startDate, endDate };
      if (anClass)   params.classId   = anClass;
      if (anSubject) params.subjectId = anSubject;
      if (anStudent) params.studentId = anStudent;
      const res  = await api.get('/marks', { params });
      const recs = res.data.data || [];

      // Group by student
      const map = {};
      recs.forEach(r => {
        const sid = r.student?._id?.toString(); if (!sid) return;
        if (!map[sid]) map[sid] = { student:r.student, exams:[], totalObtained:0, totalMax:0 };
        map[sid].exams.push(r);
        map[sid].totalObtained += r.marksObtained;
        map[sid].totalMax      += r.maxMarks;
      });

      const list = Object.values(map).map(d => ({
        ...d,
        pct: d.totalMax > 0 ? Math.round((d.totalObtained / d.totalMax) * 100) : null,
        grade: calcGrade(d.totalObtained, d.totalMax),
        bySubject: d.exams.reduce((acc, e) => {
          const key = e.subject?.name || 'Unknown';
          if (!acc[key]) acc[key] = { obtained:0, max:0, count:0 };
          acc[key].obtained += e.marksObtained;
          acc[key].max      += e.maxMarks;
          acc[key].count++;
          return acc;
        }, {}),
      })).sort((a,b) => (b.pct??-1) - (a.pct??-1));

      const total  = list.length;
      const avgPct = total ? Math.round(list.reduce((s,x) => s+(x.pct??0),0)/total) : 0;
      setAnSummary({ total, avgPct, above75:list.filter(x=>(x.pct??0)>=75).length, below50:list.filter(x=>x.pct!=null&&x.pct<50).length });
      setAnData(list);
    } catch { setAnData([]); setAnSummary(null); }
    setAnLoad(false);
  }, [anClass, anSubject, anStudent, anPeriod]);

  useEffect(() => { if (tab === 'analytics') fetchAnalytics(); }, [tab, fetchAnalytics]);
  useEffect(() => { setAnStudent(''); }, [anClass]);

  // All unique subject names across analytics data
  const allSubjectNames = [...new Set(anData.flatMap(d => Object.keys(d.bySubject)))].sort();

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-breadcrumb">Teacher · Marks</div>
          <h1 className="page-title">Marks</h1>
          <p className="page-subtitle">Upload, review and analyse student exam results</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:4, marginBottom:24, background:'var(--bg-surface)', border:'1px solid var(--border-soft)', borderRadius:'var(--r-lg)', padding:5, width:'fit-content' }}>
        {[
          { id:'upload',    label:'Upload Marks'  },
          { id:'records',   label:'Records'       },
          { id:'analytics', label:'Analytics'     },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ padding:'8px 20px', borderRadius:'var(--r-md)', border:'none', fontFamily:'DM Sans,sans-serif', fontSize:13, fontWeight:600, cursor:'pointer', transition:'all .2s',
              background: tab===t.id ? 'var(--accent-soft)' : 'transparent',
              color:      tab===t.id ? 'var(--accent-text)' : 'var(--text-muted)' }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ══════════ UPLOAD TAB ══════════ */}
      {tab === 'upload' && (
        <>
          {classes.length === 0 && (
            <div style={{ display:'flex', alignItems:'center', gap:12, padding:'14px 18px', borderRadius:12, background:'rgba(245,158,11,0.08)', border:'1px solid rgba(245,158,11,0.25)', marginBottom:20 }}>
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#FDE68A" strokeWidth={2} strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <span style={{ fontSize:13, color:'#FDE68A', fontFamily:"'DM Sans',sans-serif", fontWeight:500 }}>
                No classes assigned yet. Please ask your admin to assign classes and subjects to your profile.
              </span>
            </div>
          )}
          <div className="section-card" style={{ marginBottom:20 }}>
            <div style={{ padding:'20px 24px' }}>
              <div style={{ display:'flex', flexWrap:'wrap', gap:16, alignItems:'flex-end', marginBottom:selClassObj?20:0 }}>
                <Sel label="Class" value={selClass} onChange={setSelClass} placeholder="— Select class —">
                  {classes.map(c => <option key={c._id} value={c._id}>{c.name} – {c.section} · Grade {c.grade}</option>)}
                </Sel>
                <Sel label="Subject" value={selSubject} onChange={v => { setSelSubject(v); const s=subjects.find(x=>x._id===v); if(s) setMaxMarks(s.maxMarks||100); }} placeholder="— Select subject —">
                  {filteredSubjects.map(s => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
                </Sel>
                <Sel label="Exam Type" value={examType} onChange={setExamType}>
                  {EXAM_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
                </Sel>
                <div>
                  <label style={{ display:'block', fontSize:10.5, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.3)', marginBottom:6, fontFamily:"'DM Sans',sans-serif" }}>Max Marks</label>
                  <input type="number" className="input" value={maxMarks} onChange={e => setMaxMarks(e.target.value)} min={1} style={{ width:100 }} />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:10.5, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.3)', marginBottom:6, fontFamily:"'DM Sans',sans-serif" }}>Exam Date</label>
                  <input type="date" className="input" value={examDate} onChange={e => setExamDate(e.target.value)} />
                </div>
              </div>

              {selClassObj && (
                <div style={{ display:'flex', flexWrap:'wrap', gap:10, padding:'14px 16px', borderRadius:12, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <div style={{ width:32, height:32, borderRadius:9, background:'linear-gradient(135deg,#4F46E5,#818CF8)', display:'flex', alignItems:'center', justifyContent:'center' }}><Users size={15} color="#fff"/></div>
                    <div>
                      <div style={{ fontSize:12, fontWeight:700, color:'rgba(255,255,255,0.85)', fontFamily:"'Bricolage Grotesque',sans-serif" }}>{selClassObj.name} – {selClassObj.section}</div>
                      <div style={{ fontSize:10.5, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif" }}>Grade {selClassObj.grade} · {students.length} students enrolled</div>
                    </div>
                  </div>
                  {selSubjectObj && (<>
                    <div style={{ width:1, background:'rgba(255,255,255,0.08)', margin:'4px 4px' }} />
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <div style={{ width:32, height:32, borderRadius:9, background:'linear-gradient(135deg,#059669,#34D399)', display:'flex', alignItems:'center', justifyContent:'center' }}><BookOpen size={15} color="#fff"/></div>
                      <div>
                        <div style={{ fontSize:12, fontWeight:700, color:'rgba(255,255,255,0.85)', fontFamily:"'Bricolage Grotesque',sans-serif" }}>{selSubjectObj.name}</div>
                        <div style={{ fontSize:10.5, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif" }}>Code: {selSubjectObj.code} · Max: {maxMarks}</div>
                      </div>
                    </div>
                  </>)}
                  {filled > 0 && (<>
                    <div style={{ width:1, background:'rgba(255,255,255,0.08)', margin:'4px 4px' }} />
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <div style={{ width:32, height:32, borderRadius:9, background:'linear-gradient(135deg,#D97706,#FCD34D)', display:'flex', alignItems:'center', justifyContent:'center' }}><Award size={15} color="#fff"/></div>
                      <div>
                        <div style={{ fontSize:12, fontWeight:700, color:'rgba(255,255,255,0.85)', fontFamily:"'Bricolage Grotesque',sans-serif" }}>{filled} / {students.length} filled</div>
                        <div style={{ fontSize:10.5, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif" }}>Avg score: {avgScore??'—'} / {maxMarks}</div>
                      </div>
                    </div>
                  </>)}
                </div>
              )}
            </div>
          </div>

          {msg && (
            <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 16px', borderRadius:'var(--r-md)', marginBottom:16, fontSize:13.5, fontWeight:500,
              background: msg.ok ? 'var(--green-soft)' : 'var(--red-soft)',
              color:      msg.ok ? 'var(--green-text)' : 'var(--red-text)',
              border:`1px solid ${msg.ok?'rgba(16,185,129,.25)':'rgba(239,68,68,.25)'}` }}>
              {msg.ok ? <CheckCircle size={16}/> : <XCircle size={16}/>} {msg.text}
            </div>
          )}

          {!selClass ? (
            <div className="section-card">
  <Empty 
    icon={
      <div className="flex justify-center items-center">
        <BookOpen size={40} />
      </div>
    }
    text="Select a class to begin"
    sub="Choose class and subject from the filters above"
  />
</div>
          ) : students.length === 0 ? (
            <div className="section-card"><Empty icon="👥" text="No students in this class" sub="Make sure students have the correct class assigned" /></div>
          ) : (
            <div className="section-card">
              <div className="toolbar">
                <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                  <span style={{ fontSize:13, fontWeight:600, color:'var(--text-secondary)' }}>{students.length} students</span>
                  {filled>0 && <span style={{ fontSize:12, color:'var(--text-muted)' }}>· {filled} marks entered</span>}
                </div>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <div className="search-wrap" style={{ maxWidth:200 }}>
                    <svg width={13} height={13} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" style={{ color:'var(--text-muted)', flexShrink:0 }}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    <input placeholder="Search student…" value={search} onChange={e => setSearch(e.target.value)} />
                  </div>
                  <button onClick={() => { const m={}; students.forEach(s => m[s._id]=String(maxMarks)); setMarks(m); }}
                    style={{ padding:'6px 12px', fontSize:11.5, fontWeight:600, borderRadius:8, border:'1px solid var(--border-mid)', background:'var(--bg-overlay)', color:'var(--text-secondary)', cursor:'pointer', fontFamily:"'DM Sans',sans-serif", whiteSpace:'nowrap' }}>
                    Full Marks All
                  </button>
                  <button onClick={() => { const m={}; students.forEach(s => m[s._id]=''); setMarks(m); }}
                    style={{ padding:'6px 12px', fontSize:11.5, fontWeight:600, borderRadius:8, border:'1px solid var(--border-mid)', background:'var(--bg-overlay)', color:'var(--text-secondary)', cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                    Clear All
                  </button>
                </div>
              </div>
              <div style={{ overflowX:'auto' }}>
                <table className="data-table">
                  <thead><tr>{['#','Student','Roll No','Marks Obtained','Percentage','Grade'].map(h=><th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {visStudents.map((s,i) => {
                      const name=getName(s); const obtained=marks[s._id];
                      const pct=obtained&&maxMarks?((parseFloat(obtained)/parseFloat(maxMarks))*100).toFixed(1):null;
                      const grade=calcGrade(obtained,maxMarks); const gc=GC[grade]||GC['—'];
                      return (
                        <tr key={s._id}>
                          <td style={{ color:'var(--text-xmuted)', fontSize:12, fontFamily:'JetBrains Mono,monospace', width:40 }}>{i+1}</td>
                          <td style={{ minWidth:210 }}>
                            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                              <Avatar name={name} photo={s.photo} idx={i} size={40}/>
                              <div>
                                <div style={{ fontWeight:700, fontSize:14, color:'var(--text-primary)', letterSpacing:'-.02em' }}>{name}</div>
                                <div style={{ fontSize:11, color:'var(--text-xmuted)', marginTop:2, fontFamily:'JetBrains Mono,monospace' }}>{s.studentId}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ fontFamily:'JetBrains Mono,monospace', fontSize:13, fontWeight:700, color:'var(--text-secondary)' }}>{s.rollNumber||'—'}</td>
                          <td>
                            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                              <input type="number" min={0} max={maxMarks} className="input" style={{ width:80, textAlign:'center', padding:'7px 10px' }} value={obtained} placeholder="0" onChange={e => setMarks(p=>({...p,[s._id]:e.target.value}))}/>
                              <span style={{ fontSize:12, color:'var(--text-muted)' }}>/ {maxMarks}</span>
                            </div>
                          </td>
                          <td>
                            {pct ? (
                              <div style={{ display:'flex', alignItems:'center', gap:8, minWidth:100 }}>
                                <div style={{ flex:1, height:5, borderRadius:99, background:'var(--bg-overlay)', overflow:'hidden' }}>
                                  <div style={{ height:'100%', width:`${pct}%`, background:parseFloat(pct)>=50?'#818CF8':'#F87171', borderRadius:99, transition:'width .3s' }}/>
                                </div>
                                <span style={{ fontSize:12, fontWeight:700, color:parseFloat(pct)>=50?'#818CF8':'#F87171', fontFamily:'JetBrains Mono,monospace', minWidth:38 }}>{pct}%</span>
                              </div>
                            ) : <span style={{ color:'var(--text-xmuted)', fontSize:12 }}>—</span>}
                          </td>
                          <td><GradeBadge grade={grade}/></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div style={{ padding:'16px 24px', borderTop:'1px solid var(--border-soft)', display:'flex', justifyContent:'flex-end', alignItems:'center', gap:14 }}>
                <span style={{ fontSize:13, color:'var(--text-muted)' }}>{filled} of {students.length} students have marks entered</span>
                <button className="btn-accent" onClick={handleSubmit} disabled={saving||!selSubject} style={{ display:'flex', alignItems:'center', gap:8, opacity:!selSubject?0.5:1 }}>
                  {saving
                    ? <><svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" style={{ animation:'spin .7s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Saving…</>
                    : <><Save size={15}/>Upload Marks</>}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ══════════ RECORDS TAB ══════════ */}
      {tab === 'records' && (
        <>
          <div className="section-card" style={{ marginBottom:20 }}>
            <div style={{ padding:'20px 24px', display:'flex', flexWrap:'wrap', gap:14, alignItems:'flex-end' }}>
              <Sel label="Class" value={recClass} onChange={setRecClass} placeholder="All Classes">
                {classes.map(c => <option key={c._id} value={c._id}>{c.name} – {c.section}</option>)}
              </Sel>
              <Sel label="Subject" value={recSubject} onChange={setRecSubject} placeholder="All Subjects">
                {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </Sel>
              <Sel label="Exam Type" value={recExam} onChange={setRecExam} placeholder="All Types">
                {EXAM_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
              </Sel>
              <button className="btn-accent" onClick={fetchRecords} style={{ display:'flex', alignItems:'center', gap:7 }}>
                <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.5"/></svg>
                Load
              </button>
            </div>
          </div>

          {recLoad ? <div className="section-card"><Spinner/></div>
          : records.length === 0 ? (
            <div className="section-card"><Empty icon="📋" text="No records found" sub="Select filters and click Load"/></div>
          ) : (
            <div className="section-card">
              <div className="toolbar">
                <span style={{ fontSize:13, fontWeight:600, color:'var(--text-secondary)' }}>{records.length} records</span>
              </div>
              <div style={{ overflowX:'auto' }}>
                <table className="data-table">
                  <thead><tr>{['Student','Subject','Class','Exam','Marks','Percentage','Grade','Date'].map(h=><th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {records.map((r,i) => {
                      const name=r.student?.name||'Unknown';
                      const pct=r.maxMarks?((r.marksObtained/r.maxMarks)*100).toFixed(1):null;
                      return (
                        <tr key={r._id}>
                          <td style={{ minWidth:200 }}>
                            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                              <Avatar name={name} photo={r.student?.photo} idx={i} size={36}/>
                              <div>
                                <div style={{ fontWeight:700, fontSize:13.5, color:'var(--text-primary)' }}>{name}</div>
                                <div style={{ fontSize:11, color:'var(--text-xmuted)', fontFamily:'JetBrains Mono,monospace' }}>{r.student?.rollNumber||r.student?.studentId||'—'}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontSize:13, fontWeight:600, color:'var(--text-primary)' }}>{r.subject?.name||'—'}</div>
                            <div style={{ fontSize:11, color:'var(--text-xmuted)', fontFamily:'JetBrains Mono,monospace' }}>{r.subject?.code}</div>
                          </td>
                          <td><span className="id-badge">{r.class?.name} – {r.class?.section}</span></td>
                          <td><span style={{ fontSize:12, fontWeight:600, padding:'3px 10px', borderRadius:6, background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.5)', border:'1px solid rgba(255,255,255,0.08)', textTransform:'capitalize', fontFamily:"'DM Sans',sans-serif" }}>{r.examType}</span></td>
                          <td style={{ fontFamily:'JetBrains Mono,monospace', fontWeight:700, fontSize:13, color:'var(--text-primary)' }}>
                            {r.marksObtained} <span style={{ color:'var(--text-xmuted)', fontWeight:400 }}>/ {r.maxMarks}</span>
                          </td>
                          <td>{pct ? <span style={{ fontSize:12, fontWeight:700, color:parseFloat(pct)>=50?'#818CF8':'#F87171', fontFamily:'JetBrains Mono,monospace' }}>{pct}%</span> : '—'}</td>
                          <td><GradeBadge grade={r.grade}/></td>
                          <td style={{ fontSize:12, color:'var(--text-muted)', fontFamily:'JetBrains Mono,monospace' }}>{r.examDate ? new Date(r.examDate).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'2-digit'}) : '—'}</td>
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
          {/* Filters */}
          <div className="section-card" style={{ marginBottom:20 }}>
            <div style={{ padding:'20px 24px' }}>
              <div style={{ display:'flex', flexWrap:'wrap', gap:14, alignItems:'flex-end', marginBottom:18 }}>
                <Sel label="Class" value={anClass} onChange={setAnClass} placeholder="All Classes">
                  {classes.map(c => <option key={c._id} value={c._id}>{c.name} – {c.section}</option>)}
                </Sel>
                <Sel label="Subject" value={anSubject} onChange={setAnSubject} placeholder="All Subjects">
                  {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                </Sel>
                <Sel label="Student" value={anStudent} onChange={setAnStudent} placeholder="All Students">
                  {anClassStudents.map(s => <option key={s._id} value={s._id}>{getName(s)}</option>)}
                </Sel>
                <button className="btn-accent" onClick={fetchAnalytics} style={{ display:'flex', alignItems:'center', gap:7 }}>
                  <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.5"/></svg>
                  Load
                </button>
              </div>

              {/* Period selector */}
              <div>
                <label style={{ display:'block', fontSize:10.5, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.3)', marginBottom:8, fontFamily:"'DM Sans',sans-serif" }}>Time Period</label>
                <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                  {PERIODS.map((p,i) => (
                    <button key={i} onClick={() => setAnPeriod(i)}
                      style={{ padding:'8px 20px', borderRadius:99, fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'DM Sans,sans-serif', transition:'all .15s',
                        border:`1px solid ${anPeriod===i?'rgba(var(--accent-rgb),.4)':'var(--border-mid)'}`,
                        background: anPeriod===i ? 'var(--accent-soft)' : 'var(--bg-overlay)',
                        color:      anPeriod===i ? 'var(--accent-text)' : 'var(--text-muted)' }}>
                      {p.label}
                    </button>
                  ))}
                </div>
                <p style={{ fontSize:11.5, color:'rgba(255,255,255,0.2)', marginTop:8, fontFamily:"'DM Sans',sans-serif" }}>
                  Showing data from <strong style={{ color:'rgba(255,255,255,0.35)' }}>{dateMonthsAgo(PERIODS[anPeriod].months)}</strong> to <strong style={{ color:'rgba(255,255,255,0.35)' }}>{new Date().toISOString().slice(0,10)}</strong>
                </p>
              </div>
            </div>
          </div>

          {/* Summary cards */}
          {anSummary && (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:20 }}>
              {[
                { label:'Total Students', val:anSummary.total,        color:'#93C5FD', bg:'rgba(59,130,246,0.1)',   border:'rgba(59,130,246,0.2)'   },
                { label:'Avg Percentage', val:`${anSummary.avgPct}%`, color:pctColor(anSummary.avgPct), bg:pctBg(anSummary.avgPct), border:pctBorder(anSummary.avgPct) },
                { label:'Above 75%',      val:anSummary.above75,      color:'#6EE7B7', bg:'rgba(16,185,129,0.1)',  border:'rgba(16,185,129,0.2)'  },
                { label:'Below 50%',      val:anSummary.below50,      color:'#FCA5A5', bg:'rgba(239,68,68,0.1)',   border:'rgba(239,68,68,0.2)'   },
              ].map((c,i) => (
                <div key={i} style={{ background:c.bg, border:`1px solid ${c.border}`, borderRadius:'var(--r-lg)', padding:'18px 20px' }}>
                  <div style={{ fontSize:32, fontWeight:800, color:c.color, fontFamily:"'Bricolage Grotesque',sans-serif", letterSpacing:'-.04em', lineHeight:1 }}>{c.val}</div>
                  <div style={{ fontSize:11, fontWeight:600, color:'var(--text-muted)', marginTop:6, textTransform:'uppercase', letterSpacing:'.06em', fontFamily:"'DM Sans',sans-serif" }}>{c.label}</div>
                  <div style={{ fontSize:11, color:'rgba(255,255,255,0.2)', marginTop:4, fontFamily:"'DM Sans',sans-serif" }}>{PERIODS[anPeriod].label}</div>
                </div>
              ))}
            </div>
          )}

          {anLoad ? <div className="section-card"><Spinner/></div>
          : anData.length === 0 ? (
            <div className="section-card"><Empty icon="📊" text="No data for this period" sub="Select a period and click Load"/></div>
          ) : (
            <div className="section-card">
              <div className="toolbar">
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <TrendingUp size={15} color="var(--accent-text)"/>
                  <span style={{ fontSize:13, fontWeight:600, color:'var(--text-secondary)' }}>{anData.length} students · {PERIODS[anPeriod].label}</span>
                </div>
                <span className="result-count">{dateMonthsAgo(PERIODS[anPeriod].months)} → {new Date().toISOString().slice(0,10)}</span>
              </div>
              <div style={{ overflowX:'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ minWidth:200 }}>Student</th>
                      <th>Class</th>
                      <th style={{ textAlign:'center' }}>Exams</th>
                      <th style={{ textAlign:'center' }}>Total Marks</th>
                      <th style={{ textAlign:'center' }}>Grade</th>
                      {allSubjectNames.map(sn => (
                        <th key={sn} style={{ textAlign:'center', minWidth:90, fontSize:10.5 }}>{sn}</th>
                      ))}
                      <th style={{ minWidth:170 }}>Overall %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {anData.map((d,i) => {
                      const name = getName(d.student);
                      const pc   = pctColor(d.pct);
                      return (
                        <tr key={d.student?._id||i}>
                          <td>
                            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                              <Avatar name={name} photo={d.student?.photo} idx={i} size={38}/>
                              <div>
                                <div style={{ fontWeight:700, fontSize:13.5, color:'var(--text-primary)' }}>{name}</div>
                                <div style={{ fontSize:11, color:'var(--text-xmuted)', fontFamily:'JetBrains Mono,monospace' }}>{d.student?.studentId||''}</div>
                              </div>
                            </div>
                          </td>
                          <td><span className="id-badge">{d.student?.className||'—'}</span></td>
                          <td style={{ textAlign:'center', fontWeight:700, color:'var(--text-secondary)' }}>{d.exams.length}</td>
                          <td style={{ textAlign:'center' }}>
                            <span style={{ fontWeight:700, color:'var(--text-primary)', fontFamily:'JetBrains Mono,monospace' }}>{d.totalObtained}</span>
                            <span style={{ color:'var(--text-xmuted)', fontSize:11 }}> / {d.totalMax}</span>
                          </td>
                          <td style={{ textAlign:'center' }}><GradeBadge grade={d.grade}/></td>
                          {allSubjectNames.map(sn => {
                            const sub = d.bySubject[sn];
                            const sp  = sub ? Math.round((sub.obtained/sub.max)*100) : null;
                            return (
                              <td key={sn} style={{ textAlign:'center' }}>
                                {sp != null
                                  ? <span style={{ fontSize:12, fontWeight:700, color:pctColor(sp), background:pctBg(sp), padding:'3px 8px', borderRadius:6, fontFamily:'JetBrains Mono,monospace', border:`1px solid ${pctBorder(sp)}` }}>{sp}%</span>
                                  : <span style={{ color:'var(--text-xmuted)', fontSize:12 }}>—</span>}
                              </td>
                            );
                          })}
                          <td>
                            <div style={{ display:'flex', alignItems:'center', gap:10, minWidth:160 }}>
                              <div style={{ flex:1, height:6, borderRadius:99, background:'var(--bg-overlay)', overflow:'hidden' }}>
                                <div style={{ height:'100%', width:`${d.pct??0}%`, background:pc, borderRadius:99, transition:'width .4s' }}/>
                              </div>
                              <span style={{ fontSize:13, fontWeight:800, color:pc, fontFamily:'JetBrains Mono,monospace', minWidth:44, textAlign:'right' }}>
                                {d.pct!=null?`${d.pct}%`:'—'}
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