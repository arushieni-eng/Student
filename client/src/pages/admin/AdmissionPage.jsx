import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { GraduationCap, AlertTriangle, CheckCircle, User, BookOpen, Users, MapPin, School, FileText, Heart, PenLine, Briefcase } from "lucide-react";

const CURRENT_SESSION = '2025–26';

const avatarGrads = [
  { bg:'linear-gradient(135deg,#4F46E5,#818CF8)', shadow:'rgba(79,70,229,0.5)',  ring:'rgba(129,140,248,0.3)' },
  { bg:'linear-gradient(135deg,#059669,#34D399)', shadow:'rgba(5,150,105,0.5)',  ring:'rgba(52,211,153,0.3)'  },
  { bg:'linear-gradient(135deg,#D97706,#FCD34D)', shadow:'rgba(217,119,6,0.5)',  ring:'rgba(252,211,77,0.3)'  },
  { bg:'linear-gradient(135deg,#DB2777,#F472B6)', shadow:'rgba(219,39,119,0.5)', ring:'rgba(244,114,182,0.3)' },
  { bg:'linear-gradient(135deg,#2563EB,#60A5FA)', shadow:'rgba(37,99,235,0.5)',  ring:'rgba(96,165,250,0.3)'  },
  { bg:'linear-gradient(135deg,#0D9488,#2DD4BF)', shadow:'rgba(13,148,136,0.5)', ring:'rgba(45,212,191,0.3)'  },
  { bg:'linear-gradient(135deg,#7C3AED,#A78BFA)', shadow:'rgba(124,58,237,0.5)', ring:'rgba(167,139,250,0.3)' },
];

