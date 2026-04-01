export default function Table({ columns, data, loading, emptyMessage = 'No data found' }) {
  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="w-10 h-10 rounded-full border-4 border-violet-200 border-t-violet-600 animate-spin" />
      <p className="text-slate-400 text-sm font-semibold">Loading data…</p>
    </div>
  );
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr style={{ borderBottom: '2px solid #f1f5f9' }}>
            {columns.map(col => (
              <th key={col.key} className="text-left py-3 px-4" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8' }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <div className="text-5xl opacity-30">📂</div>
                  <p className="text-slate-400 font-semibold text-sm">{emptyMessage}</p>
                </div>
              </td>
            </tr>
          ) : data.map((row, i) => (
            <tr key={row._id || i} className="table-row">
              {columns.map(col => (
                <td key={col.key} className="py-4 px-4 text-sm text-slate-700">
                  {col.render ? col.render(row) : row[col.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
