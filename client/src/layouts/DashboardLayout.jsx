import { useState, useEffect, useRef, useCallback } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import AnnouncementBell from '../components/AnnouncementBell';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import api from '../services/api';

const adminNav = [
  { to: '/admin/dashboard',   icon: HomeIcon,   label: 'Dashboard',   badge: null },
  { to: '/admin/students',    icon: UsersIcon,  label: 'Students',    badge: null },
  { to: '/admin/teachers',    icon: TeachIcon,  label: 'Teachers',    badge: null },
  { to: '/admin/classes',     icon: ClassIcon,  label: 'Classes',     badge: null },
  { to: '/admin/subjects',    icon: BookIcon,   label: 'Subjects',    badge: null },
  { to: '/admin/attendance',  icon: CheckIcon,  label: 'Attendance',  badge: null },
  { to: '/admin/fees',        icon: ChartIcon,  label: 'Fees',        badge: null },
  { to: '/admin/admission',   icon: PlusIcon,   label: 'Admission',   badge: 'New' },
  { to: '/admin/create-user', icon: PersonIcon, label: 'Create User', badge: null },
  { to: '/admin/timetable',    icon: ClassIcon,  label: 'Timetable',   badge: null },
  { to: '/admin/announcements', icon: BellIcon,   label: 'Announcements', badge: null },
  { to: '/admin/settings',     icon: PersonIcon, label: 'Settings',      badge: null },
];
const teacherNav = [
  { to: '/teacher/dashboard',  icon: HomeIcon,  label: 'Dashboard',    badge: null },
  { to: '/teacher/attendance', icon: CheckIcon, label: 'Attendance',   badge: null },
  { to: '/teacher/marks',      icon: ChartIcon, label: 'Upload Marks', badge: null },
  { to: '/teacher/timetable',   icon: ClassIcon, label: 'Timetable',    badge: null },
  { to: '/teacher/materials',   icon: BookIcon,  label: 'Study Material', badge: null },
  { to: '/teacher/students',    icon: UsersIcon, label: 'My Students',    badge: null },
  { to: '/teacher/performance',  icon: ChartIcon, label: 'Performance',    badge: null },
];
const studentNav = [
  { to: '/student/dashboard',  icon: HomeIcon,   label: 'Dashboard',  badge: null },
  { to: '/student/attendance', icon: CalIcon,    label: 'Attendance', badge: null },
  { to: '/student/marks',      icon: ChartIcon,  label: 'My Marks',   badge: null },
  { to: '/student/profile',    icon: PersonIcon, label: 'Profile',    badge: null },
  { to: '/student/timetable',  icon: ClassIcon,  label: 'Timetable',  badge: null },
  { to: '/student/materials',  icon: BookIcon,   label: 'Materials',  badge: null },
];

