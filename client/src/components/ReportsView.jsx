import { FileDown, FileSpreadsheet, Layers, Users } from 'lucide-react';
import { formatINRCompact } from '../utils/format.js';

export default function ReportsView({
  tenders,
  dashboard,
  hasActiveFilter,
  onDownloadFullWorkbook,
  onDownloadFilteredWorkbook,
}) {
  const { summary, stateBreakdown, employeeBreakdown } = dashboard;

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-sm font-semibold text-white">Excel Reports &amp; Operational Exports</h2>
        <p className="text-xs text-zinc-400 mt-0.5">
          Download structured multi-sheet Excel (.xlsx) workbooks for management review and daily
          dispatch tracking.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="rounded-xl bg-[#0b0c10] border border-[#1e222b] p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="w-9 h-9 rounded-lg bg-[#facc15]/12 border border-[#facc15]/25 flex items-center justify-center text-[#facc15]">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-white mt-3">Master Tender Workbook</h3>
            <p className="text-xs text-zinc-400 mt-1">
              Includes 3 Excel tabs: All Enquiries, State-Wise Summary, and Employee Performance.
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadFullWorkbook}
            className="btn-tactile h-9 px-4 rounded-lg bg-[#facc15] hover:bg-[#eab308] text-black text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <FileDown className="w-4 h-4" />
            <span>Download Master (.xlsx)</span>
          </button>
        </article>

        <article className="rounded-xl bg-[#0b0c10] border border-[#1e222b] p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="w-9 h-9 rounded-lg bg-[#14171f] border border-[#242936] flex items-center justify-center text-white">
              <Layers className="w-4 h-4 text-[#facc15]" />
            </div>
            <h3 className="text-sm font-semibold text-white mt-3">Filtered Enquiries Export</h3>
            <p className="text-xs text-zinc-400 mt-1">
              Exports the currently filtered view ({tenders.length} record
              {tenders.length === 1 ? '' : 's'}).
              {!hasActiveFilter && ' Apply state or status filters to narrow this export.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadFilteredWorkbook}
            className="btn-tactile h-9 px-4 rounded-lg bg-[#12141a] border border-[#242936] hover:border-[#facc15]/60 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <FileDown className="w-4 h-4 text-[#facc15]" />
            <span>Export Current View (.xlsx)</span>
          </button>
        </article>

        <article className="rounded-xl bg-[#0b0c10] border border-[#1e222b] p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="w-9 h-9 rounded-lg bg-[#14171f] border border-[#242936] flex items-center justify-center text-white">
              <Users className="w-4 h-4 text-[#facc15]" />
            </div>
            <h3 className="text-sm font-semibold text-white mt-3">Live Database Snapshot</h3>
            <div className="mt-2 space-y-1 text-xs text-zinc-400 tabular-nums">
              <p>Total Enquiries: {summary.totalEnquiries}</p>
              <p>Active States: {stateBreakdown.length}</p>
              <p>Team Members: {employeeBreakdown.length}</p>
              <p className="text-white font-semibold pt-1">
                Pipeline: {formatINRCompact(summary.totalPipelineValue)}
              </p>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
