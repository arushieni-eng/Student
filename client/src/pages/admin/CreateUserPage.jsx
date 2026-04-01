import { useState, useCallback, useEffect } from "react";
import api from "../../services/api";
import {
  GraduationCap, BookOpen, Shield, User, Lock, Eye, EyeOff,
  CheckCircle, AlertTriangle, Search, Copy, Trash2, Users, Key,
  Mail, Calendar, UserCheck, RefreshCw, Database, Loader2
} from "lucide-react";

const avatarGrads = [
  { bg:'linear-gradient(135deg,#4F46E5,#818CF8)', shadow:'rgba(79,70,229,0.5)',  ring:'rgba(129,140,248,0.3)' },
  { bg:'linear-gradient(135deg,#059669,#34D399)', shadow:'rgba(5,150,105,0.5)',  ring:'rgba(52,211,153,0.3)'  },
  { bg:'linear-gradient(135deg,#D97706,#FCD34D)', shadow:'rgba(217,119,6,0.5)',  ring:'rgba(252,211,77,0.3)'  },
  { bg:'linear-gradient(135deg,#DB2777,#F472B6)', shadow:'rgba(219,39,119,0.5)', ring:'rgba(244,114,182,0.3)' },
  { bg:'linear-gradient(135deg,#2563EB,#60A5FA)', shadow:'rgba(37,99,235,0.5)',  ring:'rgba(96,165,250,0.3)'  },
  { bg:'linear-gradient(135deg,#7C3AED,#A78BFA)', shadow:'rgba(124,58,237,0.5)', ring:'rgba(167,139,250,0.3)' },
];

const ROLES = [
  { v:"student", l:"Student", icon:<GraduationCap size={20}/>, desc:"View classes, grades & attendance", accent:'#f59e0b', bg:'rgba(245,158,11,0.1)', border:'rgba(245,158,11,0.25)', glow:'rgba(245,158,11,0.15)' },
  { v:"teacher", l:"Teacher", icon:<BookOpen size={20}/>,      desc:"Manage classes, marks & students", accent:'#3b82f6', bg:'rgba(59,130,246,0.1)',  border:'rgba(59,130,246,0.25)',  glow:'rgba(59,130,246,0.15)' },
  { v:"admin",   l:"Admin",   icon:<Shield size={20}/>,        desc:"Full access to all modules",       accent:'#8b5cf6', bg:'rgba(139,92,246,0.1)', border:'rgba(139,92,246,0.25)', glow:'rgba(139,92,246,0.15)' },
];

const ROLE_TABS = [
  { v:'admin',   l:'Admins',   icon:<Shield size={14}/>,        accent:'#A78BFA', bg:'rgba(139,92,246,0.12)', border:'rgba(139,92,246,0.35)', count_bg:'rgba(139,92,246,0.2)'  },
  { v:'teacher', l:'Teachers', icon:<BookOpen size={14}/>,      accent:'#60A5FA', bg:'rgba(59,130,246,0.12)',  border:'rgba(59,130,246,0.35)',  count_bg:'rgba(59,130,246,0.2)'  },
  { v:'student', l:'Students', icon:<GraduationCap size={14}/>, accent:'#FCD34D', bg:'rgba(245,158,11,0.12)',  border:'rgba(245,158,11,0.35)',  count_bg:'rgba(245,158,11,0.2)'  },
];

const defaultForm = { name:"", email:"", password:"", role:"student" };
const getAv   = name => avatarGrads[Math.abs((name||'?').charCodeAt(0)) % avatarGrads.length];
const getInit = name => (name||'?').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();

