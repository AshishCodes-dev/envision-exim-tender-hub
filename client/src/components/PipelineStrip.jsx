import { Award, MapPin, Trophy } from 'lucide-react';
import { formatINRCompact } from '../utils/format.js';

export default function PipelineStrip({
  summary,
  stateBreakdown,
  modeBreakdown,
  onOpenStates,
}) {
  const totalValue = summary.totalPipelineValue || 0;
  const awardedValue = summary.awardedValue || 0;
  const progressPct = totalValue > 0 ? Math.min(100, Math.round((awardedValue / totalValue) * 100)) : 0;
  const topState = stateBreakdown[0];
  const largestDeal = summary.largestDeal;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded-xl bg-[#0b0c10] border border-[#1e222b] p-5 flex flex-col justify-between gap-4 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#facc15]/12 border border-[#facc15]/25 flex items-center justify-center text-[#facc15] shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-zinc-400">
                Highest Value Enquiry
              </p>
              <p className="text-xl font-bold text-white mt-0.5 tabular-nums">
                {largestDeal ? formatINRCompact(largestDeal.estimated_value) : 'INR 0'}
              </p>
              <p className="text-xs text-zinc-400 mt-0.5 truncate">
                {largestDeal
                  ? `${largestDeal.enquiry_id} \u00b7 ${largestDeal.client_name}`
                  : 'Add an enquiry to track pipeline'}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-300 bg-[#14171f] border border-[#242936] px-2.5 py-1 rounded whitespace-nowrap">
              <MapPin className="w-3 h-3 text-[#facc15]" />
              {stateBreakdown.length} States
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#171a22]">
          <div className="flex flex-wrap gap-1.5">
            {modeBreakdown.slice(0, 3).map((m) => (
              <span
                key={m.mode}
                className="text-[11px] text-zinc-300 bg-[#12141a] border border-[#1e222b] px-2 py-0.5 rounded tabular-nums"
              >
                {m.mode}: <strong className="text-white">{m.total}</strong>
              </span>
            ))}
          </div>
          {topState && onOpenStates && (
            <button
              type="button"
              onClick={onOpenStates}
              className="text-[11px] font-medium text-[#facc15] hover:underline"
            >
              Top: {topState.state} ({topState.total})
            </button>
          )}
        </div>
      </div>

      <div className="rounded-xl bg-[#0b0c10] border border-[#1e222b] p-5 flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#14171f] border border-[#242936] flex items-center justify-center text-[#facc15] shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-zinc-400">
                Pipeline Conversion Target
              </p>
              <p className="text-sm font-semibold text-white mt-0.5 tabular-nums">
                {formatINRCompact(awardedValue)} awarded of {formatINRCompact(totalValue)}
              </p>
            </div>
          </div>
          <span className="text-lg font-bold tabular-nums text-[#facc15]">{progressPct}%</span>
        </div>

        <div className="space-y-2">
          <div className="h-2 w-full rounded-full bg-[#171a22] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#facc15] transition-all duration-300"
              style={{ width: `${Math.max(progressPct, 4)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-zinc-400 tabular-nums">
            <span>{summary.awardedEnquiries} tender(s) awarded</span>
            <span>{summary.pendingEnquiries + summary.followUpRequired} active open bids</span>
          </div>
        </div>
      </div>
    </section>
  );
}
