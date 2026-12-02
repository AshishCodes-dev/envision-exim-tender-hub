import { Eye, FileDown, Pencil, Trash2 } from 'lucide-react';
import { formatINRCompact, formatShortDate } from '../utils/format.js';

const FILTER_TABS = ['All', 'Pending', 'Responded', 'Follow-up Required', 'Awarded'];
const ROW_STATUSES = ['Pending', 'Responded', 'Follow-up Required', 'Awarded', 'Closed'];

const STATUS_BADGE = {
  Pending: 'bg-zinc-900 text-zinc-100 border-zinc-700',
  Responded: 'bg-emerald-500/12 text-emerald-400 border-emerald-500/30',
  'Follow-up Required': 'bg-[#facc15]/12 text-[#facc15] border-[#facc15]/30',
  Awarded: 'bg-white/12 text-white border-white/25',
  Closed: 'bg-zinc-950 text-zinc-500 border-zinc-800',
};

export default function RecentTendersTable({
  tenders,
  loading,
  activeStatus,
  onSelectStatus,
  onViewTender,
  onEditTender,
  onDeleteTender,
  onQuickStatusChange,
  onExportExcel,
}) {
  return (
    <section className="rounded-xl bg-[#0b0c10] border border-[#1e222b] overflow-hidden">
      <div className="px-5 py-4 border-b border-[#1e222b] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Tender Enquiries</h2>
          <p className="text-xs text-zinc-400 mt-0.5 tabular-nums">
            Showing {tenders.length} record(s) &middot; Changes auto-save to SQL
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_TABS.map((tab) => {
            const active = activeStatus === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onSelectStatus(tab)}
                className={`btn-tactile px-2.5 py-1.5 rounded-md text-xs font-medium border ${
                  active
                    ? 'bg-[#facc15] text-black border-[#facc15] font-semibold'
                    : 'bg-[#12141a] text-zinc-300 border-[#1e222b] hover:border-[#2e3442] hover:text-white'
                }`}
              >
                {tab}
              </button>
            );
          })}
          {onExportExcel && (
            <button
              type="button"
              onClick={onExportExcel}
              className="btn-tactile px-2.5 py-1.5 rounded-md text-xs font-medium border bg-[#12141a] text-[#facc15] border-[#252a36] hover:border-[#facc15]/60 flex items-center gap-1.5 ml-1"
              title="Export visible records to Excel (.xlsx)"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Excel</span>
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[880px]">
          <thead>
            <tr className="border-b border-[#1e222b] bg-[#0e1015] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              <th className="py-3 px-5">Enquiry ID</th>
              <th className="py-3 px-4">Tender &amp; Client</th>
              <th className="py-3 px-4">States</th>
              <th className="py-3 px-4">Assigned To</th>
              <th className="py-3 px-4">Value</th>
              <th className="py-3 px-4">Closing</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#181b23] text-[13px]">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-xs text-zinc-400">
                  Loading tender enquiries...
                </td>
              </tr>
            ) : tenders.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-xs text-zinc-400">
                  No tender enquiries match your active filters.
                </td>
              </tr>
            ) : (
              tenders.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onViewTender(row)}
                  className="hover:bg-[#11131a] transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-5 align-top whitespace-nowrap">
                    <span className="font-mono-id text-xs font-semibold text-[#facc15]">
                      {row.enquiry_id}
                    </span>
                    <p className="text-[11px] text-zinc-500 mt-0.5">{row.service_mode}</p>
                  </td>

                  <td className="py-3.5 px-4 align-top max-w-xs">
                    <p className="font-medium text-white truncate">{row.title}</p>
                    <p className="text-xs text-zinc-400 truncate mt-0.5">{row.client_name}</p>
                  </td>

                  <td className="py-3.5 px-4 align-top">
                    <div className="flex flex-wrap gap-1 max-w-[180px]">
                      {row.states.map((st) => (
                        <span
                          key={st}
                          className="text-[11px] px-1.5 py-0.5 rounded bg-[#14171f] border border-[#232834] text-zinc-200"
                        >
                          {st}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 align-top">
                    <p className="text-white font-medium">{row.employee_name}</p>
                    <p className="text-[11px] font-mono-id text-zinc-500 mt-0.5">{row.emp_code}</p>
                  </td>

                  <td className="py-3.5 px-4 align-top font-semibold tabular-nums text-white whitespace-nowrap">
                    {formatINRCompact(row.estimated_value)}
                  </td>

                  <td className="py-3.5 px-4 align-top text-xs text-zinc-300 tabular-nums whitespace-nowrap">
                    {formatShortDate(row.closing_date)}
                  </td>

                  <td
                    className="py-3.5 px-4 align-top whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <select
                      aria-label={`Change status for ${row.enquiry_id}`}
                      value={row.status}
                      onChange={(e) => onQuickStatusChange(row, e.target.value)}
                      className={`h-7 px-2 rounded text-[11px] font-medium border cursor-pointer focus:outline-none ${
                        STATUS_BADGE[row.status] || STATUS_BADGE.Pending
                      }`}
                    >
                      {ROW_STATUSES.map((st) => (
                        <option key={st} value={st} className="bg-[#0b0c10] text-white">
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td
                    className="py-3.5 px-5 align-top text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onViewTender(row)}
                        className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-[#1a1e28]"
                        title="View details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditTender(row)}
                        className="p-1.5 rounded-md text-zinc-400 hover:text-[#facc15] hover:bg-[#1a1e28]"
                        title="Edit enquiry"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTender(row)}
                        className="p-1.5 rounded-md text-zinc-400 hover:text-red-400 hover:bg-[#1a1e28]"
                        title="Delete enquiry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
