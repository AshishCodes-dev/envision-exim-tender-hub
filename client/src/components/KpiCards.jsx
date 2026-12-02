import { Clock, CheckCircle2, FileStack, AlertCircle } from 'lucide-react';
import { formatINRCompact } from '../utils/format.js';

export default function KpiCards({ summary, activeStatus, onSelectStatus }) {
  const cards = [
    {
      key: 'All',
      label: 'TOTAL ENQUIRIES',
      value: summary.totalEnquiries,
      sub: `${formatINRCompact(summary.totalPipelineValue)} pipeline`,
      badgeClass: 'bg-[#facc15]/10 text-[#facc15] border-[#facc15]/25',
      accent: 'text-[#facc15]',
      icon: FileStack,
      iconColor: 'text-[#facc15]',
    },
    {
      key: 'Pending',
      label: 'PENDING ENQUIRIES',
      value: summary.pendingEnquiries,
      sub: `${summary.closingSoonCount} closing soon`,
      badgeClass: 'bg-zinc-900 text-zinc-200 border-zinc-700/80',
      accent: 'text-white',
      icon: Clock,
      iconColor: 'text-zinc-300',
    },
    {
      key: 'Responded',
      label: 'RESPONDED ENQUIRIES',
      value: summary.respondedEnquiries,
      sub: `${summary.awardedEnquiries} awarded (${summary.winRate}% win)`,
      badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
      accent: 'text-emerald-400',
      icon: CheckCircle2,
      iconColor: 'text-emerald-400',
    },
    {
      key: 'Follow-up Required',
      label: 'FOLLOW-UP REQUIRED',
      value: summary.followUpRequired,
      sub: `${summary.unreadAlerts} Ram Sir alert(s)`,
      badgeClass: 'bg-[#facc15]/10 text-[#facc15] border-[#facc15]/25',
      accent: 'text-[#facc15]',
      icon: AlertCircle,
      iconColor: 'text-[#facc15]',
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const selected = activeStatus === card.key;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectStatus(selected && card.key !== 'All' ? 'All' : card.key)}
            className={`btn-tactile text-left rounded-xl p-5 bg-[#0b0c10] border ${
              selected
                ? 'border-[#facc15]/60 bg-[#101218]'
                : 'border-[#1e222b] hover:border-[#2e3442]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-[0.1em] text-zinc-400">
                {card.label}
              </span>
              <Icon className={`w-4 h-4 ${card.iconColor}`} />
            </div>

            <p className={`text-3xl font-bold tabular-nums mt-3 ${card.accent}`}>{card.value}</p>
            <span
              className={`inline-block mt-2.5 text-[11px] font-medium px-2 py-0.5 rounded border tabular-nums ${card.badgeClass}`}
            >
              {card.sub}
            </span>
          </button>
        );
      })}
    </section>
  );
}
