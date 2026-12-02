import { AlertTriangle } from 'lucide-react';

export default function ConfirmDeleteModal({ tender, deleting, onCancel, onConfirm }) {
  if (!tender) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75" onClick={onCancel}>
      <div
        className="panel-enter w-full max-w-md rounded-xl bg-[#0b0c10] border border-[#252a36] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-red-500/12 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Delete Tender Enquiry</h3>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Delete <span className="font-mono-id text-[#facc15]">{tender.enquiry_id}</span> (
              {tender.client_name}) from the SQL database? This action cannot be undone.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="btn-tactile h-9 px-4 rounded-lg bg-[#14171f] border border-[#242936] text-xs font-medium text-zinc-300 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className="btn-tactile h-9 px-4 rounded-lg bg-red-500 hover:bg-red-600 text-xs font-semibold text-white disabled:opacity-60"
          >
            {deleting ? 'Deleting...' : 'Delete Record'}
          </button>
        </div>
      </div>
    </div>
  );
}
