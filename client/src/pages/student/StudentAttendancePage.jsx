import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { Calendar, CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';

const STATUS = {
  present: { color:'#34D399', bg:'rgba(52,211,153,0.12)', border:'rgba(52,211,153,0.3)', icon:<CheckCircle size={13}/>, label:'Present' },
  absent:  { color:'#F87171', bg:'rgba(239,68,68,0.12)',  border:'rgba(239,68,68,0.3)',  icon:<XCircle size={13}/>,    label:'Absent'  },
  late:    { color:'#FCD34D', bg:'rgba(252,211,77,0.12)', border:'rgba(252,211,77,0.3)', icon:<Clock size={13}/>,      label:'Late'    },
};

export default function StudentAttendancePage() {
  const { passingPct } = useSettings();
  const pctColor = p => p >= passingPct ? '#34D399' : p >= (passingPct * 0.67) ? '#FCD34D' : '#F87171';

  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/attendance/my')
      .then(r => { setRecords(r.data.data||[]); setSummary(r.data.summary||{}); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const pct    = parseFloat(summary.percentage||0);
  const isGood = pct >= passingPct;

  // Group by month
  const byMonth = records.reduce((acc,r) => {
    const key = new Date(r.date).toLocaleDateString('en-IN',{month:'long',year:'numeric'});
    if (!acc[key]) acc[key] = [];
    acc[key].push(r);
    return acc;
  }, {});

  const Card = ({ children, style }) => (
    <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, ...style }}>{children}</div>
  );

  if (loading) return (
    <div className="spinner-wrap">
      <div className="spinner" style={{ borderTopColor:'#34D399' }}/>
      <p style={{ fontSize:13, color:'var(--text-muted)' }}>Loading attendance…</p>
    </div>
  );

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
      <div className="page-header">
        <div>
          <div className="page-breadcrumb" style={{ display:'flex', alignItems:'center', gap:6 }}><Calendar size={14}/> Student · Attendance</div>
          <h1 className="page-title">My Attendance</h1>
          <p className="page-subtitle">Track your attendance record and history</p>
        </div>
      </div>

      {/* Summary */}
      <div style={{ display:'grid', gridTemplateColumns:'auto 1fr', gap:20 }}>
        {/* Ring */}
        <Card style={{ padding:'24px', display:'flex', flexDirection:'column', alignItems:'center', gap:14, minWidth:180 }}>
          <div style={{ position:'relative', width:120, height:120 }}>
            <svg width="120" height="120" viewBox="0 0 120 120" style={{ transform:'rotate(-90deg)' }}>
              <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12"/>
              <circle cx="60" cy="60" r="50" fill="none" stroke={pctColor(pct)} strokeWidth="12"
                strokeDasharray={`${pct*3.1416} 314.16`} strokeLinecap="round"
                style={{ filter:`drop-shadow(0 0 8px ${pctColor(pct)}80)`, transition:'stroke-dasharray .8s ease' }}/>
            </svg>
            <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
              <span style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:22, color:pctColor(pct) }}>{pct}%</span>
              <span style={{ fontSize:9, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif", fontWeight:700, letterSpacing:'.08em' }}>ATTENDANCE</span>
            </div>
          </div>
          <div style={{ display:'flex', gap:6 }}>
            {[{l:'Min',v:`${passingPct}%`,c:'#FCD34D'},{l:'Your',v:`${pct}%`,c:pctColor(pct)}].map((s,i)=>(
              <div key={i} style={{ textAlign:'center', padding:'6px 12px', borderRadius:8, background:`${s.c}10`, border:`1px solid ${s.c}25` }}>
                <div style={{ fontSize:12, fontWeight:800, color:s.c, fontFamily:"'JetBrains Mono',monospace" }}>{s.v}</div>
                <div style={{ fontSize:9.5, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Stats + warning */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {!isGood && (
            <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 16px', borderRadius:14, background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)' }}>
              <AlertTriangle size={18} color="#F87171"/>
              <div>
                <div style={{ fontSize:13.5, fontWeight:700, color:'#FCA5A5', fontFamily:"'Bricolage Grotesque',sans-serif" }}>Attendance below {passingPct}%</div>
                <div style={{ fontSize:12, color:'rgba(255,255,255,0.4)', fontFamily:"'DM Sans',sans-serif", marginTop:2 }}>You need to attend more classes to meet the minimum requirement.</div>
              </div>
            </div>
          )}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(120px,1fr))', gap:12, flex:1 }}>
            {[
              { label:'Total Days',  val:summary.total||0,   color:'rgba(255,255,255,0.5)', bg:'rgba(255,255,255,0.04)', border:'rgba(255,255,255,0.08)' },
              { label:'Present',     val:summary.present||0, color:'#34D399', bg:'rgba(52,211,153,0.1)', border:'rgba(52,211,153,0.2)' },
              { label:'Absent',      val:summary.absent||0,  color:'#F87171', bg:'rgba(239,68,68,0.1)',  border:'rgba(239,68,68,0.2)'  },
              { label:'Late',        val:summary.late||0,    color:'#FCD34D', bg:'rgba(252,211,77,0.1)', border:'rgba(252,211,77,0.2)' },
            ].map((s,i)=>(
              <div key={i} style={{ padding:'14px 16px', borderRadius:14, background:s.bg, border:`1px solid ${s.border}` }}>
                <div style={{ fontSize:26, fontWeight:800, color:s.color, fontFamily:"'Bricolage Grotesque',sans-serif", letterSpacing:'-.04em', lineHeight:1 }}>{s.val}</div>
                <div style={{ fontSize:10.5, fontWeight:600, color:'var(--text-muted)', marginTop:5, textTransform:'uppercase', letterSpacing:'.06em', fontFamily:"'DM Sans',sans-serif" }}>{s.label}</div>
              </div>
            ))}
          </div>
          {/* Progress bar */}
          <Card style={{ padding:'14px 18px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
              <span style={{ fontSize:12, color:'rgba(255,255,255,0.4)', fontFamily:"'DM Sans',sans-serif" }}>Progress toward 100%</span>
              <span style={{ fontSize:13, fontWeight:700, color:pctColor(pct), fontFamily:"'JetBrains Mono',monospace" }}>{pct}%</span>
            </div>
            <div style={{ height:8, borderRadius:99, background:'rgba(255,255,255,0.06)', overflow:'hidden', position:'relative' }}>
              <div style={{ height:'100%', width:`${pct}%`, background:pctColor(pct), borderRadius:99, transition:'width .8s ease' }}/>
              <div style={{ position:'absolute', top:0, left:`${passingPct}%`, width:2, height:'100%', background:'rgba(252,211,77,0.6)' }}/>
            </div>
            <div style={{ fontSize:10.5, color:'rgba(252,211,77,0.5)', marginTop:5, fontFamily:"'DM Sans',sans-serif" }}>⬆ {passingPct}% minimum required</div>
          </Card>
        </div>
      </div>

      {/* Monthly breakdown */}
      {Object.keys(byMonth).length === 0 ? (
        <Card style={{ padding:'56px 20px', textAlign:'center' }}>
          <Calendar size={44} color="var(--border-mid)" style={{ margin:'0 auto 14px', display:'block' }}/>
          <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:700, color:'var(--text-muted)' }}>No attendance records yet</p>
        </Card>
      ) : Object.entries(byMonth).map(([month, recs]) => {
        const mPresent = recs.filter(r=>r.status==='present'||r.status==='late').length;
        const mPct     = Math.round((mPresent/recs.length)*100);
        return (
          <div key={month}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
              <span style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:14, color:'var(--text-primary)' }}>{month}</span>
              <span style={{ fontSize:11, fontWeight:700, padding:'2px 9px', borderRadius:6, background:pctBg(mPct), color:pctColor(mPct), border:`1px solid ${pctColor(mPct)}30`, fontFamily:"'JetBrains Mono',monospace" }}>{mPct}%</span>
              <span style={{ fontSize:11, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif" }}>{recs.length} days</span>
            </div>
            <Card>
              <div style={{ padding:'16px 20px', display:'flex', flexWrap:'wrap', gap:8 }}>
                {recs.map((r,i) => {
                  const s = STATUS[r.status]||STATUS.absent;
                  return (
                    <div key={i} title={`${new Date(r.date).toLocaleDateString('en-IN')} — ${s.label}`}
                      style={{ width:40, height:40, borderRadius:10, background:s.bg, border:`1px solid ${s.border}`, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:2, cursor:'default', transition:'transform .15s' }}
                      onMouseEnter={e=>e.currentTarget.style.transform='scale(1.1)'}
                      onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}>
                      <div style={{ color:s.color }}>{s.icon}</div>
                      <div style={{ fontSize:8.5, fontWeight:700, color:s.color, fontFamily:"'JetBrains Mono',monospace" }}>
                        {new Date(r.date).getDate()}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        );
      })}
    </div>
  );
}

function pctBg(p, min=75) { return p>=min?'rgba(52,211,153,0.1)':p>=(min*0.67)?'rgba(252,211,77,0.1)':'rgba(239,68,68,0.1)'; }