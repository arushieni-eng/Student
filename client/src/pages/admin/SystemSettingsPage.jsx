import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { Settings, BookOpen, BarChart3, Bell, Shield, Palette, Clock, CheckCircle, XCircle, Save, RotateCcw, Calendar, School } from 'lucide-react';

const CATEGORIES = [
  { key:'academic',     label:'Academic',      icon:<School size={16}/>,    color:'#818CF8' },
  { key:'grading',      label:'Grading',       icon:<BarChart3 size={16}/>, color:'#34D399' },
  { key:'attendance',   label:'Attendance',    icon:<Clock size={16}/>,     color:'#60A5FA' },
  { key:'notifications',label:'Notifications', icon:<Bell size={16}/>,      color:'#FCD34D' },
  { key:'permissions',  label:'Permissions',   icon:<Shield size={16}/>,    color:'#F472B6' },
  { key:'appearance',   label:'Appearance',    icon:<Palette size={16}/>,   color:'#2DD4BF' },
];

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

export default function SystemSettingsPage() {
  const { reload: reloadContext } = useSettings();
  const safeReload = typeof reloadContext === 'function' ? reloadContext : () => window.location.reload();
  const [settings, setSettings] = useState({});
  const [flat,     setFlat]     = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [msg,      setMsg]      = useState(null);
  const [activeTab,setActiveTab]= useState('academic');
  const [changes,  setChanges]  = useState({}); // key -> new value

  const load = async () => {
    try {
      const r = await api.get('/settings');
      setSettings(r.data.data || {});
      setFlat(r.data.flat || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const getValue = (key) => {
    const shortKey = key.split('.').pop();
    const cat      = key.split('.')[0];
    if (key in changes) return changes[key];
    return settings[cat]?.[shortKey]?.value;
  };

  const setValue = (key, val) => setChanges(p => ({ ...p, [key]: val }));

  const handleSave = async () => {
    if (!Object.keys(changes).length) { setMsg({ ok:false, text:'No changes to save' }); return; }
    setSaving(true); setMsg(null);
    try {
      const res = await api.put('/settings/bulk', { settings: changes });
      if (res.data?.success) {
        setMsg({ ok:true, text:`${Object.keys(changes).length} settings saved! All pages updated instantly.` });
        setChanges({});
        load();        // refresh this page's display
        safeReload();  // push changes to ALL components via context
      } else {
        setMsg({ ok:false, text: res.data?.message || 'Server returned an error' });
      }
    } catch (err) {
      const detail = err.response?.data?.message || err.message || 'Network error — check server is running';
      setMsg({ ok:false, text: `Failed to save: ${detail}` });
      console.error('Settings save error:', err);
    }
    setSaving(false);
  };

  const handleReset = () => { setChanges({}); setMsg(null); };

  const hasChanges = Object.keys(changes).length > 0;

  // Render different input types
  const renderField = (item) => {
    const val = getValue(item.key);
    const changed = item.key in changes;

    const inputStyle = {
      background: changed ? 'rgba(139,92,246,0.08)' : 'rgba(255,255,255,0.05)',
      border: `1px solid ${changed ? 'rgba(139,92,246,0.4)' : 'rgba(255,255,255,0.1)'}`,
      borderRadius: 8, padding: '9px 12px',
      fontFamily: "'DM Sans',sans-serif", fontSize: 13.5, color: '#fff',
      outline: 'none', width: '100%', boxSizing: 'border-box', transition: 'all .2s',
    };

    if (item.type === 'boolean') {
      return (
        <button type="button" onClick={() => setValue(item.key, !val)}
          style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 16px', borderRadius:10, border:`1.5px solid ${val?'rgba(16,185,129,0.4)':'rgba(255,255,255,0.1)'}`, background:val?'rgba(16,185,129,0.1)':'rgba(255,255,255,0.03)', cursor:'pointer', transition:'all .2s', width:'fit-content' }}>
          <div style={{ width:20, height:20, borderRadius:6, border:`2px solid ${val?'#34D399':'rgba(255,255,255,0.3)'}`, background:val?'#34D399':'transparent', display:'flex', alignItems:'center', justifyContent:'center', transition:'all .2s', flexShrink:0 }}>
            {val && <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>}
          </div>
          <span style={{ fontSize:13, fontWeight:600, color:val?'#6EE7B7':'rgba(255,255,255,0.5)', fontFamily:"'DM Sans',sans-serif" }}>{val?'Enabled':'Disabled'}</span>
        </button>
      );
    }

    if (item.type === 'number') {
      return <input type="number" style={inputStyle}
        value={val === undefined || val === null ? '' : val}
        onChange={e => {
          const raw = e.target.value;
          if (raw === '' || raw === '-') { setValue(item.key, raw); return; }
          const n = parseFloat(raw);
          setValue(item.key, isNaN(n) ? raw : n);
        }}
        min={0}/>;
    }

    if (item.type === 'array' && item.key === 'academic.workingDays') {
      return (
        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
          {DAYS.map(day => {
            const selected = (val || []).includes(day);
            return (
              <button key={day} type="button"
                onClick={() => {
                  const current = val || [];
                  setValue(item.key, selected ? current.filter(d=>d!==day) : [...current, day]);
                }}
                style={{ padding:'6px 14px', borderRadius:8, fontSize:12.5, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", transition:'all .15s',
                  border:`1.5px solid ${selected?'rgba(139,92,246,0.4)':'var(--border-soft)'}`,
                  background:selected?'var(--accent-soft)':'var(--bg-overlay)',
                  color:selected?'var(--accent-text)':'var(--text-muted)' }}>
                {day.slice(0,3)}
              </button>
            );
          })}
        </div>
      );
    }

    if (item.type === 'array' && item.key === 'grading.scale') {
      const scale = val || [];
      return (
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'separate', borderSpacing:'0 4px' }}>
            <thead>
              <tr>{['Grade','Min %','Max %','GPA Points','Remark'].map(h=>(
                <th key={h} style={{ fontSize:10, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.25)', padding:'4px 8px', textAlign:'left', fontFamily:"'DM Sans',sans-serif" }}>{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {scale.map((g, i) => (
                <tr key={i}>
                  {['grade','min','max','points','remark'].map(field => (
                    <td key={field} style={{ padding:'3px 4px' }}>
                      <input
                        style={{ ...inputStyle, padding:'6px 8px', fontSize:12 }}
                        value={g[field] ?? ''}
                        type={['min','max','points'].includes(field)?'number':'text'}
                        step={field==='points'?'0.1':'1'}
                        onChange={e => {
                          const newScale = scale.map((row, ri) => ri===i ? {...row, [field]: field==='grade'||field==='remark' ? e.target.value : parseFloat(e.target.value)} : row);
                          setValue(item.key, newScale);
                        }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // String with select options
    if (item.key === 'grading.system') {
      return (
        <select style={{ ...inputStyle, cursor:'pointer' }} value={val||''} onChange={e=>setValue(item.key, e.target.value)}>
          <option value="percentage">Percentage (%)</option>
          <option value="gpa">GPA (4.0 Scale)</option>
          <option value="both">Both</option>
        </select>
      );
    }

    if (item.key === 'attendance.countLateAs') {
      return (
        <select style={{ ...inputStyle, cursor:'pointer' }} value={val||''} onChange={e=>setValue(item.key, e.target.value)}>
          <option value="present">Present</option>
          <option value="absent">Absent</option>
        </select>
      );
    }

    if (item.key === 'appearance.primaryColor') {
      return (
        <div style={{ display:'flex', gap:8 }}>
          {[['purple','#8B5CF6'],['green','#10B981'],['blue','#3B82F6'],['amber','#F59E0B'],['rose','#F43F5E']].map(([name,color])=>(
            <button key={name} type="button" onClick={()=>setValue(item.key,name)}
              style={{ width:36, height:36, borderRadius:10, background:color, border:`3px solid ${val===name?'#fff':'transparent'}`, cursor:'pointer', transition:'all .15s', boxShadow:val===name?`0 0 0 2px ${color}`:'none' }}
              title={name}/>
          ))}
        </div>
      );
    }

    if (item.type === 'string' && item.key.includes('Date')) {
      return <input type="date" style={inputStyle} value={val||''} onChange={e=>setValue(item.key,e.target.value)}/>;
    }

    return <input type="text" style={inputStyle} value={val||''} onChange={e=>setValue(item.key,e.target.value)} placeholder={item.description}/>;
  };

  const activeCat = CATEGORIES.find(c=>c.key===activeTab);
  const catItems  = flat.filter(s=>s.category===activeTab);

  if (loading) return (
    <div style={{ display:'flex', justifyContent:'center', padding:'80px 0' }}>
      <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinecap="round" style={{ animation:'spin 0.8s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <div className="page-breadcrumb" style={{ display:'flex', alignItems:'center', gap:6 }}>
            <Settings size={14}/> Admin · System Settings
          </div>
          <h1 className="page-title">System Settings</h1>
          <p className="page-subtitle">Configure academic session, grading, permissions and more</p>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          {hasChanges && (
            <button onClick={handleReset} className="btn-secondary" style={{ display:'flex', alignItems:'center', gap:7 }}>
              <RotateCcw size={14}/> Reset
            </button>
          )}
          <button onClick={handleSave} className="btn-accent" disabled={saving} style={{ display:'flex', alignItems:'center', gap:8 }}>
            {saving
              ? <><svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" style={{ animation:'spin .7s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Saving…</>
              : <><Save size={14}/>{hasChanges?`Save ${Object.keys(changes).length} Changes`:'Save Changes'}</>}
          </button>
        </div>
      </div>

      {/* Message */}
      {msg && (
        <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 16px', borderRadius:12, marginBottom:20, fontSize:13.5, fontWeight:500,
          background:msg.ok?'var(--green-soft)':'var(--red-soft)',
          color:msg.ok?'var(--green-text)':'var(--red-text)',
          border:`1px solid ${msg.ok?'rgba(16,185,129,.25)':'rgba(239,68,68,.25)'}` }}>
          {msg.ok?<CheckCircle size={16}/>:<XCircle size={16}/>} {msg.text}
        </div>
      )}

      {/* Unsaved changes banner */}
      {hasChanges && (
        <div style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 16px', borderRadius:10, marginBottom:16, fontSize:13, fontWeight:600, background:'rgba(139,92,246,0.08)', border:'1px solid rgba(139,92,246,0.25)', color:'var(--accent-text)' }}>
          <Settings size={14}/>
          {Object.keys(changes).length} unsaved change{Object.keys(changes).length!==1?'s':''} — click Save to apply
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'220px 1fr', gap:20, alignItems:'start' }}>

        {/* Category sidebar */}
        <div className="section-card" style={{ padding:'12px' }}>
          {CATEGORIES.map(cat => (
            <button key={cat.key} onClick={()=>setActiveTab(cat.key)}
              style={{ width:'100%', display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:10, border:'none', cursor:'pointer', transition:'all .15s', marginBottom:4, textAlign:'left',
                background: activeTab===cat.key?`rgba(${cat.color.replace('#','').match(/.{2}/g).map(x=>parseInt(x,16)).join(',')},0.1)`:'transparent',
                boxShadow: activeTab===cat.key?`inset 0 0 0 1px ${cat.color}40`:'none' }}>
              <div style={{ width:32, height:32, borderRadius:9, background:`${cat.color}18`, border:`1px solid ${cat.color}30`, display:'flex', alignItems:'center', justifyContent:'center', color:cat.color, flexShrink:0 }}>
                {cat.icon}
              </div>
              <div>
                <div style={{ fontSize:13, fontWeight:600, color:activeTab===cat.key?'rgba(255,255,255,0.9)':'rgba(255,255,255,0.55)', fontFamily:"'DM Sans',sans-serif" }}>{cat.label}</div>
                <div style={{ fontSize:10.5, color:'rgba(255,255,255,0.2)', fontFamily:"'DM Sans',sans-serif" }}>
                  {flat.filter(s=>s.category===cat.key).length} settings
                </div>
              </div>
              {/* Dot if has changes */}
              {flat.filter(s=>s.category===cat.key).some(s=>s.key in changes) && (
                <div style={{ marginLeft:'auto', width:7, height:7, borderRadius:'50%', background:'var(--accent)', flexShrink:0 }}/>
              )}
            </button>
          ))}
        </div>

        {/* Settings panel */}
        <div>
          <div className="section-card" style={{ padding:'24px' }}>
            {/* Category header */}
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:24, paddingBottom:16, borderBottom:'1px solid var(--border-soft)' }}>
              <div style={{ width:40, height:40, borderRadius:11, background:`${activeCat?.color}18`, border:`1px solid ${activeCat?.color}30`, display:'flex', alignItems:'center', justifyContent:'center', color:activeCat?.color }}>
                {activeCat?.icon}
              </div>
              <div>
                <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:17, color:'var(--text-primary)' }}>{activeCat?.label} Settings</div>
                <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:2, fontFamily:"'DM Sans',sans-serif" }}>{catItems.length} configurable settings</div>
              </div>
            </div>

            {/* Settings fields */}
            <div style={{ display:'flex', flexDirection:'column', gap:22 }}>
              {catItems.map(item => (
                <div key={item.key} style={{ display:'grid', gridTemplateColumns:'1fr 1.5fr', gap:20, alignItems:'start', paddingBottom:20, borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                  <div>
                    <div style={{ fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:13.5, color:'rgba(255,255,255,0.85)', marginBottom:4, display:'flex', alignItems:'center', gap:8 }}>
                      {item.label}
                      {item.key in changes && <span style={{ fontSize:9, fontWeight:700, padding:'2px 6px', borderRadius:4, background:'var(--accent-soft)', color:'var(--accent-text)', fontFamily:"'DM Sans',sans-serif" }}>CHANGED</span>}
                    </div>
                    {item.description && (
                      <div style={{ fontSize:12, color:'rgba(255,255,255,0.3)', lineHeight:1.5, fontFamily:"'DM Sans',sans-serif" }}>{item.description}</div>
                    )}
                    <div style={{ fontSize:10.5, color:'rgba(255,255,255,0.15)', marginTop:4, fontFamily:"'JetBrains Mono',monospace" }}>{item.key}</div>
                  </div>
                  <div>{renderField(item)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Impact notice */}
          <div style={{ marginTop:14, padding:'12px 16px', borderRadius:12, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', display:'flex', gap:10, alignItems:'flex-start' }}>
            <CheckCircle size={14} color="#6EE7B7" style={{ flexShrink:0, marginTop:1 }}/>
            <div style={{ fontSize:12, color:'rgba(255,255,255,0.35)', fontFamily:"'DM Sans',sans-serif", lineHeight:1.6 }}>
              <strong style={{ color:'rgba(255,255,255,0.5)' }}>Live sync:</strong> Changes saved here are instantly reflected across all Teacher and Student dashboards — no restart required.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}