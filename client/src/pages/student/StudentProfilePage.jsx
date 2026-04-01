import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { User, Phone, MapPin, Droplets, GraduationCap, BookOpen, Mail, Calendar, Users } from 'lucide-react';

const AMBER = { grad:'linear-gradient(135deg,#D97706,#FCD34D)', glow:'rgba(252,211,77,0.3)' };

export default function StudentProfilePage() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    api.get('/students/my-profile')
      .then(r => { setStudent(r.data.data); setLoading(false); })
      .catch(() => {
        // fallback: get from dashboard
        api.get('/dashboard/student')
          .then(r => { setStudent(r.data.data?.student); setLoading(false); })
          .catch(() => setLoading(false));
      });
  }, []);

  const Card = ({ children, style }) => (
    <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:20, ...style }}>{children}</div>
  );

  const Field = ({ icon, label, value }) => (
    <div style={{ display:'flex', gap:10, padding:'11px 13px', borderRadius:12, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
      <div style={{ color:'var(--text-muted)', flexShrink:0, marginTop:1 }}>{icon}</div>
      <div>
        <div style={{ fontSize:9.5, fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.25)', marginBottom:3, fontFamily:"'DM Sans',sans-serif" }}>{label}</div>
        <div style={{ fontSize:13.5, fontWeight:600, color:'rgba(255,255,255,0.8)', fontFamily:"'DM Sans',sans-serif" }}>{value || <span style={{ color:'rgba(255,255,255,0.2)', fontWeight:400 }}>Not provided</span>}</div>
      </div>
    </div>
  );

  const SectionLabel = ({ children }) => (
    <div style={{ fontSize:10.5, fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif", marginBottom:12 }}>{children}</div>
  );

  if (loading) return (
    <div className="spinner-wrap">
      <div className="spinner" style={{ borderTopColor:'#FCD34D' }}/>
      <p style={{ fontSize:13, color:'var(--text-muted)' }}>Loading profile…</p>
    </div>
  );

  const name    = student?.user?.name || user?.name || 'Student';
  const email   = student?.user?.email || user?.email || '';
  const initial = name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
      <div className="page-header">
        <div>
          <div className="page-breadcrumb" style={{ display:'flex', alignItems:'center', gap:6 }}><User size={14}/> Student · Profile</div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Your complete student information</p>
        </div>
      </div>

      {/* Profile hero card */}
      <Card style={{ padding:'28px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:20, flexWrap:'wrap' }}>
          {/* Avatar */}
          <div style={{ position:'relative', flexShrink:0 }}>
            <div style={{ position:'absolute', inset:-6, borderRadius:22, background:AMBER.grad, opacity:.15, filter:'blur(10px)' }}/>
            <div style={{ position:'relative', width:88, height:88, borderRadius:20, background:AMBER.grad, boxShadow:`0 12px 36px ${AMBER.glow}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:30, color:'#0C0E14', overflow:'hidden' }}>
              {student?.photo ? <img src={student.photo} alt={name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/> : initial}
            </div>
          </div>
          {/* Info */}
          <div style={{ flex:1, minWidth:200 }}>
            <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800, fontSize:24, color:'rgba(255,255,255,0.95)', letterSpacing:'-.03em' }}>{name}</div>
            <div style={{ fontSize:13, color:'var(--text-muted)', marginTop:4, fontFamily:"'DM Sans',sans-serif" }}>{email}</div>
            <div style={{ display:'flex', gap:8, marginTop:12, flexWrap:'wrap' }}>
              {student?.studentId  && <span style={{ fontSize:11.5, fontWeight:700, padding:'4px 12px', borderRadius:99, background:'rgba(252,211,77,0.1)', border:'1px solid rgba(252,211,77,0.25)', color:'#FDE68A', fontFamily:"'DM Sans',sans-serif" }}>ID: {student.studentId}</span>}
              {student?.class?.name && <span style={{ fontSize:11.5, fontWeight:700, padding:'4px 12px', borderRadius:99, background:'rgba(129,140,248,0.1)', border:'1px solid rgba(129,140,248,0.25)', color:'#C4B5FD', fontFamily:"'DM Sans',sans-serif" }}>{student.class.name}</span>}
              {student?.rollNumber && <span style={{ fontSize:11.5, fontWeight:700, padding:'4px 12px', borderRadius:99, background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', color:'rgba(255,255,255,0.5)', fontFamily:"'JetBrains Mono',monospace" }}>Roll #{student.rollNumber}</span>}
              <span style={{ fontSize:11.5, fontWeight:700, padding:'4px 12px', borderRadius:99, background:'rgba(52,211,153,0.1)', border:'1px solid rgba(52,211,153,0.25)', color:'#6EE7B7', fontFamily:"'DM Sans',sans-serif" }}>● Active</span>
            </div>
          </div>
          {/* Blood group */}
          {student?.bloodGroup && (
            <div style={{ textAlign:'center', flexShrink:0 }}>
              <div style={{ fontSize:28, fontWeight:800, color:'#F87171', fontFamily:"'Bricolage Grotesque',sans-serif", letterSpacing:'-.02em' }}>{student.bloodGroup}</div>
              <div style={{ fontSize:10, color:'rgba(255,255,255,0.3)', marginTop:2, fontFamily:"'DM Sans',sans-serif", fontWeight:600, textTransform:'uppercase', letterSpacing:'.08em' }}>Blood Group</div>
            </div>
          )}
        </div>
      </Card>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>

        {/* Personal info */}
        <Card style={{ padding:'22px' }}>
          <SectionLabel>Personal Information</SectionLabel>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            <Field icon={<User size={14}/>}     label="Full Name"      value={name} />
            <Field icon={<Mail size={14}/>}     label="Email"          value={email} />
            <Field icon={<User size={14}/>}     label="Gender"         value={student?.gender} />
            <Field icon={<Droplets size={14}/>} label="Blood Group"    value={student?.bloodGroup} />
            <Field icon={<Phone size={14}/>}    label="Phone"          value={student?.phone} />
            <Field icon={<Calendar size={14}/>} label="Admission Date" value={student?.admissionDate ? new Date(student.admissionDate).toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'}) : null} />
            <Field icon={<MapPin size={14}/>}   label="Address"        value={student?.address} />
          </div>
        </Card>

        <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
          {/* Academic info */}
          <Card style={{ padding:'22px' }}>
            <SectionLabel>Academic Information</SectionLabel>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              <Field icon={<GraduationCap size={14}/>} label="Class"        value={student?.class?.name} />
              <Field icon={<BookOpen size={14}/>}      label="Roll Number"  value={student?.rollNumber} />
              <Field icon={<User size={14}/>}          label="Student ID"   value={student?.studentId} />
            </div>
          </Card>

          {/* Parent info */}
          <Card style={{ padding:'22px' }}>
            <SectionLabel>Parent / Guardian</SectionLabel>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              <Field icon={<Users size={14}/>} label="Parent Name"  value={student?.parentName} />
              <Field icon={<Phone size={14}/>} label="Parent Phone" value={student?.parentPhone} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}