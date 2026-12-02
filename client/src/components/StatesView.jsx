import { ArrowRight, FileDown, MapPin } from 'lucide-react';
import { formatINRCompact } from '../utils/format.js';

export default function StatesView({
  stateBreakdown,
  onSelectStateFilter,
  onExportExcel,
}) {
  const maxCount = stateBreakdown.reduce((acc, row) => Math.max(acc, row.total), 1);

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">State-Wise Tender Management</h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Track Pan-India enquiry volume, pending follow-ups, and corridor pipeline across states.
          </p>
        </div>
        <button
          type="button"
          onClick={onExportExcel}
          className="btn-tactile h-9 px-3.5 rounded-lg bg-[#12141a] border border-[#242936] hover:border-[#facc15]/60 text-xs font-medium text-white flex items-center gap-2 self-start sm:self-auto"
        >
          <FileDown className="w-4 h-4 text-[#facc15]" />
          <span>Download State Report (.xlsx)</span>
        </button>
      </div>

      {stateBreakdown.length === 0 ? (
        <div className="rounded-xl bg-[#0b0c10] border border-[#1e222b] p-8 text-center text-xs text-zinc-400">
          No state records found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {stateBreakdown.map((st) => {
            const barWidth = Math.max(8, Math.round((st.total / maxCount) * 100));
            return (
              <article
                key={st.state}
                className="rounded-xl bg-[#0b0c10] border border-[#1e222b] p-5 flex flex-col justify-between gap-4 hover:border-[#2c313d] transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-[#facc15]/12 border border-[#facc15]/25 flex items-center justify-center text-[#facc15]">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white">{st.state}</h3>
                        <p className="text-[11px] text-zinc-400 tabular-nums">
                          {formatINRCompact(st.pipelineValue)} pipeline
                        </p>
                      </div>
                    </div>
                    <span className="font-mono-id text-lg font-bold text-[#facc15] tabular-nums">
                      {st.total}
                    </span>
                  </div>

                  <div className="mt-3.5 h-1.5 w-full rounded-full bg-[#151821] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#facc15]"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-4 gap-2 text-center rounded-lg bg-[#111319] border border-[#1e222b] p-2.5">
                    <div>
                      <p className="text-[10px] text-zinc-400">Pending</p>
                      <p className="text-xs font-bold text-[#facc15] tabular-nums mt-0.5">
                        {st.pending}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-zinc-400">Responded</p>
                      <p className="text-xs font-bold text-emerald-400 tabular-nums mt-0.5">
                        {st.responded}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-zinc-400">Follow-up</p>
                      <p className="text-xs font-bold text-white tabular-nums mt-0.5">
                        {st.followUp}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-zinc-400">Awarded</p>
                      <p className="text-xs font-bold text-white tabular-nums mt-0.5">
                        {st.awarded}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectStateFilter(st.state)}
                    className="btn-tactile w-full h-8 rounded-lg bg-[#12141a] hover:bg-[#191c25] border border-[#242936] text-xs font-medium text-[#facc15] flex items-center justify-center gap-1.5"
                  >
                    <span>Filter State Enquiries</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
