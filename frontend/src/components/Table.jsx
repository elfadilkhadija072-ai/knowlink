export default function Table({ columns, rows, keyField = "id", emptyState = null }) {
  if (!rows || rows.length === 0) {
    return emptyState;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className={`px-4 py-3 ${col.className || ""}`}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row, idx) => (
            <tr
              key={row[keyField] ?? idx}
              className="transition-colors hover:bg-slate-50/70"
            >
              {columns.map((col) => (
                <td key={col.key} className={`px-4 py-3.5 text-slate-700 ${col.cellClassName || ""}`}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