const defaultForm = {
  // 1. Student Details
  name: '',
  dateOfBirth: '',
  gender: '',
  bloodGroup: '',
  aadhaar: '',
  nationality: 'Indian',
  category: 'GEN',
  // 2. Class Details
  classId: '',
  medium: 'Hindi',
  session: CURRENT_SESSION,
  // 3. Parent Details
  fatherName: '',
  fatherQualification: '',
  fatherOccupation: '',
  fatherMobile: '',
  motherName: '',
  motherQualification: '',
  motherOccupation: '',
  motherMobile: '',
  guardianName: '',
  guardianRelation: '',
  guardianContact: '',
  // 4. Address
  address: '',
  city: '',
  district: '',
  state: '',
  pin: '',
  // 5. Previous School
  prevSchool: '',
  prevClass: '',
  prevBoard: 'CBSE',
  tcNumber: '',
  reasonLeaving: '',
  // 6. Documents
  docBirth: false,
  docAadhaar: false,
  docMarksheet: false,
  docTC: false,
  docParentId: false,
  docPhotos: false,
  // 7. Medical
  medicalInfo: '',
  emergencyContact: '',
  // 8. Declaration
  declarationName: '',
  declarationDate: new Date().toISOString().slice(0,10),
  // login
  email: '',
  password: '',
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;700;800&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap');

  @keyframes adIn   { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
  @keyframes adPop  { 0%{transform:scale(0.93);opacity:0} 100%{transform:scale(1);opacity:1} }
  @keyframes adSpin { to{transform:rotate(360deg)} }

  .adp { font-family:'DM Sans',sans-serif; }

  .adp-title {
    font-family:'Bricolage Grotesque',sans-serif; font-size:28px; font-weight:800;
    color:rgba(255,255,255,0.93); letter-spacing:-0.03em;
  }
  .adp-sub { font-size:13px; color:rgba(255,255,255,0.35); margin-top:4px; }

  /* Section card */
  .adp-section {
    background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07);
    border-radius:20px; padding:26px 28px; margin-bottom:18px;
    animation:adIn 0.4s ease both;
  }
  .adp-section-title {
    display:flex; align-items:center; gap:10px; margin-bottom:20px;
    padding-bottom:14px; border-bottom:1px solid rgba(255,255,255,0.06);
  }
  .adp-section-num {
    width:28px; height:28px; border-radius:8px; flex-shrink:0;
    background:linear-gradient(135deg,#7c3aed,#8b5cf6);
    display:flex; align-items:center; justify-content:center;
    font-family:'Bricolage Grotesque',sans-serif; font-size:13px; font-weight:800; color:#fff;
  }
  .adp-section-label {
    font-family:'Bricolage Grotesque',sans-serif; font-size:14px; font-weight:700;
    color:rgba(255,255,255,0.65); letter-spacing:0.04em; text-transform:uppercase;
  }

  /* Photo box */
  .adp-photo-box {
    width:110px; height:130px; border:2px dashed rgba(255,255,255,0.12); border-radius:12px;
    display:flex; flex-direction:column; align-items:center; justify-content:center;
    gap:8px; background:rgba(255,255,255,0.03); cursor:pointer; transition:all 0.2s; flex-shrink:0;
  }
  .adp-photo-box:hover { border-color:rgba(139,92,246,0.4); background:rgba(139,92,246,0.05); }
  .adp-photo-label { font-size:10px; font-weight:600; color:rgba(255,255,255,0.25); text-align:center; line-height:1.4; font-family:'DM Sans',sans-serif; padding:0 8px; }

  /* Fields */
  .adp-label {
    font-family:'DM Sans',sans-serif; font-size:10.5px; font-weight:700;
    letter-spacing:0.09em; text-transform:uppercase; color:rgba(255,255,255,0.28);
    margin-bottom:6px; display:block;
  }
  .adp-input {
    width:100%; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.09);
    border-radius:10px; padding:10px 13px;
    font-family:'DM Sans',sans-serif; font-size:13.5px; color:rgba(255,255,255,0.88);
    outline:none; transition:all 0.2s; box-sizing:border-box;
    appearance:none; -webkit-appearance:none;
  }
  .adp-input:focus { background:rgba(255,255,255,0.07); border-color:#8b5cf6; box-shadow:0 0 0 3px rgba(139,92,246,0.12); }
  .adp-input::placeholder { color:rgba(255,255,255,0.18); }
  .adp-input option { background:#1a1c27; color:rgba(255,255,255,0.88); }

  /* Grid */
  .adp-grid2 { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
  .adp-grid3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px; }
  .adp-grid4 { display:grid; grid-template-columns:1fr 1fr 1fr 1fr; gap:16px; }
  .adp-col2  { grid-column:span 2; }
  .adp-col3  { grid-column:span 3; }
  .adp-col4  { grid-column:span 4; }
  @media(max-width:700px) {
    .adp-grid2,.adp-grid3,.adp-grid4 { grid-template-columns:1fr 1fr; }
    .adp-col2,.adp-col3,.adp-col4 { grid-column:span 2; }
  }

  /* Radio/checkbox row */
  .adp-option-row { display:flex; align-items:center; gap:18px; flex-wrap:wrap; margin-top:4px; }
  .adp-radio-btn {
    display:inline-flex; align-items:center; gap:7px;
    padding:7px 14px; border-radius:9px; border:1px solid rgba(255,255,255,0.09);
    background:rgba(255,255,255,0.03); cursor:pointer; transition:all 0.18s;
    font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; color:rgba(255,255,255,0.45);
    user-select:none;
  }
  .adp-radio-btn:hover { border-color:rgba(139,92,246,0.3); color:rgba(255,255,255,0.65); }
  .adp-radio-btn.active {
    border-color:rgba(139,92,246,0.5); background:rgba(139,92,246,0.12);
    color:#a78bfa; box-shadow:0 0 0 2px rgba(139,92,246,0.1);
  }
  .adp-radio-dot {
    width:14px; height:14px; border-radius:50%; border:2px solid currentColor;
    display:flex; align-items:center; justify-content:center; flex-shrink:0;
  }
  .adp-radio-dot.filled::after {
    content:''; width:6px; height:6px; border-radius:50%; background:currentColor;
  }

  /* Document checkboxes */
  .adp-doc-grid { display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px; }
  @media(max-width:700px) { .adp-doc-grid { grid-template-columns:1fr 1fr; } }
  .adp-doc-item {
    display:flex; align-items:center; gap:10px;
    padding:10px 14px; border-radius:10px; border:1px solid rgba(255,255,255,0.07);
    background:rgba(255,255,255,0.02); cursor:pointer; transition:all 0.18s; user-select:none;
  }
  .adp-doc-item:hover { border-color:rgba(139,92,246,0.3); background:rgba(139,92,246,0.05); }
  .adp-doc-item.checked { border-color:rgba(16,185,129,0.3); background:rgba(16,185,129,0.07); }
  .adp-doc-check {
    width:18px; height:18px; border-radius:5px; border:1.5px solid rgba(255,255,255,0.15);
    flex-shrink:0; display:flex; align-items:center; justify-content:center; transition:all 0.18s;
  }
  .adp-doc-item.checked .adp-doc-check { background:#10B981; border-color:#10B981; }
  .adp-doc-text { font-size:12.5px; font-weight:600; color:rgba(255,255,255,0.4); font-family:'DM Sans',sans-serif; line-height:1.3; }
  .adp-doc-item.checked .adp-doc-text { color:rgba(110,231,183,0.85); }

  /* Sub-section (Father/Mother) */
  .adp-sub-section {
    background:rgba(255,255,255,0.025); border:1px solid rgba(255,255,255,0.06);
    border-radius:14px; padding:18px 20px; margin-bottom:14px;
  }
  .adp-sub-label {
    font-family:'Bricolage Grotesque',sans-serif; font-size:12px; font-weight:700;
    color:rgba(255,255,255,0.35); letter-spacing:0.06em; text-transform:uppercase; margin-bottom:14px;
  }

  /* Office use section */
  .adp-office {
    background:rgba(252,211,77,0.03); border:1px solid rgba(252,211,77,0.1);
    border-radius:20px; padding:26px 28px; margin-bottom:18px;
  }
  .adp-office-title {
    font-family:'Bricolage Grotesque',sans-serif; font-size:12px; font-weight:800;
    color:rgba(252,211,77,0.5); letter-spacing:0.12em; text-transform:uppercase; margin-bottom:18px;
    display:flex; align-items:center; gap:8px;
  }
  .adp-office-field {
    background:rgba(252,211,77,0.04); border:1px dashed rgba(252,211,77,0.15);
    border-radius:10px; padding:10px 13px;
    font-family:'JetBrains Mono',monospace; font-size:12px; color:rgba(252,211,77,0.35);
    min-height:40px; display:flex; align-items:center;
  }

  /* Buttons */
  .adp-btn-primary {
    display:inline-flex; align-items:center; gap:8px;
    padding:12px 28px; border-radius:12px; border:none; cursor:pointer;
    font-family:'Bricolage Grotesque',sans-serif; font-size:14px; font-weight:700; color:#fff;
    background:linear-gradient(135deg,#7c3aed,#8b5cf6);
    box-shadow:0 6px 20px rgba(124,58,237,0.4);
    transition:all 0.2s cubic-bezier(0.22,1,0.36,1);
  }
  .adp-btn-primary:hover { transform:translateY(-2px); box-shadow:0 12px 28px rgba(124,58,237,0.5); }
  .adp-btn-primary:disabled { opacity:0.6; cursor:not-allowed; transform:none; }
  .adp-btn-secondary {
    display:inline-flex; align-items:center; gap:7px; padding:12px 22px; border-radius:12px;
    border:1px solid rgba(255,255,255,0.1); background:rgba(255,255,255,0.05);
    cursor:pointer; font-family:'Bricolage Grotesque',sans-serif; font-size:14px; font-weight:700;
    color:rgba(255,255,255,0.45); transition:all 0.2s;
  }
  .adp-btn-secondary:hover { background:rgba(255,255,255,0.08); color:rgba(255,255,255,0.65); }

  /* Success */
  .adp-success {
    display:flex; align-items:flex-start; gap:16px; padding:22px 26px; border-radius:18px; margin-bottom:28px;
    background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.2);
    animation:adPop 0.35s cubic-bezier(0.22,1,0.36,1) both;
  }

  /* Error */
  .adp-error-banner {
    display:flex; align-items:center; gap:10px; padding:13px 16px; border-radius:12px; margin-bottom:20px;
    background:rgba(239,68,68,0.08); border:1px solid rgba(239,68,68,0.2);
    font-size:13px; font-weight:600; color:#FCA5A5;
  }
  .adp-field-error { display:flex; align-items:center; gap:5px; font-size:11.5px; font-weight:600; color:#FCA5A5; margin-top:5px; }

  .adp-spinner { width:16px; height:16px; border-radius:50%; border:2px solid rgba(255,255,255,0.15); border-top-color:#fff; animation:adSpin 0.7s linear infinite; flex-shrink:0; }

  /* Declaration box */
  .adp-declaration {
    background:rgba(255,255,255,0.025); border:1px solid rgba(255,255,255,0.07);
    border-radius:14px; padding:18px 20px; margin-bottom:20px;
    font-size:13px; color:rgba(255,255,255,0.45); line-height:1.7; font-family:'DM Sans',sans-serif;
    font-style:italic;
  }
  .adp-declaration strong { color:rgba(255,255,255,0.7); font-style:normal; }

  /* Divider */
  .adp-divider { height:1px; background:rgba(255,255,255,0.05); margin:20px 0; }
`;

// ── Reusable field components ─────────────────────────────────────────────────

const F = ({ label, name, type='text', placeholder, value, onChange, error, span, rows }) => (
  <div style={span ? { gridColumn:`span ${span}` } : {}}>
    <label className="adp-label">{label}</label>
    {rows
      ? <textarea className="adp-input" rows={rows} style={{ resize:'vertical' }} value={value}
          onChange={e => onChange(name, e.target.value)} placeholder={placeholder} />
      : <input type={type} className="adp-input" value={value}
          onChange={e => onChange(name, e.target.value)} placeholder={placeholder} />
    }
    {error && <div className="adp-field-error"><AlertTriangle size={11}/>{error}</div>}
  </div>
);

const RadioGroup = ({ label, name, options, value, onChange }) => (
  <div>
    <label className="adp-label">{label}</label>
    <div className="adp-option-row">
      {options.map(o => (
        <label key={o.v} className={`adp-radio-btn${value===o.v?' active':''}`}>
          <div className={`adp-radio-dot${value===o.v?' filled':''}`}/>
          <input type="radio" name={name} value={o.v} checked={value===o.v}
            onChange={() => onChange(name, o.v)} style={{ display:'none' }} />
          {o.l}
        </label>
      ))}
    </div>
  </div>
);

const SectionTitle = ({ num, label, icon }) => (
  <div className="adp-section-title">
    <div className="adp-section-num">{num}</div>
    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
      {icon}
      <span className="adp-section-label">{label}</span>
    </div>
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────

export default function AdmissionPage() {
  const [classes, setClasses]         = useState([]);
  const [form, setForm]               = useState(defaultForm);
  const [saving, setSaving]           = useState(false);
  const [success, setSuccess]         = useState(null);
  const [errors, setErrors]           = useState({});
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [signature, setSignature] = useState(null);
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    setLoadingClasses(true);
    api.get('/classes')
      .then(r => setClasses(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoadingClasses(false));
  }, []);

  const hc = useCallback((name, value) => {
    setForm(prev => ({ ...prev, [name]: value }));
    setErrors(prev => { const n={...prev}; delete n[name]; return n; });
  }, []);

  const toggleDoc = (key) => setForm(prev => ({ ...prev, [key]: !prev[key] }));

  const validate = () => {
    const e = {};
    if (!form.name.trim())   e.name = 'Required';
    if (!form.dateOfBirth)   e.dateOfBirth = 'Required';
    if (!form.gender)        e.gender = 'Required';
    if (!form.fatherName.trim()) e.fatherName = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      // Convert photo to base64 if uploaded
      let photoBase64 = null;
      if (photo) {
        const res = await fetch(photo);
        const blob = await res.blob();
        photoBase64 = await new Promise(resolve => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });
      }
      // Build payload that maps to student model
      const payload = {
        name:          form.name,
        email:         form.email || `${form.name.toLowerCase().replace(/\s+/g,'.')}.${Date.now()}@demo.school`,
        password:      form.password || 'student123',
        gender:        form.gender,
        dateOfBirth:   form.dateOfBirth,
        bloodGroup:    form.bloodGroup,
        classId:       form.classId || undefined,
        phone:         form.fatherMobile,
        parentName:    form.fatherName,
        parentPhone:   form.fatherMobile,
        address:       `${form.address}, ${form.city}, ${form.district}, ${form.state} - ${form.pin}`,
        photo:         photoBase64 || undefined,
        // Extended fields stored as metadata
        meta: {
          aadhaar:          form.aadhaar,
          nationality:      form.nationality,
          category:         form.category,
          medium:           form.medium,
          session:          form.session,
          fatherDetails:    { name:form.fatherName, qualification:form.fatherQualification, occupation:form.fatherOccupation, mobile:form.fatherMobile },
          motherDetails:    { name:form.motherName, qualification:form.motherQualification, occupation:form.motherOccupation, mobile:form.motherMobile },
          guardianDetails:  form.guardianName ? { name:form.guardianName, relation:form.guardianRelation, contact:form.guardianContact } : undefined,
          addressDetails:   { full:form.address, city:form.city, district:form.district, state:form.state, pin:form.pin },
          prevSchool:       { name:form.prevSchool, class:form.prevClass, board:form.prevBoard, tcNo:form.tcNumber, reason:form.reasonLeaving },
          documents:        { birth:form.docBirth, aadhaar:form.docAadhaar, marksheet:form.docMarksheet, tc:form.docTC, parentId:form.docParentId, photos:form.docPhotos },
          medical:          { info:form.medicalInfo, emergencyContact:form.emergencyContact },
          declaration:      { name:form.declarationName, date:form.declarationDate },
        }
      };
      Object.keys(payload).forEach(k => { if (payload[k]==='' || payload[k]===undefined) delete payload[k]; });
      const r = await api.post('/students', payload);
      setSuccess(r.data.data);
      setForm(defaultForm); setErrors({}); setPhoto(null); setSignature(null); setShowPass(false);
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || err.message || 'Admission failed. Try again.' });
    }
    setSaving(false);
  };

  const docs = [
    { key:'docBirth',      label:'Birth Certificate' },
    { key:'docAadhaar',    label:'Aadhaar Card (Student)' },
    { key:'docMarksheet',  label:'Previous Marksheet' },
    { key:'docTC',         label:'Transfer Certificate (TC)' },
    { key:'docParentId',   label:'Parent Aadhaar / ID Proof' },
    { key:'docPhotos',     label:'Passport Size Photographs' },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="adp">

        {/* ── Header ── */}
        <div style={{ marginBottom:28, animation:'adIn 0.4s ease both', display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:14 }}>
          <div>
            <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:11, fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', color:'rgba(255,255,255,0.3)', marginBottom:5, display:'flex', alignItems:'center', gap:5 }}>
              <GraduationCap size={12}/> Admin · Admission
            </div>
            <h1 className="adp-title">Student Admission Form</h1>
            <p className="adp-sub">Academic Session {CURRENT_SESSION}</p>
          </div>
          {/* Photo upload */}
          <label className="adp-photo-box" style={{ cursor:'pointer' }}>
            <input type="file" accept="image/*" style={{ display:'none' }}
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) {
                  const url = URL.createObjectURL(file);
                  setPhoto(url);
                }
              }}
            />
            {photo
              ? <img src={photo} alt="Student" style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:10 }}/>
              : <>
                  <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={1.5} strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  <div className="adp-photo-label">Upload Passport<br/>Size Photograph</div>
                </>
            }
          </label>
        </div>

        <form onSubmit={handleSubmit}>

          {/* ── 1. Student Details ── */}
          <div className="adp-section" style={{ animationDelay:'0ms' }}>
            <SectionTitle num="1" label="Student Details" icon={<User size={14} color="rgba(255,255,255,0.4)"/>}/>
            <div className="adp-grid2">
              <F label="Student's Full Name (in BLOCK letters) *" name="name" placeholder="e.g. RAMESH KUMAR SHARMA" value={form.name} onChange={hc} error={errors.name} span={2}/>
              <F label="Date of Birth (DD/MM/YYYY) *" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={hc} error={errors.dateOfBirth}/>
              <div>
                <label className="adp-label">Blood Group</label>
                <select className="adp-input" value={form.bloodGroup} onChange={e => hc('bloodGroup', e.target.value)}>
                  {['','A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => <option key={b} value={b}>{b||'Select…'}</option>)}
                </select>
              </div>
              <div style={{ gridColumn:'span 2' }}>
                <RadioGroup label="Gender *" name="gender" value={form.gender} onChange={hc}
                  options={[{v:'male',l:'Male'},{v:'female',l:'Female'},{v:'other',l:'Other'}]}/>
                {errors.gender && <div className="adp-field-error"><AlertTriangle size={11}/>{errors.gender}</div>}
              </div>
              <F label="Aadhaar No. (Student)" name="aadhaar" placeholder="XXXX XXXX XXXX" value={form.aadhaar} onChange={hc}/>
              <F label="Nationality" name="nationality" placeholder="Indian" value={form.nationality} onChange={hc}/>
              <div style={{ gridColumn:'span 2' }}>
                <RadioGroup label="Category" name="category" value={form.category} onChange={hc}
                  options={[{v:'GEN',l:'GEN'},{v:'OBC',l:'OBC'},{v:'SC',l:'SC'},{v:'ST',l:'ST'},{v:'EWS',l:'EWS'}]}/>
              </div>

              {/* ── Login Credentials ── */}
              <div style={{ gridColumn:'span 2' }}>
                <div style={{ height:1, background:'rgba(255,255,255,0.05)', margin:'4px 0 16px' }}/>
                <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:10.5, fontWeight:700, letterSpacing:'0.09em', textTransform:'uppercase', color:'rgba(255,255,255,0.28)', marginBottom:12 }}>
                  Student Login Credentials
                </div>
                <div className="adp-grid2">
                  <F label="Email" name="email" type="email" placeholder="auto-generated if blank" value={form.email} onChange={hc}/>
                  <div>
                    <label className="adp-label">Password <span style={{ fontWeight:400, textTransform:'none', letterSpacing:0, color:'rgba(255,255,255,0.18)' }}>(default: student123)</span></label>
                    <div style={{ position:'relative' }}>
                      <input
                        type={showPass ? 'text' : 'password'}
                        className="adp-input"
                        value={form.password}
                        placeholder="Leave blank for student123"
                        onChange={e => hc('password', e.target.value)}
                        style={{ paddingRight:44 }}
                      />
                      <button type="button" onClick={() => setShowPass(p => !p)}
                        style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', padding:0, color:'rgba(255,255,255,0.3)', display:'flex', alignItems:'center' }}>
                        {showPass
                          ? <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                          : <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        }
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── 2. Class Details ── */}
          <div className="adp-section" style={{ animationDelay:'40ms' }}>
            <SectionTitle num="2" label="Class Details" icon={<BookOpen size={14} color="rgba(255,255,255,0.4)"/>}/>
            <div className="adp-grid3">
              <div>
                <label className="adp-label">Admission Sought in Class</label>
                {loadingClasses
                  ? <div className="adp-input" style={{ color:'rgba(255,255,255,0.25)', display:'flex', alignItems:'center', gap:8 }}><span>Loading…</span></div>
                  : <select className="adp-input" value={form.classId} onChange={e => hc('classId', e.target.value)}>
                      <option value="">Select Class…</option>
                      {classes.map(c => <option key={c._id} value={c._id}>{c.name}{c.section ? ` – ${c.section}` : ''}</option>)}
                    </select>
                }
              </div>
              <div>
                <RadioGroup label="Medium of Instruction" name="medium" value={form.medium} onChange={hc}
                  options={[{v:'Hindi',l:'Hindi'},{v:'English',l:'English'}]}/>
              </div>
              <F label="Academic Session" name="session" placeholder="2025–26" value={form.session} onChange={hc}/>
            </div>
          </div>

          {/* ── 3. Parent / Guardian Details ── */}
          <div className="adp-section" style={{ animationDelay:'80ms' }}>
            <SectionTitle num="3" label="Parent / Guardian Details" icon={<Users size={14} color="rgba(255,255,255,0.4)"/>}/>

            {/* Father */}
            <div className="adp-sub-section">
              <div className="adp-sub-label">Father's Details</div>
              <div className="adp-grid4">
                <F label="Name *" name="fatherName" placeholder="e.g. Suresh Kumar" value={form.fatherName} onChange={hc} error={errors.fatherName} span={2}/>
                <F label="Qualification" name="fatherQualification" placeholder="Graduate" value={form.fatherQualification} onChange={hc}/>
                <F label="Occupation" name="fatherOccupation" placeholder="Business" value={form.fatherOccupation} onChange={hc}/>
                <F label="Mobile No." name="fatherMobile" placeholder="98765 XXXXX" value={form.fatherMobile} onChange={hc}/>
              </div>
            </div>

            {/* Mother */}
            <div className="adp-sub-section">
              <div className="adp-sub-label">Mother's Details</div>
              <div className="adp-grid4">
                <F label="Name" name="motherName" placeholder="e.g. Sunita Devi" value={form.motherName} onChange={hc} span={2}/>
                <F label="Qualification" name="motherQualification" placeholder="Graduate" value={form.motherQualification} onChange={hc}/>
                <F label="Occupation" name="motherOccupation" placeholder="Homemaker" value={form.motherOccupation} onChange={hc}/>
                <F label="Mobile No." name="motherMobile" placeholder="98765 XXXXX" value={form.motherMobile} onChange={hc}/>
              </div>
            </div>

            {/* Guardian */}
            <div className="adp-sub-section" style={{ marginBottom:0 }}>
              <div className="adp-sub-label">Guardian (if applicable)</div>
              <div className="adp-grid3">
                <F label="Name" name="guardianName" placeholder="Guardian Name" value={form.guardianName} onChange={hc}/>
                <F label="Relation" name="guardianRelation" placeholder="Uncle / Aunt / etc." value={form.guardianRelation} onChange={hc}/>
                <F label="Contact No." name="guardianContact" placeholder="98765 XXXXX" value={form.guardianContact} onChange={hc}/>
              </div>
            </div>
          </div>

          {/* ── 4. Address Details ── */}
          <div className="adp-section" style={{ animationDelay:'120ms' }}>
            <SectionTitle num="4" label="Address Details" icon={<MapPin size={14} color="rgba(255,255,255,0.4)"/>}/>
            <div className="adp-grid2">
              <F label="Complete Residential Address" name="address" placeholder="House No., Street, Colony…" value={form.address} onChange={hc} span={2} rows={2}/>
              <F label="Village / City" name="city" placeholder="Jaipur" value={form.city} onChange={hc}/>
              <F label="District" name="district" placeholder="Jaipur" value={form.district} onChange={hc}/>
              <div>
                <label className="adp-label">State</label>
                <input className="adp-input" value={form.state} placeholder="e.g. Rajasthan" onChange={e => hc('state', e.target.value)}/>
              </div>
              <F label="PIN Code" name="pin" placeholder="302001" value={form.pin} onChange={hc}/>
            </div>
          </div>

          {/* ── 5. Previous School ── */}
          <div className="adp-section" style={{ animationDelay:'160ms' }}>
            <SectionTitle num="5" label="Previous School Details" icon={<School size={14} color="rgba(255,255,255,0.4)"/>}/>
            <div className="adp-grid2">
              <F label="Name of Previous School" name="prevSchool" placeholder="e.g. Govt. Sr. Sec. School" value={form.prevSchool} onChange={hc} span={2}/>
              <F label="Class Last Studied" name="prevClass" placeholder="Class 9" value={form.prevClass} onChange={hc}/>
              <div>
                <label className="adp-label">Board</label>
                <select className="adp-input" value={form.prevBoard} onChange={e => hc('prevBoard', e.target.value)}>
                  {['CBSE','ICSE','State Board','Other'].map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <F label="Transfer Certificate No. (if applicable)" name="tcNumber" placeholder="TC/2024/XXX" value={form.tcNumber} onChange={hc}/>
              <F label="Reason for Leaving" name="reasonLeaving" placeholder="Seeking admission in higher class" value={form.reasonLeaving} onChange={hc}/>
            </div>
          </div>

          {/* ── 6. Documents Submitted ── */}
          <div className="adp-section" style={{ animationDelay:'200ms' }}>
            <SectionTitle num="6" label="Documents Submitted (Tick ✔)" icon={<FileText size={14} color="rgba(255,255,255,0.4)"/>}/>
            <div className="adp-doc-grid">
              {docs.map(({ key, label }) => (
                <div key={key} className={`adp-doc-item${form[key]?' checked':''}`} onClick={() => toggleDoc(key)}>
                  <div className="adp-doc-check">
                    {form[key] && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>}
                  </div>
                  <span className="adp-doc-text">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── 7. Medical Information ── */}
          <div className="adp-section" style={{ animationDelay:'240ms' }}>
            <SectionTitle num="7" label="Medical Information" icon={<Heart size={14} color="rgba(255,255,255,0.4)"/>}/>
            <div className="adp-grid2">
              <F label="Any Illness / Allergy (if yes, specify)" name="medicalInfo" placeholder="No known illness or allergy" value={form.medicalInfo} onChange={hc} span={2}/>
              <F label="Emergency Contact No." name="emergencyContact" placeholder="98765 XXXXX" value={form.emergencyContact} onChange={hc}/>
            </div>
          </div>

          {/* ── 8. Declaration ── */}
          <div className="adp-section" style={{ animationDelay:'280ms' }}>
            <SectionTitle num="8" label="Declaration" icon={<PenLine size={14} color="rgba(255,255,255,0.4)"/>}/>
            <div className="adp-declaration">
              I hereby declare that the information provided above is true and correct. I agree to follow all the rules, regulations, and discipline of the school.
            </div>
            <div className="adp-grid3">
              <F label="Parent / Guardian Name" name="declarationName" placeholder="e.g. Suresh Kumar" value={form.declarationName} onChange={hc}/>
              <F label="Date" name="declarationDate" type="date" value={form.declarationDate} onChange={hc}/>
              <div>
                <label className="adp-label">Signature</label>
                <label style={{ display:'block', cursor:'pointer' }}>
                  <input type="file" accept="image/*" style={{ display:'none' }}
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) setSignature(URL.createObjectURL(file));
                    }}
                  />
                  <div style={{ height:64, border:`1px dashed ${signature ? 'rgba(139,92,246,0.4)' : 'rgba(255,255,255,0.12)'}`, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', background: signature ? 'rgba(139,92,246,0.05)' : 'transparent', transition:'all 0.2s' }}>
                    {signature
                      ? <img src={signature} alt="Signature" style={{ maxHeight:'100%', maxWidth:'100%', objectFit:'contain', padding:4 }}/>
                      : <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:5 }}>
                          <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={1.5} strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                          <span style={{ fontSize:10, color:'rgba(255,255,255,0.2)', fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>Upload Signature</span>
                        </div>
                    }
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* ── FOR OFFICE USE ONLY ── */}
          <div className="adp-office" style={{ animation:'adIn 0.4s 320ms ease both' }}>
            <div className="adp-office-title">
              <Briefcase size={13} color="rgba(252,211,77,0.5)"/>
              For Office Use Only
            </div>
            <div className="adp-grid4" style={{ gap:12 }}>
              {['Admission No.','Date of Admission','Class & Section','Fee Details','Receipt No.','Authorized Signature'].map(f => (
                <div key={f}>
                  <label className="adp-label" style={{ color:'rgba(252,211,77,0.35)' }}>{f}</label>
                  <div className="adp-office-field">—</div>
                </div>
              ))}
              <div>
                <label className="adp-label" style={{ color:'rgba(252,211,77,0.35)' }}>School Seal</label>
                <div className="adp-office-field" style={{ height:56, alignItems:'center', justifyContent:'center', flexDirection:'column' }}>
                  <div style={{ width:44, height:44, borderRadius:'50%', border:'2px dashed rgba(252,211,77,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <span style={{ fontSize:9, color:'rgba(252,211,77,0.3)', textAlign:'center', lineHeight:1.3 }}>SEAL</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Submit ── */}
          <div style={{ display:'flex', gap:12, justifyContent:'flex-end', flexWrap:'wrap', marginBottom:32 }}>
            <button type="button" onClick={() => { setForm(defaultForm); setErrors({}); }} className="adp-btn-secondary">
              Reset Form
            </button>
            <button type="submit" disabled={saving} className="adp-btn-primary" style={{ padding:'12px 36px' }}>
              {saving
                ? <><div className="adp-spinner"/>Processing…</>
                : <><GraduationCap size={16}/>Submit Admission</>
              }
            </button>
          </div>

        </form>

        {/* ── Error banner ── */}
        {errors.submit && (
          <div className="adp-error-banner" style={{ marginTop:16 }}><AlertTriangle size={15}/>{errors.submit}</div>
        )}

        {/* ── Success banner ── */}
        {success && (
          <div className="adp-success" style={{ marginTop:16 }}>
            <div style={{ width:52, height:52, borderRadius:14, background:'rgba(16,185,129,0.15)', border:'1px solid rgba(16,185,129,0.25)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <CheckCircle size={26} color="#10B981"/>
            </div>
            <div>
              <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:16, color:'#6EE7B7', letterSpacing:'-0.02em' }}>Admission Successful!</div>
              <div style={{ fontSize:13, color:'rgba(110,231,183,0.7)', marginTop:4, fontFamily:"'DM Sans',sans-serif" }}>
                <strong style={{ color:'#6EE7B7' }}>{success.user?.name}</strong> enrolled ·&nbsp;
                Student ID <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, background:'rgba(16,185,129,0.15)', padding:'2px 7px', borderRadius:5, color:'#6EE7B7' }}>{success.studentId}</span>
              </div>
              <button onClick={() => setSuccess(null)} style={{ marginTop:10, background:'none', border:'none', cursor:'pointer', color:'rgba(110,231,183,0.55)', fontSize:12, fontWeight:700, fontFamily:"'DM Sans',sans-serif", textDecoration:'underline', padding:0 }}>
                Dismiss
              </button>
            </div>
          </div>
        )}

      </div>
    </>
  );
}