export default function CreateUserPage() {
  const [form, setForm]         = useState(defaultForm);
  const [errors, setErrors]     = useState({});
  const [saving, setSaving]     = useState(false);
  const [success, setSuccess]   = useState(null);
  const [showPass, setShowPass] = useState(false);

  // DB-backed credentials
  const [creds, setCreds]       = useState([]);
  const [credsLoading, setCredsLoading] = useState(true);
  const [credTab, setCredTab]   = useState('student');
  const [search, setSearch]     = useState('');
  const [copied, setCopied]     = useState('');
  const [revealId, setRevealId] = useState(null);
  const [deleting, setDeleting] = useState(null);

  // Load all users from DB
  const loadCreds = async () => {
    setCredsLoading(true);
    try {
      const r = await api.get('/auth/users');
      setCreds(r.data.data || []);
    } catch {}
    setCredsLoading(false);
  };

  useEffect(() => { loadCreds(); }, []);

  const handleChange = useCallback((field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setErrors(prev => { if (!prev[field]) return prev; const n={...prev}; delete n[field]; return n; });
  }, []);

  const validate = () => {
    const e = {};
    if (!form.name.trim())    e.name = "Full name is required";
    if (!form.email.trim())   e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
    if (!form.password.trim()) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Minimum 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await api.post("/auth/register", form);
      setSuccess({ name: form.name, email: form.email, role: form.role });
      setCredTab(form.role);
      setForm(defaultForm);
      setErrors({});
      await loadCreds(); // refresh from DB
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || "Failed to create user. Try again." });
    }
    setSaving(false);
  };

  const deleteCred = async (id) => {
    if (!window.confirm('Delete this user and their account permanently?')) return;
    setDeleting(id);
    try {
      await api.delete(`/auth/users/${id}`);
      await loadCreds();
      if (revealId === id) setRevealId(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
    setDeleting(null);
  };

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key); setTimeout(() => setCopied(''), 1800);
    });
  };

  const copyAllCreds = (c) => {
    const text = `Name: ${c.name}\nEmail: ${c.email}\nPassword: ${c.plainPassword||'(not stored)'}\nRole: ${c.role}`;
    copyText(text, c._id + 'all');
  };

  const selectedRole  = ROLES.find(r => r.v === form.role);
  const previewAv     = getAv(form.name);
  const previewInit   = getInit(form.name);
  const pwLen         = form.password.length;
  const pwStrength    = pwLen === 0 ? 0 : pwLen < 6 ? 1 : pwLen < 10 ? 2 : 3;
  const pwColors      = ['transparent','#ef4444','#f59e0b','#10b981'];
  const pwLabels      = ['','Weak','Medium','Strong'];

  const tabCreds = creds.filter(c =>
    c.role === credTab &&
    (!search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()))
  );

  const tabCounts = {
    admin:   creds.filter(c => c.role === 'admin').length,
    teacher: creds.filter(c => c.role === 'teacher').length,
    student: creds.filter(c => c.role === 'student').length,
  };

  return (
    <div style={{ fontFamily:"'DM Sans',sans-serif" }}>
      {/* Header */}
      <div style={{ marginBottom:28 }}>
        <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:11, fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', color:'rgba(255,255,255,0.35)', marginBottom:6 }}>
          <Shield size={13}/> Admin · Users
        </div>
        <h1 style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:28, fontWeight:800, color:'rgba(255,255,255,0.93)', letterSpacing:'-0.03em', margin:0 }}>Create New User</h1>
        <p style={{ fontSize:13, color:'rgba(255,255,255,0.35)', marginTop:4, margin:0 }}>Register a student, teacher, or admin account</p>
      </div>

      {/* Success banner */}
      {success && (
        <div style={{ display:'flex', alignItems:'flex-start', gap:16, padding:'18px 22px', borderRadius:16, marginBottom:22, background:'rgba(16,185,129,0.08)', border:'1px solid rgba(16,185,129,0.2)' }}>
          <div style={{ width:46, height:46, borderRadius:13, background:'rgba(16,185,129,0.15)', border:'1px solid rgba(16,185,129,0.25)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <CheckCircle size={22} color="#10B981"/>
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:15, color:'#6EE7B7', marginBottom:4 }}>User Created & Saved to Database!</div>
            <div style={{ fontSize:13, color:'rgba(110,231,183,0.7)' }}>
              <strong style={{ color:'#6EE7B7' }}>{success.name}</strong> ({success.email}) registered as <strong style={{ color:'#6EE7B7', textTransform:'capitalize' }}>{success.role}</strong>. Credentials saved in DB ↓
            </div>
          </div>
          <button onClick={() => setSuccess(null)} style={{ background:'none', border:'none', cursor:'pointer', color:'rgba(110,231,183,0.4)', fontSize:18, lineHeight:1, padding:0, flexShrink:0 }}>✕</button>
        </div>
      )}

      {errors.submit && (
        <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 16px', borderRadius:12, marginBottom:20, background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', fontSize:13, fontWeight:600, color:'#FCA5A5' }}>
          <AlertTriangle size={15}/>{errors.submit}
        </div>
      )}

      {/* Form + Preview */}
      <form onSubmit={handleSubmit} noValidate>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:20, alignItems:'start' }}>

          {/* Left */}
          <div style={{ display:'flex', flexDirection:'column', gap:18 }}>

            {/* Account details */}
            <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:20, padding:24 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20, fontSize:12, fontWeight:700, letterSpacing:'0.07em', textTransform:'uppercase', color:'rgba(255,255,255,0.35)' }}>
                <User size={14}/> Account Details
              </div>
              {form.name && (
                <div style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 14px', marginBottom:16, borderRadius:12, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)' }}>
                  <div style={{ width:40, height:40, borderRadius:11, background:previewAv.bg, boxShadow:'0 4px 14px '+previewAv.shadow, border:'1.5px solid '+previewAv.ring, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:15, color:'#fff', flexShrink:0 }}>
                    {previewInit}
                  </div>
                  <div>
                    <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:14, color:'rgba(255,255,255,0.9)' }}>{form.name}</div>
                    <div style={{ fontSize:11.5, color:'rgba(255,255,255,0.3)', marginTop:2 }}>{form.email || 'No email yet'} · {selectedRole?.l}</div>
                  </div>
                </div>
              )}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <div>
                  <label style={{ display:'block', fontSize:10.5, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.3)', marginBottom:6 }}>Full Name <span style={{ color:'#f87171' }}>*</span></label>
                  <input style={{ width:'100%', background:'rgba(255,255,255,0.05)', border:'1px solid '+(errors.name?'rgba(239,68,68,0.5)':'rgba(255,255,255,0.1)'), borderRadius:10, padding:'10px 13px', fontFamily:"'DM Sans',sans-serif", fontSize:13.5, color:'rgba(255,255,255,0.88)', outline:'none', boxSizing:'border-box' }}
                    placeholder="e.g. Jane Smith" value={form.name} onChange={e => handleChange("name", e.target.value)}/>
                  {errors.name && <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:11.5, color:'#FCA5A5', marginTop:5 }}><AlertTriangle size={11}/>{errors.name}</div>}
                </div>
                <div>
                  <label style={{ display:'block', fontSize:10.5, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.3)', marginBottom:6 }}>Email Address <span style={{ color:'#f87171' }}>*</span></label>
                  <input type="email" style={{ width:'100%', background:'rgba(255,255,255,0.05)', border:'1px solid '+(errors.email?'rgba(239,68,68,0.5)':'rgba(255,255,255,0.1)'), borderRadius:10, padding:'10px 13px', fontFamily:"'DM Sans',sans-serif", fontSize:13.5, color:'rgba(255,255,255,0.88)', outline:'none', boxSizing:'border-box' }}
                    placeholder="jane@school.com" value={form.email} onChange={e => handleChange("email", e.target.value)}/>
                  {errors.email && <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:11.5, color:'#FCA5A5', marginTop:5 }}><AlertTriangle size={11}/>{errors.email}</div>}
                </div>
                <div style={{ gridColumn:'span 2' }}>
                  <label style={{ display:'block', fontSize:10.5, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.3)', marginBottom:6 }}>Password <span style={{ color:'#f87171' }}>*</span></label>
                  <div style={{ position:'relative' }}>
                    <input type={showPass ? "text" : "password"} style={{ width:'100%', background:'rgba(255,255,255,0.05)', border:'1px solid '+(errors.password?'rgba(239,68,68,0.5)':'rgba(255,255,255,0.1)'), borderRadius:10, padding:'10px 48px 10px 13px', fontFamily:"'DM Sans',sans-serif", fontSize:13.5, color:'rgba(255,255,255,0.88)', outline:'none', boxSizing:'border-box' }}
                      placeholder="Min. 6 characters" value={form.password} onChange={e => handleChange("password", e.target.value)}/>
                    <button type="button" onClick={() => setShowPass(p => !p)} style={{ position:'absolute', right:13, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'rgba(255,255,255,0.35)', display:'flex', alignItems:'center', padding:0 }}>
                      {showPass ? <EyeOff size={15}/> : <Eye size={15}/>}
                    </button>
                  </div>
                  {form.password && (
                    <div style={{ marginTop:8 }}>
                      <div style={{ display:'flex', gap:4, marginBottom:4 }}>
                        {[1,2,3].map(i => <div key={i} style={{ flex:1, height:3, borderRadius:99, background:pwStrength>=i?pwColors[pwStrength]:'rgba(255,255,255,0.07)', transition:'background 0.3s' }}/>)}
                      </div>
                      <span style={{ fontSize:11, fontWeight:700, color:pwColors[pwStrength] }}>{pwLabels[pwStrength]}</span>
                    </div>
                  )}
                  {errors.password && <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:11.5, color:'#FCA5A5', marginTop:5 }}><AlertTriangle size={11}/>{errors.password}</div>}
                </div>
              </div>
            </div>

            {/* Role picker */}
            <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:20, padding:24 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20, fontSize:12, fontWeight:700, letterSpacing:'0.07em', textTransform:'uppercase', color:'rgba(255,255,255,0.35)' }}>
                <Lock size={14}/> Assign Role
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14 }}>
                {ROLES.map(role => {
                  const active = form.role === role.v;
                  return (
                    <button key={role.v} type="button" onClick={() => handleChange("role", role.v)}
                      style={{ padding:16, borderRadius:14, textAlign:'left', cursor:'pointer', transition:'all 0.2s', border:'1.5px solid '+(active?role.border:'rgba(255,255,255,0.07)'), background:active?role.bg:'rgba(255,255,255,0.03)', boxShadow:active?'0 0 0 4px '+role.glow:'none', width:'100%' }}>
                      <div style={{ width:42, height:42, borderRadius:12, background:active?role.bg:'rgba(255,255,255,0.05)', border:'1px solid '+(active?role.border:'rgba(255,255,255,0.08)'), display:'flex', alignItems:'center', justifyContent:'center', color:role.accent, marginBottom:12 }}>
                        {role.icon}
                      </div>
                      <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:14, fontWeight:800, letterSpacing:'-0.02em', color:active?'rgba(255,255,255,0.93)':'rgba(255,255,255,0.6)', marginBottom:4 }}>{role.l}</div>
                      <div style={{ fontSize:11.5, lineHeight:1.5, color:active?'rgba(255,255,255,0.45)':'rgba(255,255,255,0.25)' }}>{role.desc}</div>
                      {active && <div style={{ marginTop:10, display:'flex', alignItems:'center', gap:5, fontSize:11, fontWeight:700, color:role.accent }}><CheckCircle size={11}/> Selected</div>}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
              <button type="button" onClick={() => { setForm(defaultForm); setErrors({}); setSuccess(null); }}
                style={{ display:'inline-flex', alignItems:'center', gap:7, padding:'11px 20px', borderRadius:11, border:'1px solid rgba(255,255,255,0.1)', background:'rgba(255,255,255,0.05)', cursor:'pointer', fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:13.5, fontWeight:700, color:'rgba(255,255,255,0.5)' }}>
                <RefreshCw size={13}/> Reset
              </button>
              <button type="submit" disabled={saving}
                style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'11px 28px', borderRadius:11, border:'none', cursor:saving?'not-allowed':'pointer', fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:13.5, fontWeight:700, color:'#fff', background:'linear-gradient(135deg,#7c3aed,#8b5cf6)', boxShadow:'0 6px 20px rgba(124,58,237,0.4)', opacity:saving?0.7:1 }}>
                {saving
                  ? <><Loader2 size={15} style={{ animation:'spin .7s linear infinite' }}/> Creating…</>
                  : <><span style={{ color:selectedRole?.accent }}>{selectedRole?.icon}</span> Create {selectedRole?.l}</>}
              </button>
            </div>
          </div>

          {/* Right: Preview card */}
          <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:20, padding:24, textAlign:'center' }}>
            <div style={{ fontSize:12, fontWeight:700, letterSpacing:'0.07em', textTransform:'uppercase', color:'rgba(255,255,255,0.35)', marginBottom:20, display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
              <Eye size={14}/> Preview
            </div>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', paddingBottom:20 }}>
              <div style={{ position:'relative', marginBottom:14 }}>
                <div style={{ position:'absolute', inset:-6, borderRadius:24, background:previewAv.bg, opacity:0.2, filter:'blur(10px)' }}/>
                <div style={{ position:'relative', width:72, height:72, borderRadius:20, background:previewAv.bg, boxShadow:'0 10px 28px '+previewAv.shadow, border:'2px solid '+previewAv.ring, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:26, color:'#fff' }}>
                  {previewInit}
                </div>
              </div>
              <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:17, color:'rgba(255,255,255,0.9)', letterSpacing:'-0.025em' }}>
                {form.name || <span style={{ color:'rgba(255,255,255,0.2)', fontStyle:'italic', fontWeight:400 }}>Full Name</span>}
              </div>
              <div style={{ fontSize:12, color:'rgba(255,255,255,0.3)', marginTop:4, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:200 }}>
                {form.email || <span style={{ color:'rgba(255,255,255,0.15)' }}>email@school.com</span>}
              </div>
              <div style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'5px 12px', borderRadius:99, marginTop:12, fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:12, fontWeight:700, background:selectedRole?.bg, border:'1px solid '+selectedRole?.border, color:selectedRole?.accent }}>
                {selectedRole?.icon} {selectedRole?.l}
              </div>
            </div>
            <div style={{ borderTop:'1px solid rgba(255,255,255,0.06)', paddingTop:16, display:'flex', flexDirection:'column', gap:10 }}>
              {[
                { label:'Name',     val:form.name||'—' },
                { label:'Email',    val:form.email||'—' },
                { label:'Role',     val:selectedRole?.l },
                { label:'Password', val:form.password ? '•'.repeat(Math.min(form.password.length,10)) : '—', mono:true },
              ].map(({ label, val, mono }) => (
                <div key={label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:8 }}>
                  <span style={{ fontSize:10.5, fontWeight:700, color:'rgba(255,255,255,0.25)', textTransform:'uppercase', letterSpacing:'0.08em', flexShrink:0 }}>{label}</span>
                  <span style={{ fontSize:12, fontWeight:600, color:'rgba(255,255,255,0.6)', fontFamily:mono?"'JetBrains Mono',monospace":"'DM Sans',sans-serif", overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:140, textAlign:'right' }}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </form>

      {/* ══ SAVED CREDENTIALS SECTION ══ */}
      <div style={{ marginTop:44 }}>

        {/* Section heading */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:18, flexWrap:'wrap', gap:12 }}>
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
              <div style={{ width:36, height:36, borderRadius:10, background:'rgba(139,92,246,0.15)', border:'1px solid rgba(139,92,246,0.3)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Database size={16} color="#A78BFA"/>
              </div>
              <span style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:22, color:'rgba(255,255,255,0.93)', letterSpacing:'-.02em' }}>Saved Credentials</span>
              <span style={{ fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:5, background:'rgba(139,92,246,0.15)', color:'#C4B5FD', border:'1px solid rgba(139,92,246,0.3)' }}>{creds.length} total</span>
              <span style={{ fontSize:11, fontWeight:600, padding:'2px 8px', borderRadius:5, background:'rgba(16,185,129,0.1)', color:'#6EE7B7', border:'1px solid rgba(16,185,129,0.2)', display:'flex', alignItems:'center', gap:4 }}>
                <Database size={9}/> Stored in DB
              </span>
            </div>
            <p style={{ fontSize:12.5, color:'rgba(255,255,255,0.3)', margin:0, paddingLeft:46 }}>All credentials are saved in the database — persists across devices and browser clears</p>
          </div>

          {/* Search */}
          <div style={{ display:'flex', alignItems:'center', gap:9, background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:11, padding:'9px 14px', minWidth:240 }}>
            <Search size={14} color="rgba(255,255,255,0.3)"/>
            <input
              placeholder="Search by name or email…"
              value={search} onChange={e => setSearch(e.target.value)}
              style={{ background:'none', border:'none', outline:'none', fontSize:13, color:'rgba(255,255,255,0.8)', width:'100%', fontFamily:"'DM Sans',sans-serif" }}
            />
            {search && <button onClick={() => setSearch('')} style={{ background:'none', border:'none', cursor:'pointer', color:'rgba(255,255,255,0.3)', fontSize:16, lineHeight:1, padding:0 }}>✕</button>}
          </div>
        </div>

        {/* Role tabs */}
        <div style={{ display:'flex', gap:8, marginBottom:20 }}>
          {ROLE_TABS.map(tab => {
            const active = credTab === tab.v;
            const count = tabCounts[tab.v];
            return (
              <button key={tab.v} onClick={() => setCredTab(tab.v)}
                style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:12, border:'1.5px solid '+(active?tab.border:'rgba(255,255,255,0.08)'), background:active?tab.bg:'rgba(255,255,255,0.03)', color:active?tab.accent:'rgba(255,255,255,0.4)', cursor:'pointer', fontSize:13.5, fontWeight:700, fontFamily:"'DM Sans',sans-serif", transition:'all .15s' }}>
                {tab.icon} {tab.l}
                <span style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', minWidth:22, height:20, borderRadius:6, fontSize:11, fontWeight:800, fontFamily:"'JetBrains Mono',monospace", background:active?tab.count_bg:'rgba(255,255,255,0.06)', color:active?tab.accent:'rgba(255,255,255,0.3)' }}>
                  {count}
                </span>
              </button>
            );
          })}
          <button onClick={loadCreds} title="Refresh from database"
            style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:6, padding:'10px 14px', borderRadius:12, border:'1px solid rgba(255,255,255,0.08)', background:'rgba(255,255,255,0.03)', color:'rgba(255,255,255,0.4)', cursor:'pointer', fontSize:12, fontWeight:600, fontFamily:"'DM Sans',sans-serif", transition:'all .15s' }}>
            <RefreshCw size={13}/> Refresh
          </button>
        </div>

        {/* Credentials list */}
        {credsLoading ? (
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'52px 0', gap:12, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:18 }}>
            <Loader2 size={20} color="var(--accent)" style={{ animation:'spin .8s linear infinite' }}/>
            <span style={{ fontSize:13, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif" }}>Loading from database…</span>
          </div>
        ) : tabCreds.length === 0 ? (
          <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:18, padding:'52px 20px', textAlign:'center' }}>
            <Users size={38} color="rgba(255,255,255,0.08)" style={{ margin:'0 auto 14px', display:'block' }}/>
            <p style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontSize:15, fontWeight:700, color:'rgba(255,255,255,0.2)', margin:'0 0 6px' }}>
              {search ? 'No results found' : `No ${ROLE_TABS.find(t=>t.v===credTab)?.l} created yet`}
            </p>
            <p style={{ fontSize:12.5, color:'rgba(255,255,255,0.15)', margin:0 }}>
              {search ? 'Try a different search term' : 'Create a user above — their credentials will appear here'}
            </p>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {tabCreds.map((c, i) => {
              const av = getAv(c.name);
              const init = getInit(c.name);
              const roleCfg = ROLE_TABS.find(t => t.v === c.role);
              const date = new Date(c.createdAt).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
              const time = new Date(c.createdAt).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });
              const isRevealed = revealId === c._id;
              const hasPass = c.plainPassword && c.plainPassword.length > 0;
              const isDel = deleting === c._id;
              return (
                <div key={c._id} style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, padding:'16px 20px', transition:'background .15s' }}
                  onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.04)'}
                  onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,0.03)'}>
                  <div style={{ display:'flex', alignItems:'center', gap:14, flexWrap:'wrap' }}>

                    {/* Avatar */}
                    <div style={{ position:'relative', flexShrink:0 }}>
                      <div style={{ position:'absolute', inset:-3, borderRadius:13, background:av.bg, opacity:0.2, filter:'blur(5px)' }}/>
                      <div style={{ position:'relative', width:46, height:46, borderRadius:13, background:av.bg, boxShadow:'0 6px 16px '+av.shadow, border:'1.5px solid '+av.ring, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:17, color:'#fff' }}>
                        {init}
                      </div>
                    </div>

                    {/* Name + role */}
                    <div style={{ flex:'0 0 180px' }}>
                      <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, color:'rgba(255,255,255,0.9)', marginBottom:4 }}>{c.name}</div>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:4, fontSize:10.5, fontWeight:700, padding:'2px 8px', borderRadius:5, background:roleCfg?.bg, color:roleCfg?.accent, border:'1px solid '+roleCfg?.border }}>
                        {roleCfg?.icon} {roleCfg?.l}
                      </span>
                    </div>

                    {/* Email */}
                    <div style={{ flex:1, minWidth:180 }}>
                      <div style={{ fontSize:10, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.2)', marginBottom:4, display:'flex', alignItems:'center', gap:4 }}>
                        <Mail size={9}/> Email
                      </div>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <span style={{ fontSize:13, color:'rgba(255,255,255,0.65)', fontFamily:"'DM Sans',sans-serif" }}>{c.email}</span>
                        <button onClick={() => copyText(c.email, c._id+'email')}
                          style={{ display:'flex', alignItems:'center', gap:4, padding:'3px 8px', borderRadius:6, border:'1px solid rgba(255,255,255,0.1)', background:'rgba(255,255,255,0.05)', color:copied===c._id+'email'?'#6EE7B7':'rgba(255,255,255,0.4)', cursor:'pointer', fontSize:10.5, fontWeight:600, whiteSpace:'nowrap', transition:'all .15s' }}>
                          <Copy size={9}/>{copied===c._id+'email'?'✓ Copied':'Copy'}
                        </button>
                      </div>
                    </div>

                    {/* Password */}
                    <div style={{ flex:'0 0 220px' }}>
                      <div style={{ fontSize:10, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.2)', marginBottom:4, display:'flex', alignItems:'center', gap:4 }}>
                        <Lock size={9}/> Password
                      </div>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        {hasPass ? (
                          <>
                            <span style={{ fontSize:13, fontWeight:600, color:'rgba(255,255,255,0.7)', fontFamily:"'JetBrains Mono',monospace", letterSpacing:isRevealed?'0':'0.1em' }}>
                              {isRevealed ? c.plainPassword : '•'.repeat(Math.min(c.plainPassword.length, 10))}
                            </span>
                            <button onClick={() => setRevealId(isRevealed ? null : c._id)}
                              style={{ display:'flex', alignItems:'center', padding:'3px 7px', borderRadius:6, border:'1px solid rgba(255,255,255,0.1)', background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.4)', cursor:'pointer', transition:'all .15s' }}>
                              {isRevealed ? <EyeOff size={11}/> : <Eye size={11}/>}
                            </button>
                            <button onClick={() => copyText(c.plainPassword, c._id+'pass')}
                              style={{ display:'flex', alignItems:'center', gap:4, padding:'3px 8px', borderRadius:6, border:'1px solid rgba(255,255,255,0.1)', background:'rgba(255,255,255,0.05)', color:copied===c._id+'pass'?'#6EE7B7':'rgba(255,255,255,0.4)', cursor:'pointer', fontSize:10.5, fontWeight:600, whiteSpace:'nowrap', transition:'all .15s' }}>
                              <Copy size={9}/>{copied===c._id+'pass'?'✓ Copied':'Copy'}
                            </button>
                          </>
                        ) : (
                          <span style={{ fontSize:12, color:'rgba(255,255,255,0.2)', fontFamily:"'DM Sans',sans-serif" }}>Not stored</span>
                        )}
                      </div>
                    </div>

                    {/* Date */}
                    <div style={{ flex:'0 0 120px' }}>
                      <div style={{ fontSize:10, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.2)', marginBottom:4, display:'flex', alignItems:'center', gap:4 }}>
                        <Calendar size={9}/> Created
                      </div>
                      <div style={{ fontSize:11.5, color:'rgba(255,255,255,0.35)', fontFamily:"'JetBrains Mono',monospace", lineHeight:1.5 }}>
                        {date}<br/><span style={{ fontSize:10.5, color:'rgba(255,255,255,0.2)' }}>{time}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display:'flex', gap:6, flexShrink:0, marginLeft:'auto' }}>
                      {hasPass && (
                        <button onClick={() => copyAllCreds(c)} title="Copy all credentials"
                          style={{ display:'flex', alignItems:'center', gap:5, padding:'7px 12px', borderRadius:8, border:'1px solid rgba(139,92,246,0.25)', background:'rgba(139,92,246,0.08)', color:copied===c._id+'all'?'#A78BFA':'rgba(167,139,250,0.7)', cursor:'pointer', fontSize:11.5, fontWeight:600, transition:'all .15s', whiteSpace:'nowrap' }}>
                          <UserCheck size={12}/>{copied===c._id+'all'?'✓ Copied!':'Copy All'}
                        </button>
                      )}
                      <button onClick={() => deleteCred(c._id)} title="Delete user" disabled={isDel}
                        style={{ width:32, height:32, borderRadius:8, border:'1px solid rgba(239,68,68,0.2)', background:'rgba(239,68,68,0.06)', color:isDel?'rgba(255,255,255,0.2)':'rgba(248,113,113,0.7)', cursor:isDel?'not-allowed':'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all .15s' }}
                        onMouseEnter={e=>{if(!isDel){e.currentTarget.style.background='rgba(239,68,68,0.15)';e.currentTarget.style.color='#FCA5A5';}}}
                        onMouseLeave={e=>{e.currentTarget.style.background='rgba(239,68,68,0.06)';e.currentTarget.style.color='rgba(248,113,113,0.7)';}}>
                        {isDel ? <Loader2 size={12} style={{ animation:'spin .7s linear infinite' }}/> : <Trash2 size={12}/>}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Info notice */}
        <div style={{ marginTop:14, display:'flex', alignItems:'center', gap:8, padding:'9px 14px', borderRadius:9, background:'rgba(16,185,129,0.05)', border:'1px solid rgba(16,185,129,0.15)' }}>
          <Database size={12} color="#6EE7B7"/>
          <span style={{ fontSize:11.5, color:'rgba(110,231,183,0.6)', fontFamily:"'DM Sans',sans-serif" }}>
            Credentials are stored securely in the database. Deleting a user here removes their account and profile permanently.
          </span>
        </div>
      </div>
    </div>
  );
}