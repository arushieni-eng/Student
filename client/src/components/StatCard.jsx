export default function StatCard({ icon, label, value, colorClass = 'stat-violet', trend, sub }) {
  return (
    <div className={`stat-card text-white ${colorClass} stagger`}>
      <div className="flex items-start justify-between mb-4 relative z-10">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl bg-white/15">
          {icon}
        </div>
        {trend && (
          <span className="text-xs font-bold bg-white/15 px-2 py-1 rounded-full flex items-center gap-1">
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
        {sub && !trend && (
          <span className="text-xs font-bold bg-white/15 px-2 py-1 rounded-full">{sub}</span>
        )}
      </div>
      <div className="relative z-10">
        <p className="text-white/65 text-xs font-bold uppercase tracking-widest mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{label}</p>
        <p className="text-3xl font-bold text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', textShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>{value}</p>
      </div>
    </div>
  );
}