/* ── Lucide-style icons ── */
function HomeIcon({ size=15 })         { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>; }
function UsersIcon({ size=15 })        { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>; }
function TeachIcon({ size=15 })        { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>; }
function ClassIcon({ size=15 })        { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>; }
function BookIcon({ size=15 })         { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>; }
function PlusIcon({ size=15 })         { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>; }
function CheckIcon({ size=15 })        { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>; }
function ChartIcon({ size=15 })        { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>; }
function CalIcon({ size=15 })          { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>; }
function PersonIcon({ size=15 })       { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>; }
function LogoutIcon({ size=14 })       { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>; }
function BellIcon({ size=15 })         { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>; }
function MenuIcon({ size=17 })         { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="15" y2="18"/></svg>; }
function SearchIcon({ size=13 })       { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>; }
function HandWaveIcon({ size=13 })     { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"/><path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>; }
function GraduationCapIcon({ size=18 }){ return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>; }
function ShieldIcon({ size=11 })       { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>; }
function ZapIcon({ size=11 })          { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>; }
function SparkleIcon({ size=11 })      { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/></svg>; }
function XIcon({ size=13 })            { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>; }
function ArrowRightIcon({ size=12 })   { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>; }
function HashIcon({ size=12 })         { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>; }

/* ════════════════════════════════════════════════
   NOTIFICATION PANEL
════════════════════════════════════════════════ */
function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

/* icon → inline SVG map for activity feed */
const activityIconMap = {
  graduation: ({ size=16, color='currentColor' }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>,
  user:       ({ size=16, color='currentColor' }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  users:      ({ size=16, color='currentColor' }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  monitor:    ({ size=16, color='currentColor' }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>,
  book:       ({ size=16, color='currentColor' }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
  zap:        ({ size=16, color='currentColor' }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
};

const activityColorMap = {
  indigo: { rgb:'129,140,248', text:'#C7D2FE' },
  emerald:{ rgb:'52,211,153',  text:'#6EE7B7' },
  amber:  { rgb:'252,211,77',  text:'#FDE68A' },
  pink:   { rgb:'244,114,182', text:'#FBCFE8' },
  blue:   { rgb:'96,165,250',  text:'#BFDBFE' },
};

function NotificationPanel({ open, onClose, rc, userRole }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [read, setRead]             = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('activity_read') || '[]')); }
    catch { return new Set(); }
  });
  const panelRef = useRef(null);
  const navigate = useNavigate();

  /* Close on outside click */
  useEffect(() => {
    if (!open) return;
    const handler = e => {
      if (panelRef.current && !panelRef.current.contains(e.target)) onClose();
    };
    setTimeout(() => document.addEventListener('mousedown', handler), 0);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose]);

  /* Close on Escape */
  useEffect(() => {
    if (!open) return;
    const handler = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  /* Fetch real activity from backend */
  useEffect(() => {
    if (!open) return;
    setLoading(true);
    const endpoint = `/activity/${userRole}`;
    api.get(endpoint)
      .then(res => { setActivities(res.data.data || []); })
      .catch(() => setActivities([]))
      .finally(() => setLoading(false));
  }, [open, userRole]);

  const unreadCount = activities.filter(n => !read.has(n.id)).length;

  const markAllRead = () => {
    const all = new Set(activities.map(n => n.id));
    setRead(all);
    localStorage.setItem('activity_read', JSON.stringify([...all]));
  };

  const markRead = (id) => {
    const next = new Set([...read, id]);
    setRead(next);
    localStorage.setItem('activity_read', JSON.stringify([...next]));
  };

  const handleClick = (n) => {
    markRead(n.id);
    const rolePrefix = userRole === 'admin' ? '/admin' : userRole === 'teacher' ? '/teacher' : '/student';
    const dest = n.type === 'admission' ? `${rolePrefix}/students`
               : n.type === 'teacher'   ? `${rolePrefix}/teachers`
               : n.type === 'class'     ? `${rolePrefix}/classes`
               : n.type === 'subject'   ? `${rolePrefix}/subjects`
               : `${rolePrefix}/dashboard`;
    navigate(dest);
    onClose();
  };

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      style={{
        position:'absolute', top:'calc(100% + 10px)', right:0,
        width:360, zIndex:300,
        background:'#131520',
        border:'1px solid rgba(255,255,255,0.1)',
        borderRadius:16,
        boxShadow:'0 24px 64px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.04)',
        overflow:'hidden',
        animation:'scaleUp 0.2s cubic-bezier(0.22,1,0.36,1)',
        transformOrigin:'top right',
      }}
    >
      {/* Header */}
      <div style={{ padding:'16px 18px 14px', borderBottom:'1px solid rgba(255,255,255,0.07)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:9 }}>
          <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15, color:'rgba(255,255,255,0.9)', letterSpacing:'-0.03em' }}>Notifications</div>
          {unreadCount > 0 && (
            <span style={{ fontSize:10.5, fontWeight:700, padding:'2px 7px', borderRadius:99, background:`rgba(${rc.accentRgb},0.15)`, color:rc.accentText, border:`1px solid rgba(${rc.accentRgb},0.25)` }}>
              {unreadCount} new
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            style={{ fontSize:11.5, fontWeight:600, color:`rgba(${rc.accentRgb},0.8)`, background:'none', border:'none', cursor:'pointer', padding:'3px 7px', borderRadius:6, transition:'all 150ms' }}
            onMouseEnter={e => e.currentTarget.style.background=`rgba(${rc.accentRgb},0.1)`}
            onMouseLeave={e => e.currentTarget.style.background='none'}
          >
            Mark all read
          </button>
        )}
      </div>

      {/* List */}
      <div style={{ maxHeight:380, overflowY:'auto', padding:'6px 8px' }}>
        {loading ? (
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 0', gap:10 }}>
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={rc.accent} strokeWidth={2} strokeLinecap="round" style={{ animation:'spin 0.7s linear infinite' }}>
              <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
            </svg>
            <span style={{ fontSize:13, color:'rgba(255,255,255,0.3)' }}>Loading activity…</span>
          </div>
        ) : activities.length === 0 ? (
          <div style={{ textAlign:'center', padding:'40px 20px' }}>
            <div style={{ fontSize:36, opacity:0.15, marginBottom:10, lineHeight:1 }}>
              <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            </div>
            <div style={{ fontSize:13.5, fontWeight:600, color:'rgba(255,255,255,0.25)' }}>No activity yet</div>
            <div style={{ fontSize:12, color:'rgba(255,255,255,0.15)', marginTop:4 }}>Actions will appear here</div>
          </div>
        ) : activities.map(n => {
          const isUnread = !read.has(n.id);
          const col = activityColorMap[n.color] || activityColorMap.indigo;
          const IconComp = activityIconMap[n.icon] || activityIconMap.zap;
          return (
            <div
              key={n.id}
              onClick={() => handleClick(n)}
              style={{
                display:'flex', alignItems:'flex-start', gap:11,
                padding:'11px 12px', borderRadius:10, marginBottom:2,
                background: isUnread ? `rgba(${col.rgb},0.07)` : 'transparent',
                border:`1px solid ${isUnread ? `rgba(${col.rgb},0.14)` : 'transparent'}`,
                cursor:'pointer', transition:'all 140ms', position:'relative',
              }}
              onMouseEnter={e => { e.currentTarget.style.background=`rgba(${col.rgb},0.12)`; }}
              onMouseLeave={e => { e.currentTarget.style.background = isUnread ? `rgba(${col.rgb},0.07)` : 'transparent'; }}
            >
              {/* Unread dot */}
              {isUnread && (
                <span style={{ position:'absolute', top:13, right:13, width:6, height:6, borderRadius:'50%', background:`rgb(${col.rgb})`, boxShadow:`0 0 8px rgba(${col.rgb},0.7)`, flexShrink:0 }} />
              )}

              {/* Icon pill */}
              <div style={{ width:36, height:36, borderRadius:10, background:`rgba(${col.rgb},0.12)`, border:`1px solid rgba(${col.rgb},0.22)`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <IconComp size={16} color={col.text} />
              </div>

              {/* Text */}
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, fontWeight: isUnread ? 600 : 500, color: isUnread ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.5)', lineHeight:1.35 }}>{n.title}</div>
                <div style={{ fontSize:12.5, color:`rgba(${col.rgb},0.85)`, marginTop:2, fontWeight:500, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{n.body}</div>
                <div style={{ fontSize:11, color:'rgba(255,255,255,0.22)', marginTop:3, display:'flex', alignItems:'center', gap:5 }}>
                  <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{n.meta}</span>
                  <span style={{ opacity:0.4, flexShrink:0 }}>·</span>
                  <span style={{ flexShrink:0 }}>{timeAgo(n.time)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div style={{ padding:'10px 18px', borderTop:'1px solid rgba(255,255,255,0.06)', background:'rgba(0,0,0,0.2)', textAlign:'center' }}>
        <span style={{ fontSize:11.5, color:`rgba(${rc.accentRgb},0.6)`, fontWeight:600 }}>
          {activities.length} activit{activities.length !== 1 ? 'ies' : 'y'} · Live from database
        </span>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════
   PROFILE DROPDOWN
════════════════════════════════════════════════ */
function ProfileDropdown({ open, onClose, rc, user, logout, navigate, avatarPhoto, setAvatarPhoto }) {
  const [tab, setTab]           = useState('info');    // 'info' | 'password'
  const [form, setForm]         = useState({ name: user?.name || '', email: user?.email || '' });
  const [pwForm, setPwForm]     = useState({ current: '', next: '', confirm: '' });
  const [saving, setSaving]     = useState(false);
  const [msg, setMsg]           = useState(null);      // { type:'success'|'error', text }
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext]       = useState(false);
  const panelRef = useRef(null);

  const handlePhotoUpload = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const b64 = reader.result;
      setAvatarPhoto(b64);
      localStorage.setItem('avatarPhoto_' + (user?.email || user?.id || 'admin'), b64);
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setAvatarPhoto(null);
    localStorage.removeItem('avatarPhoto_' + (user?.email || user?.id || 'admin'));
  };

  /* Sync form if user changes */
  useEffect(() => { setForm({ name: user?.name || '', email: user?.email || '' }); }, [user]);

  /* Close on outside click */
  useEffect(() => {
    if (!open) return;
    const h = e => { if (panelRef.current && !panelRef.current.contains(e.target)) onClose(); };
    setTimeout(() => document.addEventListener('mousedown', h), 0);
    return () => document.removeEventListener('mousedown', h);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const h = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);

  /* Reset msg after 3s */
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 3500);
    return () => clearTimeout(t);
  }, [msg]);

  const saveProfile = async () => {
    if (!form.name.trim() || !form.email.trim()) return setMsg({ type:'error', text:'Name and email are required' });
    setSaving(true); setMsg(null);
    try {
      await api.put('/auth/profile', { name: form.name.trim(), email: form.email.trim() });
      setMsg({ type:'success', text:'Profile updated successfully!' });
    } catch (err) {
      setMsg({ type:'error', text: err.response?.data?.message || 'Failed to update' });
    }
    setSaving(false);
  };

  const savePassword = async () => {
    if (!pwForm.current || !pwForm.next) return setMsg({ type:'error', text:'Fill in both fields' });
    if (pwForm.next !== pwForm.confirm)  return setMsg({ type:'error', text:'New passwords do not match' });
    if (pwForm.next.length < 6)          return setMsg({ type:'error', text:'Password must be at least 6 characters' });
    setSaving(true); setMsg(null);
    try {
      await api.put('/auth/change-password', { currentPassword: pwForm.current, newPassword: pwForm.next });
      setMsg({ type:'success', text:'Password changed successfully!' });
      setPwForm({ current:'', next:'', confirm:'' });
    } catch (err) {
      setMsg({ type:'error', text: err.response?.data?.message || 'Failed to change password' });
    }
    setSaving(false);
  };

  const initial  = user?.name?.charAt(0)?.toUpperCase() || '?';
  const roleColors = { admin:'#818CF8', teacher:'#34D399', student:'#FCD34D' };
  const roleColor  = roleColors[user?.role] || rc.accent;

  if (!open) return null;

  const inputStyle = {
    width:'100%', padding:'9px 12px', borderRadius:8,
    background:'rgba(255,255,255,0.04)',
    border:'1px solid rgba(255,255,255,0.09)',
    color:'rgba(255,255,255,0.88)', fontSize:13,
    fontFamily:"'DM Sans',sans-serif", outline:'none',
    transition:'border 150ms, box-shadow 150ms',
    boxSizing:'border-box',
  };
  const labelStyle = {
    fontSize:10.5, fontWeight:700, letterSpacing:'0.09em',
    textTransform:'uppercase', color:'rgba(255,255,255,0.3)',
    marginBottom:5, display:'block',
  };

  return (
    <div
      ref={panelRef}
      style={{
        position:'absolute', top:'calc(100% + 10px)', right:0,
        width:320, zIndex:300,
        background:'#131520',
        border:'1px solid rgba(255,255,255,0.1)',
        borderRadius:16,
        boxShadow:'0 24px 64px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04)',
        overflow:'hidden',
        animation:'scaleUp 0.2s cubic-bezier(0.22,1,0.36,1)',
        transformOrigin:'top right',
      }}
    >
      {/* ── Hero banner ── */}
      <div style={{
        padding:'20px 20px 16px',
        background:`linear-gradient(135deg, rgba(${rc.accentRgb},0.12) 0%, rgba(0,0,0,0) 100%)`,
        borderBottom:'1px solid rgba(255,255,255,0.07)',
        position:'relative', overflow:'hidden',
      }}>
        {/* Glow orb */}
        <div style={{ position:'absolute', top:-20, right:-20, width:100, height:100, borderRadius:'50%', background:`rgba(${rc.accentRgb},0.12)`, filter:'blur(30px)', pointerEvents:'none' }} />

        <div style={{ display:'flex', alignItems:'center', gap:13, position:'relative' }}>
          {/* Big avatar - click to upload */}
          <label style={{ position:'relative', flexShrink:0, cursor:'pointer' }} title="Click to change photo">
            <input type="file" accept="image/*" style={{ display:'none' }} onChange={handlePhotoUpload} />
            <div style={{
              width:52, height:52, borderRadius:14,
              display:'flex', alignItems:'center', justifyContent:'center',
              fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:800,
              fontSize:22, color:'#fff',
              background: rc.grad,
              boxShadow:`0 6px 20px ${rc.accentGlow}`,
              overflow:'hidden',
            }}>
              {avatarPhoto
                ? <img src={avatarPhoto} alt="avatar" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                : initial
              }
            </div>
            <div style={{ position:'absolute', bottom:-3, right:-3, width:18, height:18, borderRadius:'50%', background:rc.grad, border:'2px solid #131520', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <svg width={9} height={9} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            </div>
          </label>

          <div style={{ minWidth:0 }}>
            <div style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:15.5, color:'rgba(255,255,255,0.92)', letterSpacing:'-0.03em', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {user?.name}
            </div>
            <div style={{ fontSize:12, color:'rgba(255,255,255,0.4)', marginTop:2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {user?.email}
            </div>
            <div style={{ marginTop:6, display:'flex', alignItems:'center', gap:7, flexWrap:'wrap' }}>
              <div style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'3px 9px', borderRadius:99, background:`rgba(${rc.accentRgb},0.12)`, border:`1px solid rgba(${rc.accentRgb},0.25)` }}>
                <span style={{ width:5, height:5, borderRadius:'50%', background: rc.accent, boxShadow:`0 0 6px ${rc.accentGlow}` }} />
                <span style={{ fontSize:10.5, fontWeight:700, letterSpacing:'0.05em', color: rc.accentText, textTransform:'capitalize' }}>{user?.role}</span>
              </div>
              {avatarPhoto && (
                <button onClick={removePhoto} style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', borderRadius:99, padding:'3px 9px', fontSize:10.5, fontWeight:700, color:'#FCA5A5', cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                  Remove photo
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display:'flex', gap:4, padding:'10px 12px 0', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
        {[['info','Personal Info'],['password','Password']].map(([id, label]) => (
          <button key={id} onClick={() => { setTab(id); setMsg(null); }} style={{
            flex:1, padding:'7px 0', borderRadius:'8px 8px 0 0', border:'none',
            background: tab===id ? 'rgba(255,255,255,0.06)' : 'transparent',
            color: tab===id ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.3)',
            fontSize:12.5, fontWeight: tab===id ? 700 : 500, cursor:'pointer',
            borderBottom: tab===id ? `2px solid ${rc.accent}` : '2px solid transparent',
            transition:'all 150ms', fontFamily:"'DM Sans',sans-serif",
          }}>{label}</button>
        ))}
      </div>

      {/* ── Tab content ── */}
      <div style={{ padding:'16px' }}>

        {/* Feedback message */}
        {msg && (
          <div style={{
            padding:'9px 12px', borderRadius:8, marginBottom:12, fontSize:12.5, fontWeight:600,
            background: msg.type==='success' ? 'rgba(52,211,153,0.1)' : 'rgba(239,68,68,0.1)',
            border: `1px solid ${msg.type==='success' ? 'rgba(52,211,153,0.25)' : 'rgba(239,68,68,0.25)'}`,
            color: msg.type==='success' ? '#6EE7B7' : '#FCA5A5',
          }}>{msg.type==='success' ? '✓ ' : '✗ '}{msg.text}</div>
        )}

        {tab === 'info' && (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <div>
              <label style={labelStyle}>Display Name</label>
              <input
                style={inputStyle} value={form.name}
                onChange={e => setForm(f => ({ ...f, name:e.target.value }))}
                placeholder="Your name"
                onFocus={e => { e.target.style.borderColor=rc.accent; e.target.style.boxShadow=`0 0 0 3px rgba(${rc.accentRgb},0.12)`; }}
                onBlur={e => { e.target.style.borderColor='rgba(255,255,255,0.09)'; e.target.style.boxShadow='none'; }}
              />
            </div>
            <div>
              <label style={labelStyle}>Email Address</label>
              <input
                style={inputStyle} type="email" value={form.email}
                onChange={e => setForm(f => ({ ...f, email:e.target.value }))}
                placeholder="your@email.com"
                onFocus={e => { e.target.style.borderColor=rc.accent; e.target.style.boxShadow=`0 0 0 3px rgba(${rc.accentRgb},0.12)`; }}
                onBlur={e => { e.target.style.borderColor='rgba(255,255,255,0.09)'; e.target.style.boxShadow='none'; }}
              />
            </div>
            <div>
              <label style={labelStyle}>Role</label>
              <div style={{ ...inputStyle, color:'rgba(255,255,255,0.35)', cursor:'not-allowed', opacity:0.7 }}>{user?.role}</div>
            </div>
            <button
              onClick={saveProfile} disabled={saving}
              style={{ width:'100%', padding:'10px', borderRadius:9, border:'none', cursor: saving ? 'not-allowed' : 'pointer', fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:13.5, color:'#fff', background: rc.grad, boxShadow:`0 4px 14px ${rc.accentGlow}`, opacity: saving ? 0.7 : 1, transition:'all 150ms' }}
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        )}

        {tab === 'password' && (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {[
              { label:'Current Password', key:'current', show:showCurrent, toggle:()=>setShowCurrent(v=>!v) },
              { label:'New Password',     key:'next',    show:showNext,    toggle:()=>setShowNext(v=>!v) },
              { label:'Confirm New Password', key:'confirm', show:showNext, toggle:null },
            ].map(({ label, key, show, toggle }) => (
              <div key={key}>
                <label style={labelStyle}>{label}</label>
                <div style={{ position:'relative' }}>
                  <input
                    type={show ? 'text' : 'password'}
                    style={{ ...inputStyle, paddingRight: toggle ? 38 : 12 }}
                    value={pwForm[key]}
                    onChange={e => setPwForm(f => ({ ...f, [key]:e.target.value }))}
                    placeholder="••••••••"
                    onFocus={e => { e.target.style.borderColor=rc.accent; e.target.style.boxShadow=`0 0 0 3px rgba(${rc.accentRgb},0.12)`; }}
                    onBlur={e => { e.target.style.borderColor='rgba(255,255,255,0.09)'; e.target.style.boxShadow='none'; }}
                  />
                  {toggle && (
                    <button onClick={toggle} style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'rgba(255,255,255,0.3)', display:'flex', padding:2 }}>
                      {show
                        ? <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                        : <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      }
                    </button>
                  )}
                </div>
              </div>
            ))}
            <button
              onClick={savePassword} disabled={saving}
              style={{ width:'100%', padding:'10px', borderRadius:9, border:'none', cursor: saving ? 'not-allowed' : 'pointer', fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:13.5, color:'#fff', background:'linear-gradient(135deg,#7c3aed,#818CF8)', boxShadow:'0 4px 14px rgba(129,140,248,0.35)', opacity: saving ? 0.7 : 1, transition:'all 150ms' }}
            >
              {saving ? 'Updating…' : 'Update Password'}
            </button>
          </div>
        )}
      </div>

      {/* ── Footer: logout ── */}
      <div style={{ padding:'10px 12px 12px', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
        <button
          onClick={() => { logout(); navigate('/login'); }}
          style={{
            width:'100%', padding:'9px', borderRadius:9, border:'1px solid rgba(239,68,68,0.2)',
            background:'rgba(239,68,68,0.06)', cursor:'pointer',
            color:'rgba(248,113,113,0.85)', fontSize:13, fontWeight:600,
            fontFamily:"'DM Sans',sans-serif", display:'flex', alignItems:'center',
            justifyContent:'center', gap:8, transition:'all 150ms',
          }}
          onMouseEnter={e => { e.currentTarget.style.background='rgba(239,68,68,0.14)'; e.currentTarget.style.color='#FCA5A5'; e.currentTarget.style.borderColor='rgba(239,68,68,0.4)'; }}
          onMouseLeave={e => { e.currentTarget.style.background='rgba(239,68,68,0.06)'; e.currentTarget.style.color='rgba(248,113,113,0.85)'; e.currentTarget.style.borderColor='rgba(239,68,68,0.2)'; }}
        >
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Sign out
        </button>
      </div>
    </div>
  );
}

/* ── Role config ── */
const roles = {
  admin: {
    label:'Admin Portal', accent:'#818CF8', accentDim:'#6366F1',
    accentGlow:'rgba(129,140,248,0.35)', accentSoft:'rgba(129,140,248,0.10)',
    accentText:'#C7D2FE', accentRgb:'129,140,248',
    grad:'linear-gradient(135deg, #4F46E5, #818CF8)', sbBg:'#0D0E1A',
    roleIcon: ShieldIcon, portalIcon: GraduationCapIcon,
  },
  teacher: {
    label:'Teacher Portal', accent:'#34D399', accentDim:'#10B981',
    accentGlow:'rgba(52,211,153,0.35)', accentSoft:'rgba(52,211,153,0.10)',
    accentText:'#6EE7B7', accentRgb:'52,211,153',
    grad:'linear-gradient(135deg, #059669, #34D399)', sbBg:'#0A1610',
    roleIcon: ZapIcon, portalIcon: GraduationCapIcon,
  },
  student: {
    label:'Student Portal', accent:'#FCD34D', accentDim:'#F59E0B',
    accentGlow:'rgba(252,211,77,0.35)', accentSoft:'rgba(252,211,77,0.10)',
    accentText:'#FDE68A', accentRgb:'252,211,77',
    grad:'linear-gradient(135deg, #D97706, #FCD34D)', sbBg:'#130F02',
    roleIcon: SparkleIcon, portalIcon: GraduationCapIcon,
  },
};

/* ── Avatar colors for search results ── */
const avatarColors = [
  'linear-gradient(135deg,#4F46E5,#818CF8)',
  'linear-gradient(135deg,#059669,#34D399)',
  'linear-gradient(135deg,#D97706,#FCD34D)',
  'linear-gradient(135deg,#DB2777,#F472B6)',
  'linear-gradient(135deg,#2563EB,#60A5FA)',
];

/* ════════════════════════════════════════════════
   GLOBAL SEARCH MODAL
════════════════════════════════════════════════ */
function GlobalSearch({ open, onClose, rc, userRole }) {
  const [query, setQuery]       = useState('');
  const [results, setResults]   = useState([]);
  const [loading, setLoading]   = useState(false);
  const [active, setActive]     = useState(0);
  const inputRef  = useRef(null);
  const listRef   = useRef(null);
  const navigate  = useNavigate();
  const debounce  = useRef(null);

  /* Nav shortcuts per role */
  const navShortcuts = {
    admin: [
      { label:'Dashboard',   to:'/admin/dashboard',   icon:HomeIcon,   hint:'Admin overview' },
      { label:'Students',    to:'/admin/students',    icon:UsersIcon,  hint:'Manage students' },
      { label:'Teachers',    to:'/admin/teachers',    icon:TeachIcon,  hint:'Manage teachers' },
      { label:'Classes',     to:'/admin/classes',     icon:ClassIcon,  hint:'View classes' },
      { label:'Subjects',    to:'/admin/subjects',    icon:BookIcon,   hint:'Manage subjects' },
      { label:'Attendance',  to:'/admin/attendance',  icon:CheckIcon,  hint:'Mark & view attendance' },
      { label:'Fees',        to:'/admin/fees',        icon:ChartIcon,  hint:'Fee collection & records' },
      { label:'Admission',   to:'/admin/admission',   icon:PlusIcon,   hint:'New admission' },
      { label:'Create User', to:'/admin/create-user', icon:PersonIcon, hint:'Add a new user' },
    ],
    teacher: [
      { label:'Dashboard',      to:'/teacher/dashboard',  icon:HomeIcon,  hint:'Your overview' },
      { label:'Mark Attendance',to:'/teacher/attendance', icon:CheckIcon, hint:'Record attendance' },
      { label:'Upload Marks',   to:'/teacher/marks',      icon:ChartIcon, hint:'Enter exam scores' },
      { label:'Timetable',       to:'/teacher/timetable',  icon:ClassIcon, hint:'View class schedule' },
      { label:'Study Material',   to:'/teacher/materials',  icon:BookIcon,  hint:'Upload notes & resources' },
      { label:'My Students',      to:'/teacher/students',   icon:UsersIcon, hint:'View class students' },
      { label:'Performance',       to:'/teacher/performance', icon:ChartIcon, hint:'Student analytics' },
    ],
    student: [
      { label:'Dashboard',  to:'/student/dashboard',  icon:HomeIcon,   hint:'Your overview' },
      { label:'Attendance', to:'/student/attendance', icon:CalIcon,    hint:'View attendance' },
      { label:'My Marks',   to:'/student/marks',      icon:ChartIcon,  hint:'View exam results' },
      { label:'Profile',    to:'/student/profile',    icon:PersonIcon, hint:'Your profile' },
    ],
  };

  /* Focus input when opened */
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setResults([]);
      setActive(0);
    }
  }, [open]);

  /* Close on Escape */
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  /* Search */
  const doSearch = useCallback(async (q) => {
    if (!q.trim()) { setResults([]); setLoading(false); return; }
    setLoading(true);

    const q_lc = q.toLowerCase();

    /* 1. Nav shortcuts match */
    const shortcuts = (navShortcuts[userRole] || [])
      .filter(s => s.label.toLowerCase().includes(q_lc))
      .map(s => ({ type:'nav', label:s.label, hint:s.hint, to:s.to, Icon:s.icon }));

    let people = [];

    /* 2. Live API search (admin only — has access to students/teachers) */
    if (userRole === 'admin') {
      try {
        const [stuRes, tchRes] = await Promise.all([
          api.get('/students'),
          api.get('/teachers'),
        ]);
        const students = (stuRes.data.data || [])
          .filter(s => [s.user?.name, s.user?.email, s.studentId, s.rollNumber]
            .some(v => v?.toLowerCase().includes(q_lc)))
          .slice(0, 4)
          .map((s, i) => ({
            type: 'student',
            label: s.user?.name || 'Unknown',
            hint: s.studentId ? `ID: ${s.studentId}` : s.user?.email || '',
            sub: s.class ? `${s.class.name} – ${s.class.section}` : 'No class',
            to: '/admin/students',
            avatarColor: avatarColors[i % avatarColors.length],
            initial: s.user?.name?.charAt(0)?.toUpperCase() || '?',
          }));

        const teachers = (tchRes.data.data || [])
          .filter(t => [t.user?.name, t.user?.email, t.employeeId, t.specialization]
            .some(v => v?.toLowerCase().includes(q_lc)))
          .slice(0, 3)
          .map((t, i) => ({
            type: 'teacher',
            label: t.user?.name || 'Unknown',
            hint: t.employeeId ? `EMP: ${t.employeeId}` : t.user?.email || '',
            sub: t.specialization || 'Teacher',
            to: '/admin/teachers',
            avatarColor: avatarColors[(i + 2) % avatarColors.length],
            initial: t.user?.name?.charAt(0)?.toUpperCase() || '?',
          }));

        people = [...students, ...teachers];
      } catch { /* silently fail */ }
    }

    setResults([...shortcuts, ...people]);
    setActive(0);
    setLoading(false);
  }, [userRole]);

  /* Debounced search on query change */
  useEffect(() => {
    clearTimeout(debounce.current);
    if (!query.trim()) { setResults([]); setLoading(false); return; }
    setLoading(true);
    debounce.current = setTimeout(() => doSearch(query), 220);
    return () => clearTimeout(debounce.current);
  }, [query, doSearch]);

  /* Keyboard navigation */
  const allItems = results;
  const handleKey = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => Math.min(a + 1, allItems.length - 1)); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setActive(a => Math.max(a - 1, 0)); }
    if (e.key === 'Enter' && allItems[active]) { go(allItems[active].to); }
  };

  /* Scroll active item into view */
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${active}"]`);
    el?.scrollIntoView({ block:'nearest' });
  }, [active]);

  const go = (to) => { navigate(to); onClose(); };

  const shortcuts = (navShortcuts[userRole] || []);
  const showDefault = !query.trim();

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position:'fixed', inset:0, zIndex:200,
        background:'rgba(4,6,18,0.75)',
        backdropFilter:'blur(14px)',
        WebkitBackdropFilter:'blur(14px)',
        display:'flex', alignItems:'flex-start', justifyContent:'center',
        paddingTop:'12vh',
        animation:'fadeIn 0.15s ease',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width:'100%', maxWidth:580,
          background:'#131520',
          border:'1px solid rgba(255,255,255,0.1)',
          borderRadius:18,
          boxShadow:'0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.05)',
          overflow:'hidden',
          animation:'scaleUp 0.2s cubic-bezier(0.22,1,0.36,1)',
        }}
      >
        {/* Search input row */}
        <div style={{
          display:'flex', alignItems:'center', gap:12,
          padding:'16px 20px',
          borderBottom:'1px solid rgba(255,255,255,0.07)',
        }}>
          <span style={{ color: loading ? rc.accentText : 'rgba(255,255,255,0.25)', flexShrink:0, display:'flex', transition:'color 200ms' }}>
            {loading
              ? <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" style={{ animation:'spin 0.7s linear infinite', transformOrigin:'center' }}/></svg>
              : <SearchIcon size={16} />
            }
          </span>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Search pages, students, teachers…"
            style={{
              flex:1, border:'none', background:'transparent', outline:'none',
              fontFamily:"'DM Sans', sans-serif", fontSize:15, fontWeight:400,
              color:'rgba(255,255,255,0.9)', caretColor: rc.accent,
            }}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              style={{ background:'rgba(255,255,255,0.06)', border:'none', borderRadius:6, width:24, height:24, cursor:'pointer', color:'rgba(255,255,255,0.4)', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 150ms', flexShrink:0 }}
              onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.12)'; e.currentTarget.style.color='rgba(255,255,255,0.8)'; }}
              onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.06)'; e.currentTarget.style.color='rgba(255,255,255,0.4)'; }}
            >
              <XIcon size={11} />
            </button>
          )}
          <kbd style={{ fontSize:11, fontWeight:600, color:'rgba(255,255,255,0.2)', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:6, padding:'3px 7px', fontFamily:'inherit', flexShrink:0 }}>ESC</kbd>
        </div>

        {/* Results / default list */}
        <div ref={listRef} style={{ maxHeight:380, overflowY:'auto', padding:'8px 10px 10px' }}>

          {/* Default: show nav shortcuts */}
          {showDefault && (
            <>
              <div style={{ fontSize:10.5, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'rgba(255,255,255,0.22)', padding:'6px 10px 8px' }}>Quick Navigation</div>
              {shortcuts.map((s, i) => (
                <button
                  key={s.to}
                  data-idx={i}
                  onClick={() => go(s.to)}
                  style={{
                    width:'100%', display:'flex', alignItems:'center', gap:12,
                    padding:'10px 12px', borderRadius:10, border:'none',
                    background: active === i ? `rgba(${rc.accentRgb},0.1)` : 'transparent',
                    cursor:'pointer', textAlign:'left', transition:'background 120ms',
                  }}
                  onMouseEnter={() => setActive(i)}
                >
                  <div style={{ width:32, height:32, borderRadius:8, background:`rgba(${rc.accentRgb},0.1)`, border:`1px solid rgba(${rc.accentRgb},0.18)`, display:'flex', alignItems:'center', justifyContent:'center', color: rc.accentText, flexShrink:0 }}>
                    <s.icon size={14} />
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:13.5, fontWeight:600, color:'rgba(255,255,255,0.85)' }}>{s.label}</div>
                    <div style={{ fontSize:12, color:'rgba(255,255,255,0.3)', marginTop:1 }}>{s.hint}</div>
                  </div>
                  <ArrowRightIcon size={12} color="rgba(255,255,255,0.2)" />
                </button>
              ))}
            </>
          )}

          {/* Search results */}
          {!showDefault && results.length > 0 && (() => {
            const navResults = results.filter(r => r.type === 'nav');
            const peopleResults = results.filter(r => r.type !== 'nav');
            let idx = 0;

            return (
              <>
                {navResults.length > 0 && (
                  <>
                    <div style={{ fontSize:10.5, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'rgba(255,255,255,0.22)', padding:'6px 10px 8px' }}>Pages</div>
                    {navResults.map(r => {
                      const i = idx++;
                      return (
                        <button
                          key={r.to + r.label}
                          data-idx={i}
                          onClick={() => go(r.to)}
                          style={{
                            width:'100%', display:'flex', alignItems:'center', gap:12,
                            padding:'10px 12px', borderRadius:10, border:'none',
                            background: active === i ? `rgba(${rc.accentRgb},0.1)` : 'transparent',
                            cursor:'pointer', textAlign:'left', transition:'background 120ms',
                          }}
                          onMouseEnter={() => setActive(i)}
                        >
                          <div style={{ width:32, height:32, borderRadius:8, background:`rgba(${rc.accentRgb},0.1)`, border:`1px solid rgba(${rc.accentRgb},0.18)`, display:'flex', alignItems:'center', justifyContent:'center', color: rc.accentText, flexShrink:0 }}>
                            <r.Icon size={14} />
                          </div>
                          <div style={{ flex:1 }}>
                            <Highlight text={r.label} query={query} accent={rc.accentText} />
                            <div style={{ fontSize:12, color:'rgba(255,255,255,0.3)', marginTop:1 }}>{r.hint}</div>
                          </div>
                          <ArrowRightIcon size={12} color="rgba(255,255,255,0.2)" />
                        </button>
                      );
                    })}
                  </>
                )}

                {peopleResults.length > 0 && (
                  <>
                    <div style={{ fontSize:10.5, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'rgba(255,255,255,0.22)', padding:'10px 10px 8px' }}>
                      {peopleResults[0]?.type === 'student' ? 'Students & Teachers' : 'Results'}
                    </div>
                    {peopleResults.map(r => {
                      const i = idx++;
                      return (
                        <button
                          key={r.to + r.label + i}
                          data-idx={i}
                          onClick={() => go(r.to)}
                          style={{
                            width:'100%', display:'flex', alignItems:'center', gap:12,
                            padding:'10px 12px', borderRadius:10, border:'none',
                            background: active === i ? `rgba(${rc.accentRgb},0.1)` : 'transparent',
                            cursor:'pointer', textAlign:'left', transition:'background 120ms',
                          }}
                          onMouseEnter={() => setActive(i)}
                        >
                          <div style={{ width:34, height:34, borderRadius:9, background:r.avatarColor, display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:700, color:'#fff', flexShrink:0 }}>
                            {r.initial}
                          </div>
                          <div style={{ flex:1, minWidth:0 }}>
                            <Highlight text={r.label} query={query} accent={rc.accentText} />
                            <div style={{ fontSize:12, color:'rgba(255,255,255,0.35)', marginTop:1, display:'flex', alignItems:'center', gap:6 }}>
                              <span style={{ display:'flex', alignItems:'center', gap:3 }}><HashIcon size={10} />{r.hint}</span>
                              {r.sub && <><span style={{ opacity:0.3 }}>·</span><span>{r.sub}</span></>}
                            </div>
                          </div>
                          <span style={{ fontSize:10.5, fontWeight:600, padding:'2px 8px', borderRadius:99, background:`rgba(${rc.accentRgb},0.1)`, color:rc.accentText, flexShrink:0, textTransform:'capitalize' }}>
                            {r.type}
                          </span>
                        </button>
                      );
                    })}
                  </>
                )}
              </>
            );
          })()}

          {/* No results */}
          {!showDefault && !loading && results.length === 0 && (
            <div style={{ textAlign:'center', padding:'32px 20px' }}>
              <div style={{ fontSize:32, opacity:0.15, marginBottom:10 }}>🔍</div>
              <div style={{ fontSize:13.5, fontWeight:600, color:'rgba(255,255,255,0.25)' }}>No results for "{query}"</div>
              <div style={{ fontSize:12, color:'rgba(255,255,255,0.15)', marginTop:4 }}>Try a name, ID, or page</div>
            </div>
          )}
        </div>

        {/* Footer hints */}
        <div style={{
          padding:'10px 20px',
          borderTop:'1px solid rgba(255,255,255,0.06)',
          display:'flex', alignItems:'center', gap:16,
          background:'rgba(0,0,0,0.2)',
        }}>
          {[['↑↓','Navigate'],['↵','Open'],['ESC','Close']].map(([k, label]) => (
            <div key={k} style={{ display:'flex', alignItems:'center', gap:5 }}>
              <kbd style={{ fontSize:10, fontWeight:600, color:'rgba(255,255,255,0.25)', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:5, padding:'2px 6px', fontFamily:'inherit', lineHeight:1.5 }}>{k}</kbd>
              <span style={{ fontSize:11, color:'rgba(255,255,255,0.2)' }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Highlight matching text in results */
function Highlight({ text, query, accent }) {
  if (!query || !text) return <div style={{ fontSize:13.5, fontWeight:600, color:'rgba(255,255,255,0.85)' }}>{text}</div>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <div style={{ fontSize:13.5, fontWeight:600, color:'rgba(255,255,255,0.85)' }}>{text}</div>;
  return (
    <div style={{ fontSize:13.5, fontWeight:600, color:'rgba(255,255,255,0.85)' }}>
      {text.slice(0, idx)}
      <span style={{ color: accent, background:`rgba(${accent === '#C7D2FE' ? '129,140,248' : accent === '#6EE7B7' ? '52,211,153' : '252,211,77'},0.18)`, borderRadius:3, padding:'0 2px' }}>
        {text.slice(idx, idx + query.length)}
      </span>
      {text.slice(idx + query.length)}
    </div>
  );
}

/* ════════════════════════════════════════════════
   DASHBOARD LAYOUT
════════════════════════════════════════════════ */
export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { schoolName, schoolMotto, primaryColor } = useSettings();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen]   = useState(false);
  const [searchOpen, setSearchOpen]   = useState(false);
  const [notifOpen,  setNotifOpen]    = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [time, setTime]               = useState(new Date());
  const [avatarPhoto, setAvatarPhoto] = useState(null);

  // Load avatar photo once user is available
  useEffect(() => {
    if (!user) return;
    const key = 'avatarPhoto_' + (user.email || user.id || 'admin');
    const stored = localStorage.getItem(key);
    if (stored) setAvatarPhoto(stored);
  }, [user?.id, user?._id, user?.email]);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  /* ⌘K / Ctrl+K global shortcut */
  useEffect(() => {
    const handler = e => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(v => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const navItems = user?.role === 'admin' ? adminNav : user?.role === 'teacher' ? teacherNav : studentNav;

  // Build role config — admin accent follows appearance.primaryColor setting
  const colorMap = {
    purple: { accent:'#818CF8', accentDim:'#6366F1', accentGlow:'rgba(129,140,248,0.35)', accentSoft:'rgba(129,140,248,0.10)', accentText:'#C7D2FE', accentRgb:'129,140,248', grad:'linear-gradient(135deg, #4F46E5, #818CF8)', sbBg:'#0D0E1A' },
    green:  { accent:'#34D399', accentDim:'#10B981', accentGlow:'rgba(52,211,153,0.35)',  accentSoft:'rgba(52,211,153,0.10)',  accentText:'#6EE7B7', accentRgb:'52,211,153',  grad:'linear-gradient(135deg, #059669, #34D399)', sbBg:'#0A1610' },
    blue:   { accent:'#60A5FA', accentDim:'#3B82F6', accentGlow:'rgba(96,165,250,0.35)', accentSoft:'rgba(96,165,250,0.10)', accentText:'#BFDBFE', accentRgb:'96,165,250',  grad:'linear-gradient(135deg, #2563EB, #60A5FA)', sbBg:'#070E1A' },
    amber:  { accent:'#FCD34D', accentDim:'#F59E0B', accentGlow:'rgba(252,211,77,0.35)', accentSoft:'rgba(252,211,77,0.10)', accentText:'#FDE68A', accentRgb:'252,211,77',  grad:'linear-gradient(135deg, #D97706, #FCD34D)', sbBg:'#130F02' },
    rose:   { accent:'#F472B6', accentDim:'#EC4899', accentGlow:'rgba(244,114,182,0.35)',accentSoft:'rgba(244,114,182,0.10)',accentText:'#FBCFE8', accentRgb:'244,114,182', grad:'linear-gradient(135deg, #DB2777, #F472B6)', sbBg:'#160A10' },
  };
  const adminColors = colorMap[primaryColor] || colorMap.purple;
  const dynamicRoles = {
    admin:   { ...roles.admin,   ...adminColors },
    teacher: roles.teacher,
    student: roles.student,
  };
  const rc = dynamicRoles[user?.role] || dynamicRoles.admin;
  const initial = user?.name?.charAt(0)?.toUpperCase() || '?';

  const hour = time.getHours();
  const greeting = hour < 5 ? 'Good night' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : hour < 21 ? 'Good evening' : 'Good night';

  const cssVars = {
    '--accent':      rc.accent,
    '--accent-dim':  rc.accentDim,
    '--accent-glow': rc.accentGlow,
    '--accent-soft': rc.accentSoft,
    '--accent-text': rc.accentText,
    '--accent-rgb':  rc.accentRgb,
  };

  const SidebarInner = () => (
    <div style={{ display:'flex', flexDirection:'column', height:'100%', position:'relative', background: rc.sbBg }}>
      <div style={{ position:'absolute', inset:0, pointerEvents:'none', background:`radial-gradient(ellipse 200px 220px at 70% 0%, rgba(${rc.accentRgb},0.1) 0%, transparent 65%), radial-gradient(ellipse 180px 180px at 0% 100%, rgba(${rc.accentRgb},0.07) 0%, transparent 65%)` }} />
      <div style={{ position:'absolute', inset:0, pointerEvents:'none', backgroundImage:`linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`, backgroundSize:'36px 36px', maskImage:'linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)', WebkitMaskImage:'linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)' }} />

      {/* Brand */}
      <div style={{ padding:'20px 16px 16px', borderBottom:'1px solid rgba(255,255,255,0.06)', position:'relative', flexShrink:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:11 }}>
          <div className="sb-logo" style={{ background: rc.grad, boxShadow:`0 6px 20px ${rc.accentGlow}` }}>
            <rc.portalIcon size={20} />
          </div>
          <div>
            <div className="sb-brand-name">{schoolName || 'EduSphere'}</div>
            <div className="sb-brand-role" style={{ color: rc.accentText }}>{rc.label}</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="sb-nav" style={{ position:'relative' }}>
        <div className="sb-section">Menu</div>
        {navItems.map((item, i) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}
            style={{ animationDelay:`${i * 55}ms` }}
          >
            {({ isActive }) => (
              <>
                <div className="sb-icon"><item.icon /></div>
                <span>{item.label}</span>
                {item.badge && !isActive && <span className="sb-badge">{item.badge}</span>}
                {isActive && <div className="sb-dot" style={{ background: rc.accent, boxShadow:`0 0 10px ${rc.accentGlow}` }} />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ position:'relative', flexShrink:0 }}>
        <div style={{ padding:'10px 16px 8px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <span className="sb-version">✦ {schoolMotto || 'EduSphere v2'}</span>
          <span style={{ fontSize:'9px', color:'rgba(255,255,255,0.14)', fontFamily:'DM Sans,sans-serif' }}>AY 2025–26</span>
        </div>
        <div className="sb-footer">
          <div className="sb-user">
            <div className="sb-avatar" style={{ background: rc.grad, boxShadow:`0 4px 14px ${rc.accentGlow}`, overflow:'hidden' }}>{avatarPhoto ? <img src={avatarPhoto} alt="avatar" style={{ width:'100%', height:'100%', objectFit:'cover' }}/> : initial}</div>
            <div style={{ flex:1, minWidth:0 }}>
              <div className="sb-name">{user?.name}</div>
              <div className="sb-role" style={{ color: rc.accentText }}>{user?.role}</div>
            </div>
            <button className="sb-logout" onClick={() => { logout(); navigate('/login'); }} title="Sign out">
              <LogoutIcon />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden', ...cssVars }}>

      {/* Global search modal */}
      <GlobalSearch
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        rc={rc}
        userRole={user?.role}
      />

      {/* Desktop sidebar */}
      <aside className="sidebar" style={{ display:'none' }}>
        <SidebarInner />
      </aside>
      <aside className="sidebar md:flex flex-col" style={{ display:'none' }}>
        <SidebarInner />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="mob-overlay" style={{ position:'fixed', inset:0, zIndex:60 }}>
          <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.75)', backdropFilter:'blur(12px)' }} onClick={() => setMobileOpen(false)} />
          <aside className="mob-drawer sidebar" style={{ position:'absolute', left:0, top:0, bottom:0, display:'flex', flexDirection:'column', zIndex:1, width:252 }}>
            <SidebarInner />
          </aside>
        </div>
      )}

      {/* Main */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0 }}>

        {/* ── TOPBAR ── */}
        <header style={{
          height:64, flexShrink:0,
          background:'var(--bg-raised)',
          borderBottom:'1px solid var(--border-soft)',
          display:'flex', alignItems:'center', justifyContent:'space-between',
          padding:'0 24px', gap:16,
          boxShadow:'0 1px 0 var(--border-soft), 0 4px 24px rgba(0,0,0,0.25)',
        }}>

          {/* Left */}
          <div style={{ display:'flex', alignItems:'center', gap:14 }}>
            <button
              onClick={() => setMobileOpen(true)}
              style={{ width:36, height:36, borderRadius:10, border:'1px solid var(--border-soft)', background:'var(--bg-surface)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'var(--text-secondary)', transition:'all 160ms', flexShrink:0 }}
              onMouseEnter={e => { e.currentTarget.style.background='var(--bg-overlay)'; e.currentTarget.style.color='var(--text-primary)'; }}
              onMouseLeave={e => { e.currentTarget.style.background='var(--bg-surface)'; e.currentTarget.style.color='var(--text-secondary)'; }}
            >
              <MenuIcon size={17} />
            </button>

            <div style={{ width:1, height:28, background:'var(--border-soft)' }} />

            <div style={{ display:'flex', flexDirection:'column', gap:2 }}>
              <div style={{ fontSize:11, fontWeight:500, letterSpacing:'0.03em', color:'var(--text-muted)', display:'flex', alignItems:'center', gap:5 }}>
                <rc.roleIcon size={11} color="var(--accent)" />
                {greeting}, {user?.name?.split(' ')[0]}
              </div>
              <div style={{ fontFamily:"'Bricolage Grotesque', sans-serif", fontSize:15, fontWeight:700, letterSpacing:'-0.03em', color:'var(--text-primary)', display:'flex', alignItems:'center', gap:6, lineHeight:1 }}>
                Welcome back
                <span style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:22, height:22, borderRadius:6, background:`rgba(${rc.accentRgb},0.12)`, color: rc.accent }}>
                  <HandWaveIcon size={13} />
                </span>
              </div>
            </div>
          </div>

          {/* Right */}
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>

            {/* Search trigger button */}
            <button
              onClick={() => setSearchOpen(true)}
              style={{
                display:'flex', alignItems:'center', gap:10,
                padding:'0 14px', height:36,
                background:'var(--bg-surface)',
                border:'1px solid var(--border-soft)',
                borderRadius:10, cursor:'text',
                transition:'all 180ms', minWidth:220,
                color:'rgba(255,255,255,0.28)',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor=`rgba(${rc.accentRgb},0.4)`; e.currentTarget.style.background='var(--bg-overlay)'; e.currentTarget.style.color=`rgba(255,255,255,0.45)`; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border-soft)'; e.currentTarget.style.background='var(--bg-surface)'; e.currentTarget.style.color='rgba(255,255,255,0.28)'; }}
            >
              <SearchIcon size={13} />
              <span style={{ flex:1, textAlign:'left', fontFamily:"'DM Sans',sans-serif", fontSize:13, fontWeight:400 }}>Search anything…</span>
              <kbd style={{ fontSize:10, fontWeight:600, color:'rgba(255,255,255,0.2)', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:5, padding:'2px 6px', fontFamily:'inherit', flexShrink:0 }}>⌘K</kbd>
            </button>

            {/* Bell */}
            <div style={{ position:'relative' }}>
              <button
                onClick={() => setNotifOpen(v => !v)}
                style={{ position:'relative', width:36, height:36, borderRadius:10, border:'1px solid var(--border-soft)', background: notifOpen ? 'var(--bg-overlay)' : 'var(--bg-surface)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color: notifOpen ? 'var(--text-primary)' : 'var(--text-secondary)', transition:'all 160ms' }}
                onMouseEnter={e => { e.currentTarget.style.background='var(--bg-overlay)'; e.currentTarget.style.color='var(--text-primary)'; }}
                onMouseLeave={e => { if (!notifOpen) { e.currentTarget.style.background='var(--bg-surface)'; e.currentTarget.style.color='var(--text-secondary)'; } }}
              >
                <BellIcon size={15} />
                <span style={{ position:'absolute', top:8, right:8, width:7, height:7, borderRadius:'50%', background:'#EF4444', border:`2px solid ${rc.sbBg}`, boxShadow:'0 0 6px rgba(239,68,68,0.7)', animation:'pulseDot 2.5s ease-in-out infinite' }} />
              </button>
              <NotificationPanel
                open={notifOpen}
                onClose={() => setNotifOpen(false)}
                rc={rc}
                userRole={user?.role}
              />
            </div>

            <div style={{ width:1, height:24, background:'var(--border-soft)' }} />

            {/* Role chip */}
            <div style={{ display:'flex', alignItems:'center', gap:7, padding:'5px 12px', borderRadius:99, background:`rgba(${rc.accentRgb},0.08)`, border:`1px solid rgba(${rc.accentRgb},0.22)`, fontSize:11.5, fontWeight:700, letterSpacing:'0.04em', color: rc.accentText, textTransform:'capitalize', whiteSpace:'nowrap' }}>
              <span style={{ width:6, height:6, borderRadius:'50%', background: rc.accent, boxShadow:`0 0 8px ${rc.accentGlow}`, flexShrink:0, animation:'pulseDot 2.5s ease-in-out infinite' }} />
              <rc.roleIcon size={11} color={rc.accentText} />
              {user?.role}
            </div>

            {/* Announcement Bell — only for teachers and students */}
            {user?.role !== 'admin' && <AnnouncementBell />}

            {/* Avatar + Profile Dropdown */}
            <div style={{ position:'relative' }}>
              <div
                onClick={() => { setProfileOpen(v => !v); setNotifOpen(false); }}
                style={{ width:34, height:34, borderRadius:10, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:14, color:'#fff', background: rc.grad, boxShadow: profileOpen ? `0 0 0 2px ${rc.accent}, 0 4px 14px ${rc.accentGlow}` : `0 4px 14px ${rc.accentGlow}`, cursor:'pointer', transition:'all 0.25s cubic-bezier(0.34,1.56,0.64,1)', userSelect:'none', overflow:'hidden' }}
                onMouseEnter={e => { if (!profileOpen) e.currentTarget.style.transform='scale(1.08) rotate(-4deg)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform='scale(1)'; }}
              >
                {avatarPhoto
                  ? <img src={avatarPhoto} alt="avatar" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                  : initial
                }
              </div>
              <ProfileDropdown
                open={profileOpen}
                onClose={() => setProfileOpen(false)}
                rc={rc}
                user={user}
                logout={logout}
                navigate={navigate}
                avatarPhoto={avatarPhoto}
                setAvatarPhoto={setAvatarPhoto}
              />
            </div>
          </div>
        </header>

        {/* Content */}
        <main style={{ flex:1, overflowY:'auto', padding:'28px', background:'var(--bg-base)', scrollbarWidth:'thin', scrollbarColor:'var(--border-mid) transparent' }}>
          <div className="page-enter" style={{ maxWidth:1400, margin:'0 auto' }}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}