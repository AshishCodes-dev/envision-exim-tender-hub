import { Award, MapPin } from 'lucide-react';
import { formatINRCompact } from '../utils/format.js';

export default function PipelineStrip({ summary, stateBreakdown, modeBreakdown }) {
  const totalValue = summary.totalPipelineValue || 0;
  const awardedValue = summary.awardedValue || 0;
  const progressPct = totalValue > 0 ? Math.min(100, Math.round((awardedValue / totalValue) * 100)) : 0;
  const topState = stateBreakdown[0];

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded-xl bg-[#0b0c10] border border-[#1e222b] p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#facc15]/12 border border-[#facc15]/25 flex items-center justify-center text-[#facc15] shrink-0">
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

        <div className="mt-4 h-2 w-full rounded-full bg-[#171a22] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#facc15] transition-all duration-300"
            style={{ width: `${Math.max(progressPct, 4)}%` }}
          />
        </div>
      </div>

      <div className="rounded-xl bg-[#0b0c10] border border-[#1e222b] p-5 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#14171f] border border-[#242936] flex items-center justify-center text-white shrink-0">
              <MapPin className="w-5 h-5 text-[#facc15]" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-zinc-400">
                Top Active Corridor
              </p>
              <p className="text-sm font-semibold text-white mt-0.5">
                {topState
                  ? `${topState.state} (${topState.total} enquiries \u00b7 ${formatINRCompact(topState.pipelineValue)})`
                  : 'No state records yet'}
              </p>
            </div>
          </div>
          <span className="text-xs font-mono-id text-zinc-300 bg-[#14171f] border border-[#242936] px-2 py-1 rounded">
            {stateBreakdown.length} States
          </span>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2">
          {modeBreakdown.slice(0, 4).map((m) => (
            <span
              key={m.mode}
              className="text-[11px] text-zinc-300 bg-[#12141a] border border-[#1e222b] px-2.5 py-1 rounded-md tabular-nums"
            >
              {m.mode}: <strong className="text-white">{m.total}</strong>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
