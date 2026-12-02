import { X, MapPin, User, Calendar, IndianRupee, Route, Pencil } from 'lucide-react';
import { formatINRExact, formatShortDate } from '../utils/format.js';

export default function TenderDetailDrawer({ tender, onClose, onEdit }) {
  if (!tender) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70" onClick={onClose}>
      <aside
        className="panel-enter w-full max-w-md bg-[#0b0c10] border-l border-[#1e222b] h-full overflow-y-auto p-6 flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#1e222b]">
            <div>
              <span className="font-mono-id text-xs font-semibold text-[#facc15]">
                {tender.enquiry_id}
              </span>
              <h3 className="text-base font-semibold text-white mt-1">{tender.title}</h3>
              <p className="text-xs text-zinc-400 mt-0.5">{tender.client_name}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-[#14171f] text-zinc-400 hover:text-white"
              aria-label="Close detail drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-5">
            <div className="rounded-lg bg-[#12141a] border border-[#1e222b] p-3">
              <p className="text-[11px] text-zinc-400">Status</p>
              <p className="text-xs font-semibold text-[#facc15] mt-1">{tender.status}</p>
            </div>
            <div className="rounded-lg bg-[#12141a] border border-[#1e222b] p-3">
              <p className="text-[11px] text-zinc-400">Priority</p>
              <p className="text-xs font-semibold text-white mt-1">{tender.priority}</p>
            </div>
          </div>

          <div className="mt-5 space-y-4 text-xs">
            <div className="flex items-start gap-2.5">
              <Route className="w-4 h-4 text-[#facc15] shrink-0 mt-0.5" />
              <div>
                <p className="text-zinc-400">Corridor ({tender.service_mode})</p>
                <p className="text-white font-medium mt-0.5">
                  {tender.origin_location} &rarr; {tender.destination_location}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#facc15] shrink-0 mt-0.5" />
              <div>
                <p className="text-zinc-400">States Covered</p>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {tender.states.map((st) => (
                    <span
                      key={st}
                      className="px-2 py-0.5 rounded bg-[#14171f] border border-[#242936] text-white"
                    >
                      {st}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <User className="w-4 h-4 text-[#facc15] shrink-0 mt-0.5" />
              <div>
                <p className="text-zinc-400">Handled By</p>
                <p className="text-white font-medium mt-0.5">
                  {tender.employee_name} ({tender.emp_code})
                </p>
                {tender.contact_person && (
                  <p className="text-zinc-400 mt-1">
                    Client Contact: {tender.contact_person} {tender.contact_phone}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <IndianRupee className="w-4 h-4 text-[#facc15] shrink-0 mt-0.5" />
              <div>
                <p className="text-zinc-400">Estimated Value</p>
                <p className="text-white font-semibold tabular-nums mt-0.5">
                  {formatINRExact(tender.estimated_value)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Calendar className="w-4 h-4 text-[#facc15] shrink-0 mt-0.5" />
              <div className="grid grid-cols-3 gap-3 w-full">
                <div>
                  <p className="text-zinc-400">Enquiry</p>
                  <p className="text-white tabular-nums mt-0.5">
                    {formatShortDate(tender.enquiry_date)}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-400">Closing</p>
                  <p className="text-white tabular-nums mt-0.5">
                    {formatShortDate(tender.closing_date)}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-400">Follow-up</p>
                  <p className="text-white tabular-nums mt-0.5">
                    {formatShortDate(tender.follow_up_date)}
                  </p>
                </div>
              </div>
            </div>

            {tender.remarks && (
              <div className="rounded-lg bg-[#12141a] border border-[#1e222b] p-3.5">
                <p className="text-zinc-400 mb-1">Remarks</p>
                <p className="text-zinc-200 leading-relaxed">{tender.remarks}</p>
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 mt-6 border-t border-[#1e222b] flex items-center justify-between gap-3">
          <span className="text-[11px] text-zinc-500">
            Synced: {formatShortDate(tender.cloud_synced_at || tender.updated_at)}
          </span>
          <button
            type="button"
            onClick={() => onEdit(tender)}
            className="btn-tactile h-8 px-3.5 rounded-lg bg-[#facc15] hover:bg-[#eab308] text-black text-xs font-semibold flex items-center gap-1.5"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit Enquiry</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
