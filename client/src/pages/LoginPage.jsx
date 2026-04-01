import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Hand, GraduationCap, Shield, User, Rocket, CheckCircle, BarChart3, Lock, Smartphone } from "lucide-react";

/* ══════════════════════════════════════════
   ANIMATED MESH CANVAS — role-reactive bg
══════════════════════════════════════════ */
function MeshCanvas({ roleKey }) {
  const canvasRef = useRef(null);
  const rafRef    = useRef(null);
  const palettes  = {
    default: ['#7c3aed','#a855f7','#ec4899','#06b6d4'],
    admin:   ['#7c3aed','#a855f7','#ec4899','#6d28d9'],
    teacher: ['#059669','#10b981','#34d399','#0891b2'],
    student: ['#d97706','#f59e0b','#fbbf24','#ea580c'],
  };
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let W, H, t = 0;
    const resize = () => { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    const draw = () => {
      t += 0.004;
      const cols = palettes[roleKey] || palettes.default;
      ctx.fillStyle = '#080b18'; ctx.fillRect(0, 0, W, H);
      [
        { x: W*0.12+Math.sin(t*0.7)*100, y: H*0.18+Math.cos(t*0.5)*80,  r: Math.min(W,H)*0.65, col: cols[0] },
        { x: W*0.88+Math.cos(t*0.6)*80,  y: H*0.78+Math.sin(t*0.8)*70,  r: Math.min(W,H)*0.55, col: cols[1] },
        { x: W*0.5 +Math.sin(t*0.4)*110, y: H*0.5 +Math.cos(t*0.6)*90,  r: Math.min(W,H)*0.45, col: cols[2] },
        { x: W*0.72+Math.cos(t*0.9)*70,  y: H*0.12+Math.sin(t*0.7)*60,  r: Math.min(W,H)*0.32, col: cols[3] },
      ].forEach(o => {
        const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        g.addColorStop(0, o.col + '22'); g.addColorStop(1, 'transparent');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      });
      // Dot grid
      const gs = 38;
      for (let x = 0; x < W; x += gs) for (let y = 0; y < H; y += gs) {
        const dist = Math.sqrt((x-W/2)**2 + (y-H/2)**2);
        const pulse = Math.sin(t*2 - dist*0.009)*0.5+0.5;
        ctx.globalAlpha = pulse * 0.055;
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath(); ctx.arc(x, y, 1, 0, Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(rafRef.current); ro.disconnect(); };
  }, [roleKey]);
  return <canvas ref={canvasRef} style={{ position:'absolute', inset:0, width:'100%', height:'100%', display:'block' }} />;
}

/* ══════════════════════════════════════════
   CSS
══════════════════════════════════════════ */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

  .root {
    font-family: 'DM Sans', sans-serif;
    min-height: 100vh;
    display: grid;
    grid-template-columns: 1.1fr 0.9fr;
    background: #080b18;
    color: #fff;
    overflow: hidden;
  }
  @media(max-width:1024px) { .root { grid-template-columns: 1fr; } }

  /* ━━━━━━━━━━━━━━━━━━━━━━
     LEFT PANEL
  ━━━━━━━━━━━━━━━━━━━━━━ */
  .l-panel {
    position: relative; overflow: hidden;
    display: flex; flex-direction: column;
    justify-content: space-between;
    padding: 48px 56px 52px;
    min-height: 100vh;
  }
  @media(max-width:1024px) { .l-panel { display: none; } }

  .l-panel-overlay {
    position: absolute; inset: 0; pointer-events: none; z-index: 1;
    background: linear-gradient(170deg, rgba(8,11,24,0.15) 0%, rgba(8,11,24,0) 40%, rgba(8,11,24,0.5) 100%);
  }

  /* diagonal accent bar */
  .l-accent-bar {
    position: absolute; top: 0; right: -60px;
    width: 140px; height: 100%; pointer-events: none; z-index: 1;
    background: linear-gradient(180deg, var(--glow-a) 0%, transparent 60%);
    transform: skewX(-4deg);
    opacity: 0.18;
  }

  .l-top { position: relative; z-index: 2; }
  .l-mid { position: relative; z-index: 2; }
  .l-bot { position: relative; z-index: 2; }

  /* ── brand lockup ── */
  .brand {
    display: flex; align-items: center; gap: 14px; margin-bottom: 60px;
  }
  .brand-icon {
    width: 48px; height: 48px; border-radius: 16px;
    background: var(--role-grad);
    display: flex; align-items: center; justify-content: center; color: #fff;
    box-shadow: 0 10px 36px var(--glow-a);
    transition: transform 0.4s cubic-bezier(0.34,1.56,0.64,1);
    flex-shrink: 0;
  }
  .brand-icon:hover { transform: scale(1.1) rotate(-10deg); }
  .brand-name {
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 22px; font-weight: 800; letter-spacing: -0.05em; color: #fff;
  }
  .brand-sub {
    font-size: 9.5px; font-weight: 600; letter-spacing: 0.22em;
    text-transform: uppercase; color: rgba(255,255,255,0.2); margin-top: 3px;
  }

  /* ── status badge ── */
  .status-badge {
    display: inline-flex; align-items: center; gap: 8px;
    background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
    border-radius: 99px; padding: 7px 16px; margin-bottom: 30px;
    font-size: 11px; font-weight: 600; letter-spacing: 0.04em;
    color: rgba(255,255,255,0.45); backdrop-filter: blur(12px);
  }
  .status-dot {
    width: 7px; height: 7px; border-radius: 50%;
    background: #34d399; box-shadow: 0 0 10px #34d399;
    animation: blink 2.2s ease-in-out infinite;
  }
  @keyframes blink { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.6;transform:scale(1.5)} }

  /* ── headline ── */
  .headline {
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: clamp(2.5rem,3.8vw,3.4rem);
    font-weight: 800; line-height: 1.04; letter-spacing: -0.045em;
    color: #fff; margin-bottom: 20px;
  }
  .headline-accent {
    background: var(--role-grad);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    background-clip: text; transition: background 0.7s ease;
  }
  .l-desc {
    font-size: 15px; color: rgba(255,255,255,0.36);
    line-height: 1.8; font-weight: 300; max-width: 380px; margin-bottom: 36px;
  }

  /* ── feature chips ── */
  .chips { display: flex; flex-wrap: wrap; gap: 9px; }
  .chip {
    display: inline-flex; align-items: center; gap: 7px;
    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09);
    border-radius: 99px; padding: 7px 14px;
    font-size: 12px; font-weight: 500; color: rgba(255,255,255,0.5);
    backdrop-filter: blur(10px); white-space: nowrap;
    transition: all 0.22s ease; cursor: default;
  }
  .chip:hover { background: rgba(255,255,255,0.1); color: #fff; transform: translateY(-2px); }
  .chip svg { flex-shrink: 0; }

  /* ── stat cards ── */
  .stat-row {
    display: grid; grid-template-columns: repeat(3,1fr); gap: 11px;
  }
  .stat-card {
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 18px; padding: 20px 14px;
    text-align: center; backdrop-filter: blur(14px);
    transition: all 0.22s ease;
    position: relative; overflow: hidden;
  }
  .stat-card::before {
    content: ''; position: absolute; inset: 0;
    background: var(--role-grad); opacity: 0;
    transition: opacity 0.22s ease;
  }
  .stat-card:hover::before { opacity: 0.05; }
  .stat-card:hover { border-color: rgba(255,255,255,0.14); transform: translateY(-4px); box-shadow: 0 16px 40px rgba(0,0,0,0.3); }
  .stat-icon-wrap { color: rgba(255,255,255,0.22); display: flex; justify-content: center; margin-bottom: 10px; }
  .stat-val { font-family: 'Bricolage Grotesque', sans-serif; font-size: 23px; font-weight: 800; color: #fff; letter-spacing: -0.03em; }
  .stat-lbl { font-size: 11px; color: rgba(255,255,255,0.32); margin-top: 5px; font-weight: 500; }
  .stat-tagline {
    margin-top: 22px; font-size: 11.5px; color: rgba(255,255,255,0.16);
    letter-spacing: 0.1em; text-transform: uppercase;
    font-weight: 600;
  }

  /* ━━━━━━━━━━━━━━━━━━━━━━
     RIGHT PANEL
  ━━━━━━━━━━━━━━━━━━━━━━ */
  .r-panel {
    display: flex; align-items: center; justify-content: center;
    padding: 40px 24px; min-height: 100vh;
    background: #0d1025;
    position: relative; overflow: hidden;
  }

  /* ambient glows */
  .r-panel::before {
    content: ''; position: absolute; inset: 0; pointer-events: none;
    background:
      radial-gradient(ellipse 70% 55% at 80% 5%,  var(--glow-a) 0%, transparent 65%),
      radial-gradient(ellipse 55% 45% at 15% 95%, var(--glow-b) 0%, transparent 65%);
    transition: background 0.9s ease;
  }
  /* subtle grid */
  .r-panel::after {
    content: ''; position: absolute; inset: 0; pointer-events: none;
    background-image:
      linear-gradient(rgba(255,255,255,0.013) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.013) 1px, transparent 1px);
    background-size: 44px 44px;
    mask-image: radial-gradient(ellipse 85% 85% at 50% 50%, black, transparent);
    -webkit-mask-image: radial-gradient(ellipse 85% 85% at 50% 50%, black, transparent);
  }

  /* ── form card ── */
  .form-card {
    position: relative; z-index: 2;
    width: 100%; max-width: 430px;
  }

  /* mobile brand */
  .mob-brand {
    display: none; align-items: center; gap: 12px; margin-bottom: 34px;
  }
  @media(max-width:1024px){ .mob-brand { display: flex; } }

  /* ── welcome block ── */
  .welcome-head {
    font-family: 'Bricolage Grotesque', sans-serif;
    font-weight: 800; font-size: 28px; color: #fff;
    letter-spacing: -0.045em; line-height: 1.1;
    display: flex; align-items: center; gap: 11px;
    margin-bottom: 7px;
  }
  .welcome-sub {
    font-size: 13.5px; color: rgba(255,255,255,0.3);
    margin-bottom: 26px; font-weight: 400; line-height: 1.5;
  }

  /* ── error ── */
  .err-box {
    background: rgba(239,68,68,0.07);
    border: 1px solid rgba(239,68,68,0.22);
    border-radius: 13px; padding: 13px 16px;
    display: flex; align-items: flex-start; gap: 11px;
    margin-bottom: 18px;
    animation: shake 0.42s cubic-bezier(0.36,0.07,0.19,0.97);
  }
  @keyframes shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-6px)} 40%{transform:translateX(6px)} 60%{transform:translateX(-4px)} 80%{transform:translateX(4px)} }
  .err-ico { width:20px;height:20px;border-radius:50%;background:rgba(239,68,68,0.14);display:flex;align-items:center;justify-content:center;font-size:10px;flex-shrink:0;margin-top:1px;color:#fca5a5; }
  .err-txt { font-size:13px;color:#fca5a5;font-weight:500;line-height:1.45; }

  /* ── glass form container ── */
  .glass-wrap {
    background: rgba(255,255,255,0.028);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 22px; padding: 26px;
    backdrop-filter: blur(24px);
    box-shadow: 0 24px 64px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.07);
    margin-bottom: 12px;
  }

  /* ── fields ── */
  .f-label {
    font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 700;
    letter-spacing: 0.08em; text-transform: uppercase;
    color: rgba(255,255,255,0.3); margin-bottom: 8px; display: block;
  }
  .f-wrap { position: relative; margin-bottom: 16px; }
  .f-wrap:last-of-type { margin-bottom: 0; }
  .f-ico {
    position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
    color: rgba(255,255,255,0.2); pointer-events: none; transition: color 0.22s;
    display: flex; align-items: center;
  }
  .f-input {
    width: 100%;
    background: rgba(255,255,255,0.045);
    border: 1.5px solid rgba(255,255,255,0.09);
    border-radius: 13px; padding: 13px 14px 13px 43px;
    font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 400;
    color: #fff; outline: none; transition: all 0.22s ease;
    caret-color: var(--acc);
  }
  .f-input::placeholder { color: rgba(255,255,255,0.17); }
  .f-input:focus {
    background: rgba(255,255,255,0.07);
    border-color: var(--acc);
    box-shadow: 0 0 0 3.5px var(--glow-a);
  }
  .f-wrap:focus-within .f-ico { color: var(--acc); }
  .eye-btn {
    position: absolute; right: 13px; top: 50%; transform: translateY(-50%);
    background: none; border: none; cursor: pointer;
    color: rgba(255,255,255,0.22); padding: 4px; display: flex;
    transition: color 0.2s ease;
  }
  .eye-btn:hover { color: rgba(255,255,255,0.6); }

  /* ── submit ── */
  .submit-btn {
    width: 100%; margin-top: 22px; padding: 14.5px;
    background: var(--role-grad);
    border: none; border-radius: 13px; cursor: pointer;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 15px; font-weight: 700; letter-spacing: -0.01em; color: #fff;
    display: flex; align-items: center; justify-content: center; gap: 9px;
    box-shadow: 0 10px 36px var(--glow-btn);
    transition: all 0.26s cubic-bezier(0.22,1,0.36,1);
    position: relative; overflow: hidden;
  }
  .submit-btn::before {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.14), transparent);
    pointer-events: none;
  }
  .submit-btn::after {
    content: ''; position: absolute; inset: 0;
    background: rgba(255,255,255,0);
    transition: background 0.22s ease; pointer-events: none;
  }
  .submit-btn:hover:not(:disabled)::after { background: rgba(255,255,255,0.06); }
  .submit-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 18px 50px var(--glow-btn); }
  .submit-btn:active:not(:disabled) { transform: translateY(0); }
  .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
  .spin { width:15px;height:15px;border-radius:50%;border:2px solid rgba(255,255,255,0.25);border-top-color:#fff;animation:spinIt 0.7s linear infinite; }
  @keyframes spinIt { to { transform:rotate(360deg); } }

  /* ── divider ── */
  .divider { display:flex;align-items:center;gap:12px;margin:18px 0; }
  .div-line { flex:1;height:1px;background:rgba(255,255,255,0.07); }
  .div-txt { font-size:11px;color:rgba(255,255,255,0.2);font-family:'DM Sans',sans-serif;font-weight:500;white-space:nowrap; }

  /* ── role selector ── */
  .role-wrap {
    background: rgba(255,255,255,0.025);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 20px; padding: 18px;
    backdrop-filter: blur(20px);
  }
  .role-title {
    font-family:'DM Sans',sans-serif; font-size:10.5px; font-weight:700;
    letter-spacing:0.12em; text-transform:uppercase;
    color:rgba(255,255,255,0.22); text-align:center; margin-bottom:14px;
  }
  .role-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:9px; }
  .role-btn {
    display:flex; flex-direction:column; align-items:center; gap:8px;
    padding:15px 10px; border-radius:15px;
    border:1.5px solid rgba(255,255,255,0.08);
    background:rgba(255,255,255,0.02);
    cursor:pointer; transition:all 0.26s cubic-bezier(0.22,1,0.36,1);
    position:relative; overflow:hidden;
  }
  .role-btn::before { content:'';position:absolute;inset:0;border-radius:14px;background:var(--role-grad);opacity:0;transition:opacity 0.26s ease; }
  .role-btn:hover { background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.14);transform:translateY(-3px);box-shadow:0 10px 28px rgba(0,0,0,0.3); }
  .role-btn.active { transform:translateY(-3px); box-shadow:0 10px 28px rgba(0,0,0,0.3); }
  .role-btn.active::before { opacity:0.09; }
  .role-ico {
    width:44px; height:44px; border-radius:13px;
    display:flex; align-items:center; justify-content:center; color:#fff;
    transition:transform 0.26s cubic-bezier(0.34,1.56,0.64,1);
    position:relative; z-index:1;
  }
  .role-btn:hover .role-ico, .role-btn.active .role-ico { transform:scale(1.13) rotate(-6deg); }
  .role-lbl {
    font-family:'DM Sans',sans-serif; font-size:12px; font-weight:600;
    color:rgba(255,255,255,0.4); letter-spacing:0.01em; transition:color 0.2s;
    position:relative; z-index:1;
  }
  .role-btn:hover .role-lbl, .role-btn.active .role-lbl { color:#fff; }
  .role-badge {
    font-family:'DM Sans',sans-serif; font-size:9.5px; font-weight:700;
    letter-spacing:0.04em; padding:2px 9px; border-radius:99px;
    background:var(--role-grad); color:#fff;
    animation:popIn 0.3s cubic-bezier(0.34,1.56,0.64,1);
    position:relative; z-index:1;
  }
  @keyframes popIn { from{transform:scale(0);opacity:0} to{transform:scale(1);opacity:1} }
  .role-hint { font-size:9.5px;color:rgba(255,255,255,0.2);position:relative;z-index:1; }
  .role-tip { text-align:center;margin-top:11px;font-size:11px;color:rgba(255,255,255,0.18);font-family:'DM Sans',sans-serif; }

  /* ── footer ── */
  .pg-footer { text-align:center;font-size:11px;color:rgba(255,255,255,0.14);font-family:'DM Sans',sans-serif;margin-top:22px;letter-spacing:0.03em; }

  /* ── stagger reveal ── */
  .reveal {
    opacity:0; animation:revealUp 0.65s cubic-bezier(0.22,1,0.36,1) forwards;
  }
  @keyframes revealUp {
    from { opacity:0; transform:translateY(20px); }
    to   { opacity:1; transform:translateY(0); }
  }
`;

/* ══════════════════════════════════════════
   DATA
══════════════════════════════════════════ */
const roleThemes = {
  default: { grad:'linear-gradient(135deg,#7c3aed,#a855f7,#ec4899)', acc:'#a855f7', glowA:'rgba(168,85,247,0.16)', glowB:'rgba(236,72,153,0.1)', glowBtn:'rgba(168,85,247,0.45)' },
  admin:   { grad:'linear-gradient(135deg,#7c3aed,#a855f7,#ec4899)', acc:'#a855f7', glowA:'rgba(168,85,247,0.16)', glowB:'rgba(236,72,153,0.1)', glowBtn:'rgba(168,85,247,0.45)' },
  teacher: { grad:'linear-gradient(135deg,#059669,#10b981,#34d399)',  acc:'#10b981', glowA:'rgba(16,185,129,0.16)',  glowB:'rgba(52,211,153,0.1)',  glowBtn:'rgba(16,185,129,0.45)'  },
  student: { grad:'linear-gradient(135deg,#d97706,#f59e0b,#fcd34d)',  acc:'#f59e0b', glowA:'rgba(245,158,11,0.16)',  glowB:'rgba(252,211,77,0.1)',   glowBtn:'rgba(245,158,11,0.45)'  },
};

const roles = [
  { key:'admin',   icon:<Shield size={20}/>,  label:'Admin',   grad:'linear-gradient(135deg,#7c3aed,#a855f7)' },
  { key:'teacher', icon:<User size={20}/>,    label:'Teacher', grad:'linear-gradient(135deg,#059669,#10b981)' },
  { key:'student', icon:<Rocket size={20}/>,  label:'Student', grad:'linear-gradient(135deg,#d97706,#f59e0b)' },
];

const chips = [
  { icon:<CheckCircle size={13}/>, text:'Smart Attendance' },
  { icon:<BarChart3 size={13}/>,   text:'Grade Analytics'  },
  { icon:<Lock size={13}/>,        text:'Role-Based Access' },
  { icon:<Smartphone size={13}/>,  text:'Mobile Ready'     },
];

const stats = [
  { v:'2,500+', l:'Students', icon:<User size={18}/> },
  { v:'150+',   l:'Teachers', icon:<GraduationCap size={18}/> },
  { v:'98.5%',  l:'Uptime',   icon:<Rocket size={18}/> },
];

/* ══════════════════════════════════════════
   COMPONENT
══════════════════════════════════════════ */
export default function LoginPage() {
  const [form,       setForm]       = useState({ email:'', password:'' });
  const [error,      setError]      = useState('');
  const [loading,    setLoading]    = useState(false);
  const [showPass,   setShowPass]   = useState(false);
  const [activeRole, setActiveRole] = useState(null);
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const theme   = roleThemes[activeRole] || roleThemes.default;
  const cssVars = {
    '--role-grad': theme.grad,
    '--acc':       theme.acc,
    '--glow-a':    theme.glowA,
    '--glow-b':    theme.glowB,
    '--glow-btn':  theme.glowBtn,
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const data = await login(form.email, form.password);
      const role = data.user.role;
      navigate(role==='admin'?'/admin/dashboard':role==='teacher'?'/teacher/dashboard':'/student/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally { setLoading(false); }
  };

  const fillDemo = (key) => {
    const creds = {
      admin:   { email:'admin@gmail.com',   password:'admin123'   },
      teacher: { email:'teacher@gmail.com', password:'teacher123' },
      student: { email:'student@gmail.com', password:'student123' },
    };
    setForm(creds[key]); setActiveRole(key); setError('');
  };

  return (
    <>
      <style>{css}</style>
      <div className="root" style={cssVars}>

        {/* ═══════ LEFT PANEL ═══════ */}
        <div className="l-panel">
          <MeshCanvas roleKey={activeRole} />
          <div className="l-panel-overlay" />
          <div className="l-accent-bar" />

          {/* Brand */}
          <div className="l-top">
            <div className="brand reveal" style={{ animationDelay:'0ms' }}>
              <div className="brand-icon"><GraduationCap size={23}/></div>
              <div>
                <div className="brand-name">CampusFlow</div>
                <div className="brand-sub">School Management</div>
              </div>
            </div>
          </div>

          {/* Mid */}
          <div className="l-mid">
            <div className="reveal" style={{ animationDelay:'70ms', marginBottom:26 }}>
              <span className="status-badge">
                <span className="status-dot"/>
                Live · Academic Year 2025–26
              </span>
            </div>

            <h2 className="headline reveal" style={{ animationDelay:'130ms', marginBottom:18 }}>
              Empower every<br/>
              <span className="headline-accent">mind that matters.</span>
            </h2>

            <p className="l-desc reveal" style={{ animationDelay:'185ms' }}>
              One intelligent platform for attendance, grades, fees, and insights — built for schools that believe in better.
            </p>

            <div className="chips reveal" style={{ animationDelay:'240ms' }}>
              {chips.map(c => (
                <span key={c.text} className="chip">
                  <span style={{ display:'flex', alignItems:'center', color:'var(--acc)' }}>{c.icon}</span>
                  {c.text}
                </span>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="l-bot">
            <div className="stat-row reveal" style={{ animationDelay:'300ms' }}>
              {stats.map(s => (
                <div key={s.l} className="stat-card">
                  <div className="stat-icon-wrap">{s.icon}</div>
                  <div className="stat-val">{s.v}</div>
                  <div className="stat-lbl">{s.l}</div>
                </div>
              ))}
            </div>
            <p className="stat-tagline reveal" style={{ animationDelay:'360ms' }}>
              Trusted by 50+ schools across India
            </p>
          </div>
        </div>

        {/* ═══════ RIGHT PANEL ═══════ */}
        <div className="r-panel">
          <div className="form-card">

            {/* Mobile brand */}
            <div className="mob-brand reveal" style={{ animationDelay:'0ms' }}>
              <div className="brand-icon" style={{ width:42, height:42, borderRadius:13 }}>
                <GraduationCap size={20}/>
              </div>
              <div>
                <div className="brand-name" style={{ fontSize:20 }}>CampusFlow</div>
                <div className="brand-sub">School Management</div>
              </div>
            </div>

            {/* Welcome */}
            <div className="reveal" style={{ animationDelay:'50ms', marginBottom:24 }}>
              <h1 className="welcome-head">
                <Hand size={24} strokeWidth={2.5} style={{ color:theme.acc, flexShrink:0 }}/>
                Welcome back
              </h1>
              <p className="welcome-sub">Sign in to access your school portal</p>
            </div>

            {/* Error */}
            {error && (
              <div className="err-box">
                <div className="err-ico">✕</div>
                <p className="err-txt">{error}</p>
              </div>
            )}

            {/* Form */}
            <div className="glass-wrap reveal" style={{ animationDelay:'100ms' }}>
              <form onSubmit={handleSubmit}>
                <div>
                  <label className="f-label">Email Address</label>
                  <div className="f-wrap">
                    <span className="f-ico">
                      <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                    </span>
                    <input type="email" className="f-input" placeholder="you@school.edu"
                      value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} required/>
                  </div>
                </div>

                <div>
                  <label className="f-label" style={{ marginTop:4, display:'block' }}>Password</label>
                  <div className="f-wrap" style={{ marginBottom:0 }}>
                    <span className="f-ico">
                      <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                    </span>
                    <input type={showPass?'text':'password'} className="f-input"
                      placeholder="••••••••" style={{ paddingRight:44 }}
                      value={form.password} onChange={e=>setForm(p=>({...p,password:e.target.value}))} required/>
                    <button type="button" className="eye-btn" onClick={()=>setShowPass(v=>!v)}>
                      {showPass
                        ? <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/></svg>
                        : <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                      }
                    </button>
                  </div>
                </div>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading
                    ? <><div className="spin"/>Signing in…</>
                    : <>Sign In to Dashboard <span style={{ fontSize:16, marginLeft:2 }}>→</span></>
                  }
                </button>
              </form>
            </div>

            {/* Divider */}
            <div className="divider reveal" style={{ animationDelay:'150ms' }}>
              <div className="div-line"/><span className="div-txt">Or try a demo account</span><div className="div-line"/>
            </div>

            {/* Role selector */}
            <div className="role-wrap reveal" style={{ animationDelay:'190ms' }}>
              <p className="role-title">Select your role</p>
              <div className="role-grid">
                {roles.map(r => (
                  <button key={r.key}
                    className={`role-btn${activeRole===r.key?' active':''}`}
                    onClick={()=>fillDemo(r.key)}
                    style={activeRole===r.key ? { borderColor:theme.acc } : {}}>
                    <div className="role-ico" style={{ background:r.grad }}>{r.icon}</div>
                    <span className="role-lbl">{r.label}</span>
                    {activeRole===r.key
                      ? <span className="role-badge">Ready ✓</span>
                      : <span className="role-hint">tap to fill</span>
                    }
                  </button>
                ))}
              </div>
              <p className="role-tip">Pick a role → credentials auto-fill → Sign In</p>
            </div>

            <p className="pg-footer">© 2025 CampusFlow · School Management Platform</p>
          </div>
        </div>

      </div>
    </>
  );
}