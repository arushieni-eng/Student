import { useEffect, useState } from 'react';
import api from '../../services/api';
import { BarChart3, BookOpen, TrendingUp, Filter } from 'lucide-react';

const pctColor  = p => p>=75?'#34D399':p>=50?'#FCD34D':'#F87171';
const pctBg     = p => p>=75?'rgba(52,211,153,0.1)':p>=50?'rgba(252,211,77,0.1)':'rgba(239,68,68,0.1)';
const pctBorder = p => p>=75?'rgba(52,211,153,0.25)':p>=50?'rgba(252,211,77,0.25)':'rgba(239,68,68,0.25)';

const gradeColor = { 'A+':'#34D399','A':'#34D399','B+':'#6EE7B7','B':'#93C5FD','C+':'#FCD34D','C':'#FCD34D','D':'#FDBA74','F':'#F87171' };

export default function StudentMarksPage() {
  const [marks,   setMarks]   = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('all');

  useEffect(() => {
    api.get('/marks/my')
      .then(r => { setMarks(r.data.data||[]); setSummary(r.data.summary||{}); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const types    = ['all', ...new Set(marks.map(m=>m.examType))];
  const filtered = filter==='all' ? marks : marks.filter(m=>m.examType===filter);

  // Group by subject
  const bySubject = filtered.reduce((acc,m) => {
    const sub = m.subject?.name||'Unknown';
    if (!acc[sub]) acc[sub] = [];
    acc[sub].push(m);
    return acc;
  }, {});

  const Card = ({ children, style }) => (
    <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, ...style }}>{children}</div>
  );

  if (loading) return (
    <div className="spinner-wrap">
      <div className="spinner" style={{ borderTopColor:'#818CF8' }}/>
      <p style={{ fontSize:13, color:'var(--text-muted)' }}>Loading marks…</p>
    </div>
  );

  const pct = parseFloat(summary.percentage||0);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
      <div className="page-header">
        <div>
          <div className="page-breadcrumb" style={{ display:'flex', alignItems:'center', gap:6 }}><BarChart3 size={14}/> Student · My Marks</div>
          <h1 className="page-title">My Marks</h1>
          <p className="page-subtitle">Academic performance across all subjects</p>
        </div>
      </div>

      {/* Summary cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))', gap:14 }}>
        {[
          { label:'Overall Score', val:`${pct}%`, color:pctColor(pct), bg:pctBg(pct), border:pctBorder(pct) },
          { label:'Exams Taken',   val:marks.length, color:'#818CF8', bg:'rgba(129,140,248,0.1)', border:'rgba(129,140,248,0.2)' },
          { label:'Total Obtained',val:summary.totalObtained||0, color:'#34D399', bg:'rgba(52,211,153,0.1)', border:'rgba(52,211,153,0.2)' },
          { label:'Total Marks',   val:summary.totalMax||0, color:'rgba(255,255,255,0.5)', bg:'rgba(255,255,255,0.04)', border:'rgba(255,255,255,0.08)' },
        ].map((s,i) => (
          <div key={i} style={{ padding:'16px 18px', borderRadius:16, background:s.bg, border:`1px solid ${s.border}` }}>
            <div style={{ fontSize:24, fontWeight:800, color:s.color, fontFamily:"'Bricolage Grotesque',sans-serif", letterSpacing:'-.04em', lineHeight:1 }}>{s.val}</div>
            <div style={{ fontSize:10.5, fontWeight:600, color:'var(--text-muted)', marginTop:5, textTransform:'uppercase', letterSpacing:'.06em', fontFamily:"'DM Sans',sans-serif" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
        {types.map(t => (
          <button key={t} onClick={()=>setFilter(t)}
            style={{ padding:'7px 16px', borderRadius:8, fontSize:12.5, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", transition:'all .15s', textTransform:'capitalize',
              border:`1px solid ${filter===t?'rgba(129,140,248,0.4)':'var(--border-mid)'}`,
              background:filter===t?'rgba(129,140,248,0.1)':'var(--bg-overlay)',
              color:filter===t?'#818CF8':'var(--text-muted)' }}>
            {t==='all'?'All Exams':t}
          </button>
        ))}
      </div>

      {/* Marks by subject */}
      {Object.keys(bySubject).length===0 ? (
        <Card style={{ padding:'56px 20px', textAlign:'center' }}>
          <BarChart3 size={44} color="var(--border-mid)" style={{ margin:'0 auto 14px', display:'block' }}/>
          <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'var(--text-muted)' }}>No marks recorded yet</p>
        </Card>
      ) : Object.entries(bySubject).map(([subject, items]) => {
        const subObt = items.reduce((s,m)=>s+m.marksObtained,0);
        const subMax = items.reduce((s,m)=>s+m.maxMarks,0);
        const subPct = subMax>0?Math.round((subObt/subMax)*100):0;
        return (
          <div key={subject}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
              <div style={{ width:32, height:32, borderRadius:9, background:`${pctColor(subPct)}18`, border:`1px solid ${pctColor(subPct)}30`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'JetBrains Mono',monospace", fontWeight:700, fontSize:10, color:pctColor(subPct) }}>
                {subject.slice(0,3).toUpperCase()}
              </div>
              <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, color:'var(--text-primary)' }}>{subject}</div>
              <div style={{ flex:1, height:4, borderRadius:99, background:'rgba(255,255,255,0.06)', overflow:'hidden', maxWidth:200 }}>
                <div style={{ height:'100%', width:`${subPct}%`, background:pctColor(subPct), borderRadius:99 }}/>
              </div>
              <span style={{ fontSize:12, fontWeight:800, color:pctColor(subPct), fontFamily:"'JetBrains Mono',monospace" }}>{subPct}%</span>
              <span style={{ fontSize:11, color:'rgba(255,255,255,0.3)', fontFamily:"'JetBrains Mono',monospace" }}>{subObt}/{subMax}</span>
            </div>
            <Card>
              <div style={{ overflowX:'auto' }}>
                <table className="data-table">
                  <thead><tr>{['Exam Type','Marks','Max','Percentage','Grade','Date'].map(h=><th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {items.map((m,i) => {
                      const mp = m.maxMarks>0?Math.round((m.marksObtained/m.maxMarks)*100):0;
                      const gc = gradeColor[m.grade]||'rgba(255,255,255,0.5)';
                      return (
                        <tr key={i}>
                          <td style={{ textTransform:'capitalize', fontWeight:600 }}>{m.examType}</td>
                          <td style={{ fontFamily:"'JetBrains Mono',monospace", fontWeight:700, color:'var(--text-primary)' }}>{m.marksObtained}</td>
                          <td style={{ fontFamily:"'JetBrains Mono',monospace", color:'var(--text-muted)' }}>{m.maxMarks}</td>
                          <td>
                            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                              <div style={{ width:60, height:5, borderRadius:99, background:'rgba(255,255,255,0.06)', overflow:'hidden' }}>
                                <div style={{ height:'100%', width:`${mp}%`, background:pctColor(mp) }}/>
                              </div>
                              <span style={{ fontSize:12, fontWeight:700, color:pctColor(mp), fontFamily:"'JetBrains Mono',monospace" }}>{mp}%</span>
                            </div>
                          </td>
                          <td>
                            <span style={{ fontSize:12, fontWeight:800, padding:'3px 10px', borderRadius:7, background:`${gc}18`, color:gc, border:`1px solid ${gc}30`, fontFamily:"'JetBrains Mono',monospace" }}>
                              {m.grade||'—'}
                            </span>
                          </td>
                          <td style={{ fontSize:12, color:'var(--text-muted)', fontFamily:"'JetBrains Mono',monospace" }}>
                            {m.examDate?new Date(m.examDate).toLocaleDateString('en-IN',{day:'2-digit',month:'short'}):'—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        );
      })}
    </div>
  );
}