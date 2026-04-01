import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Megaphone, Info, CheckCircle, AlertTriangle, Zap, Pin, X } from 'lucide-react';

const TYPE_CFG = {
  info:    { color:'#93C5FD', bg:'rgba(59,130,246,0.12)',  border:'rgba(59,130,246,0.3)',  icon:<Info size={14}/> },
  success: { color:'#6EE7B7', bg:'rgba(16,185,129,0.12)',  border:'rgba(16,185,129,0.3)',  icon:<CheckCircle size={14}/> },
  warning: { color:'#FDE68A', bg:'rgba(245,158,11,0.12)',  border:'rgba(245,158,11,0.3)',  icon:<AlertTriangle size={14}/> },
  urgent:  { color:'#FCA5A5', bg:'rgba(239,68,68,0.12)',   border:'rgba(239,68,68,0.3)',   icon:<Zap size={14}/> },
};

const SEEN_KEY = 'seen_announcements';
const getSeen  = () => JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
const addSeen  = id => {
  const s = getSeen();
  if (!s.includes(id)) localStorage.setItem(SEEN_KEY, JSON.stringify([...s, id]));
};

function ReadModal({ item, onClose }) {
  if (!item) return null;
  const tc = TYPE_CFG[item.type] || TYPE_CFG.info;
  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position:'fixed', inset:0, zIndex:9999,
        background:'rgba(0,0,0,0.75)',
        display:'flex', alignItems:'center', justifyContent:'center',
        padding:'20px', backdropFilter:'blur(4px)',
      }}
    >
      <div style={{
        width:'100%', maxWidth:580, maxHeight:'85vh',
        borderRadius:20, background:'var(--bg-surface)',
        border:'1px solid ' + tc.border,
        boxShadow:'0 32px 80px rgba(0,0,0,0.6)',
        display:'flex', flexDirection:'column', overflow:'hidden',
      }}>
        <div style={{
          padding:'20px 22px 16px',
          borderBottom:'1px solid rgba(255,255,255,0.07)',
          background:'linear-gradient(135deg,' + tc.bg + ',transparent)',
          flexShrink:0,
        }}>
          <div style={{ display:'flex', alignItems:'flex-start', gap:14 }}>
            <div style={{
              width:46, height:46, borderRadius:13,
              background:tc.bg, border:'1.5px solid ' + tc.border,
              display:'flex', alignItems:'center', justifyContent:'center',
              color:tc.color, flexShrink:0,
            }}>
              {tc.icon}
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{
                fontFamily:"'Bricolage Grotesque',sans-serif",
                fontWeight:800, fontSize:18, color:'rgba(255,255,255,0.95)',
                letterSpacing:'-.02em', lineHeight:1.3, marginBottom:8,
              }}>
                {item.title}
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:7, flexWrap:'wrap' }}>
                <span style={{
                  fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:5,
                  background:tc.bg, color:tc.color, border:'1px solid ' + tc.border,
                  fontFamily:"'DM Sans',sans-serif",
                }}>
                  {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                </span>
                {item.pinned && (
                  <span style={{
                    fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:5,
                    background:'rgba(252,211,77,0.1)', color:'#FCD34D',
                    border:'1px solid rgba(252,211,77,0.3)',
                    fontFamily:"'DM Sans',sans-serif",
                    display:'inline-flex', alignItems:'center', gap:3,
                  }}>
                    <Pin size={8}/> Pinned
                  </span>
                )}
                <span style={{ fontSize:11, color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif" }}>
                  By {item.creatorName || 'Admin'}
                </span>
                <span style={{ fontSize:11, color:'rgba(255,255,255,0.2)', fontFamily:"'JetBrains Mono',monospace" }}>
                  {new Date(item.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              style={{
                width:32, height:32, borderRadius:9,
                border:'1px solid rgba(255,255,255,0.1)',
                background:'rgba(255,255,255,0.05)',
                color:'rgba(255,255,255,0.5)',
                cursor:'pointer', display:'flex', alignItems:'center',
                justifyContent:'center', flexShrink:0,
              }}
            >
              <X size={14}/>
            </button>
          </div>
        </div>

        <div style={{ padding:'22px', overflowY:'auto', flex:1 }}>
          <p style={{
            fontSize:14.5, color:'rgba(255,255,255,0.78)',
            lineHeight:1.8, fontFamily:"'DM Sans',sans-serif",
            whiteSpace:'pre-wrap', margin:0,
          }}>
            {item.message}
          </p>
          {item.expiresAt && (
            <div style={{
              marginTop:18, padding:'10px 14px', borderRadius:10,
              background:'rgba(245,158,11,0.07)',
              border:'1px solid rgba(245,158,11,0.2)',
              fontSize:12.5, color:'#FDE68A',
              fontFamily:"'DM Sans',sans-serif",
            }}>
              Expires: {new Date(item.expiresAt).toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'})}
            </div>
          )}
        </div>

        <div style={{
          padding:'14px 22px',
          borderTop:'1px solid rgba(255,255,255,0.06)',
          display:'flex', justifyContent:'flex-end', flexShrink:0,
        }}>
          <button
            onClick={onClose}
            style={{
              padding:'9px 24px', borderRadius:10,
              border:'1px solid rgba(255,255,255,0.12)',
              background:'rgba(255,255,255,0.06)',
              color:'rgba(255,255,255,0.7)',
              cursor:'pointer', fontSize:13, fontWeight:600,
              fontFamily:"'DM Sans',sans-serif",
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function AnnItem({ a, onReadMore }) {
  const tc = TYPE_CFG[a.type] || TYPE_CFG.info;
  return (
    <div
      style={{ padding:'13px 16px', borderBottom:'1px solid var(--border-soft)', display:'flex', gap:10 }}
      onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.02)'; }}
      onMouseLeave={e => { e.currentTarget.style.background='transparent'; }}
    >
      <div style={{
        width:34, height:34, borderRadius:9,
        background:tc.bg, border:'1px solid ' + tc.border,
        display:'flex', alignItems:'center', justifyContent:'center',
        color:tc.color, flexShrink:0, marginTop:1,
      }}>
        {tc.icon}
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{
          fontFamily:"'Bricolage Grotesque',sans-serif",
          fontWeight:700, fontSize:13.5,
          color:'var(--text-primary)', marginBottom:4, lineHeight:1.3,
        }}>
          {a.title}
        </div>
        <div style={{
          fontSize:12.5, color:'rgba(255,255,255,0.5)', lineHeight:1.55,
          fontFamily:"'DM Sans',sans-serif",
          overflow:'hidden', display:'-webkit-box',
          WebkitLineClamp:2, WebkitBoxOrient:'vertical', marginBottom:7,
        }}>
          {a.message}
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
          <span style={{ fontSize:10.5, fontWeight:600, color:tc.color, fontFamily:"'DM Sans',sans-serif" }}>
            {a.type.charAt(0).toUpperCase() + a.type.slice(1)}
          </span>
          <span style={{ fontSize:10.5, color:'rgba(255,255,255,0.2)', fontFamily:"'JetBrains Mono',monospace" }}>
            {new Date(a.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short'})}
          </span>
          <button
            onClick={() => onReadMore(a)}
            style={{
              marginLeft:'auto',
              fontSize:11.5, fontWeight:700,
              color:tc.color, background:tc.bg,
              border:'1px solid ' + tc.border,
              borderRadius:6, padding:'3px 11px',
              cursor:'pointer', fontFamily:"'DM Sans',sans-serif",
              display:'flex', alignItems:'center', gap:4, whiteSpace:'nowrap',
            }}
          >
            Read full
            <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AnnouncementBell() {
  const { user } = useAuth();
  const [items,   setItems]   = useState([]);
  const [open,    setOpen]    = useState(false);
  const [unseen,  setUnseen]  = useState(0);
  const [reading, setReading] = useState(null);
  const ref = useRef();

  const load = async () => {
    try {
      const r = await api.get('/announcements');
      const data = r.data.data || [];
      setItems(data);
      const seen = getSeen();
      setUnseen(data.filter(a => !seen.includes(a._id)).length);
    } catch {}
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = e => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleOpen = () => {
    setOpen(v => !v);
    items.forEach(a => addSeen(a._id));
    setUnseen(0);
  };

  const pinned  = items.filter(a => a.pinned);
  const regular = items.filter(a => !a.pinned);

  return (
    <>
      <div ref={ref} style={{ position:'relative' }}>
        <button
          onClick={handleOpen}
          style={{
            position:'relative', width:36, height:36, borderRadius:10,
            border: open ? '1px solid var(--accent)' : '1px solid var(--border-mid)',
            background: open ? 'var(--accent-soft)' : 'var(--bg-overlay)',
            color: open ? 'var(--accent-text)' : 'var(--text-secondary)',
            cursor:'pointer', display:'flex', alignItems:'center',
            justifyContent:'center', transition:'all .15s',
          }}
        >
          <Megaphone size={16}/>
          {unseen > 0 && (
            <span style={{
              position:'absolute', top:-5, right:-5,
              minWidth:18, height:18, borderRadius:99,
              background:'#EF4444', color:'#fff',
              fontSize:10, fontWeight:800,
              display:'flex', alignItems:'center', justifyContent:'center',
              fontFamily:"'DM Sans',sans-serif", padding:'0 4px',
              border:'2px solid var(--bg-base)',
            }}>
              {unseen > 9 ? '9+' : unseen}
            </span>
          )}
        </button>

        {open && (
          <div style={{
            position:'absolute', top:'calc(100% + 8px)', right:0,
            width:400, maxHeight:560, borderRadius:16,
            background:'var(--bg-surface)', border:'1px solid var(--border-mid)',
            boxShadow:'0 20px 60px rgba(0,0,0,0.5)',
            zIndex:1000, overflow:'hidden',
            display:'flex', flexDirection:'column',
          }}>
            <div style={{
              padding:'14px 16px', borderBottom:'1px solid var(--border-soft)',
              display:'flex', alignItems:'center', justifyContent:'space-between',
            }}>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <Megaphone size={15} color="var(--accent-text)"/>
                <span style={{ fontFamily:"'Bricolage Grotesque',sans-serif", fontWeight:700, fontSize:14, color:'var(--text-primary)' }}>
                  Announcements
                </span>
                {items.length > 0 && (
                  <span style={{
                    fontSize:11, fontWeight:700, padding:'2px 7px', borderRadius:5,
                    background:'var(--accent-soft)', color:'var(--accent-text)',
                    fontFamily:"'DM Sans',sans-serif",
                  }}>
                    {items.length}
                  </span>
                )}
              </div>
              <button
                onClick={() => setOpen(false)}
                style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', display:'flex' }}
              >
                <X size={15}/>
              </button>
            </div>

            <div style={{ overflowY:'auto', flex:1 }}>
              {items.length === 0 ? (
                <div style={{ textAlign:'center', padding:'40px 20px' }}>
                  <Megaphone size={32} color="var(--border-mid)" style={{ margin:'0 auto 10px', display:'block' }}/>
                  <p style={{ fontSize:13, color:'var(--text-muted)', fontFamily:"'DM Sans',sans-serif" }}>No announcements</p>
                </div>
              ) : (
                <>
                  {pinned.length > 0 && (
                    <>
                      <div style={{
                        padding:'8px 16px 4px', fontSize:10, fontWeight:700,
                        letterSpacing:'0.1em', textTransform:'uppercase',
                        color:'rgba(255,255,255,0.25)', fontFamily:"'DM Sans',sans-serif",
                        display:'flex', alignItems:'center', gap:5,
                      }}>
                        <Pin size={9}/> Pinned
                      </div>
                      {pinned.map(a => <AnnItem key={a._id} a={a} onReadMore={a => { setReading(a); setOpen(false); }}/>)}
                    </>
                  )}
                  {regular.length > 0 && (
                    <>
                      {pinned.length > 0 && (
                        <div style={{
                          padding:'8px 16px 4px', fontSize:10, fontWeight:700,
                          letterSpacing:'0.1em', textTransform:'uppercase',
                          color:'rgba(255,255,255,0.25)', fontFamily:"'DM Sans',sans-serif",
                        }}>
                          Recent
                        </div>
                      )}
                      {regular.map(a => <AnnItem key={a._id} a={a} onReadMore={a => { setReading(a); setOpen(false); }}/>)}
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <ReadModal item={reading} onClose={() => setReading(null)}/>
    </>
  );
}