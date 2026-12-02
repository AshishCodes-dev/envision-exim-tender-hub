import { useEffect, useState } from 'react';
import { Cloud, X } from 'lucide-react';
import MultiStateSelect from './MultiStateSelect.jsx';

const DRAFT_KEY = 'envision_tender_draft_v1';

const DEFAULT_MODES = [
  'Sea Freight',
  'Air Freight',
  'Road / FTL',
  'Customs Clearance',
  'Warehousing & 3PL',
  'Multimodal',
];

const DEFAULT_STATUSES = ['Pending', 'Responded', 'Follow-up Required', 'Awarded', 'Closed'];
const DEFAULT_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

function buildInitialForm(initialData, employees) {
  if (initialData) {
    return {
      title: initialData.title || '',
      client_name: initialData.client_name || '',
      contact_person: initialData.contact_person || '',
      contact_phone: initialData.contact_phone || '',
      service_mode: initialData.service_mode || 'Sea Freight',
      origin_location: initialData.origin_location || '',
      destination_location: initialData.destination_location || '',
      states: Array.isArray(initialData.states) ? initialData.states : [],
      employee_id: initialData.employee_id || employees[0]?.id || '',
      status: initialData.status || 'Pending',
      priority: initialData.priority || 'Medium',
      estimated_value: initialData.estimated_value ?? '',
      enquiry_date: initialData.enquiry_date || new Date().toISOString().slice(0, 10),
      closing_date: initialData.closing_date || '',
      follow_up_date: initialData.follow_up_date || '',
      remarks: initialData.remarks || '',
      notify_ram_sir: Boolean(initialData.notify_ram_sir),
    };
  }

  try {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...parsed,
        employee_id: parsed.employee_id || employees[0]?.id || '',
      };
    }
  } catch {
    // Ignore malformed local draft
  }

  return {
    title: '',
    client_name: '',
    contact_person: '',
    contact_phone: '',
    service_mode: 'Sea Freight',
    origin_location: '',
    destination_location: '',
    states: ['Rajasthan'],
    employee_id: employees[0]?.id || '',
    status: 'Pending',
    priority: 'Medium',
    estimated_value: '',
    enquiry_date: new Date().toISOString().slice(0, 10),
    closing_date: '',
    follow_up_date: '',
    remarks: '',
    notify_ram_sir: false,
  };
}

export default function TenderFormModal({
  open,
  initialData,
  nextEnquiryId,
  employees,
  meta,
  onClose,
  onSubmit,
}) {
  const isEdit = Boolean(initialData);
  const [form, setForm] = useState(() => buildInitialForm(initialData, employees));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [draftSavedAt, setDraftSavedAt] = useState('');

  useEffect(() => {
    if (open) {
      setForm(buildInitialForm(initialData, employees));
      setError('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialData]);

  useEffect(() => {
    if (open && !form.employee_id && employees.length > 0) {
      setForm((prev) => ({ ...prev, employee_id: employees[0].id }));
    }
  }, [open, form.employee_id, employees]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || isEdit) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
        setDraftSavedAt(
          new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
        );
      } catch {
        // Storage full fallback ignored
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [form, open, isEdit]);

  if (!open) return null;

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.states.length) {
      setError('Select at least one state for this tender enquiry.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onSubmit({
        ...form,
        employee_id: Number(form.employee_id),
        estimated_value: Number(form.estimated_value) || 0,
      });
      if (!isEdit) {
        localStorage.removeItem(DRAFT_KEY);
      }
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const modes = meta.serviceModes?.length ? meta.serviceModes : DEFAULT_MODES;
  const statuses = meta.statuses?.length ? meta.statuses : DEFAULT_STATUSES;
  const priorities = meta.priorities?.length ? meta.priorities : DEFAULT_PRIORITIES;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75" onClick={onClose}>
      <div
        className="panel-enter w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-xl bg-[#0b0c10] border border-[#252a36] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#1e222b] flex items-center justify-between sticky top-0 bg-[#0b0c10] z-10">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold text-white">
                {isEdit ? 'Edit Tender Enquiry' : 'New Tender Enquiry'}
              </h2>
              <span className="font-mono-id text-[11px] font-semibold text-[#facc15] bg-[#facc15]/12 border border-[#facc15]/30 px-2 py-0.5 rounded">
                {isEdit ? initialData.enquiry_id : nextEnquiryId || 'AUTO-ID'}
              </span>
            </div>
            {!isEdit && draftSavedAt && (
              <p className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
                <Cloud className="w-3 h-3 text-emerald-400" />
                Draft auto-saved at {draftSavedAt}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#14171f] text-zinc-400 hover:text-white"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-red-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-zinc-300 font-medium mb-1.5">Tender Title *</label>
              <input
                required
                type="text"
                value={form.title}
                onChange={(e) => setField('title', e.target.value)}
                placeholder="e.g. Export Container Movement to Mundra Port"
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              />
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1.5">Client Company *</label>
              <input
                required
                type="text"
                value={form.client_name}
                onChange={(e) => setField('client_name', e.target.value)}
                placeholder="e.g. Aravali Stone Exports Pvt. Ltd."
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              />
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1.5">Assigned Employee *</label>
              <select
                required
                value={form.employee_id}
                onChange={(e) => setField('employee_id', e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.emp_code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1.5">Contact Person</label>
              <input
                type="text"
                value={form.contact_person}
                onChange={(e) => setField('contact_person', e.target.value)}
                placeholder="Client coordinator name"
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              />
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1.5">Contact Phone</label>
              <input
                type="text"
                value={form.contact_phone}
                onChange={(e) => setField('contact_phone', e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              />
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1.5">Service Mode *</label>
              <select
                value={form.service_mode}
                onChange={(e) => setField('service_mode', e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              >
                {modes.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1.5">Estimated Value (INR)</label>
              <input
                type="number"
                min="0"
                step="1000"
                value={form.estimated_value}
                onChange={(e) => setField('estimated_value', e.target.value)}
                placeholder="e.g. 2500000"
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white tabular-nums focus:outline-none focus:border-[#facc15]/60"
              />
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1.5">Origin Location *</label>
              <input
                required
                type="text"
                value={form.origin_location}
                onChange={(e) => setField('origin_location', e.target.value)}
                placeholder="e.g. Jaipur ICD"
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              />
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1.5">Destination Location *</label>
              <input
                required
                type="text"
                value={form.destination_location}
                onChange={(e) => setField('destination_location', e.target.value)}
                placeholder="e.g. Mundra Port / Dubai"
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-zinc-300 font-medium mb-1.5">
                States Covered (Multiple Selection) *
              </label>
              <MultiStateSelect
                selected={form.states}
                onChange={(nextStates) => setField('states', nextStates)}
                placeholder="Choose one or more Indian states..."
              />
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1.5">Status</label>
              <select
                value={form.status}
                onChange={(e) => setField('status', e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              >
                {statuses.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1.5">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setField('priority', e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              >
                {priorities.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:col-span-2">
              <div>
                <label className="block text-zinc-300 font-medium mb-1.5">Enquiry Date</label>
                <input
                  type="date"
                  value={form.enquiry_date}
                  onChange={(e) => setField('enquiry_date', e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
                />
              </div>
              <div>
                <label className="block text-zinc-300 font-medium mb-1.5">Closing Date</label>
                <input
                  type="date"
                  value={form.closing_date}
                  onChange={(e) => setField('closing_date', e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
                />
              </div>
              <div>
                <label className="block text-zinc-300 font-medium mb-1.5">Follow-up Date</label>
                <input
                  type="date"
                  value={form.follow_up_date}
                  onChange={(e) => setField('follow_up_date', e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-zinc-300 font-medium mb-1.5">Remarks</label>
              <textarea
                rows={2}
                value={form.remarks}
                onChange={(e) => setField('remarks', e.target.value)}
                placeholder="Commercial notes, port requirements, or follow-up details..."
                className="w-full p-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 rounded-lg bg-[#111319] border border-[#1e222b] px-3.5 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.notify_ram_sir}
              onChange={(e) => setField('notify_ram_sir', e.target.checked)}
              className="accent-[#facc15] w-4 h-4"
            />
            <span className="text-zinc-200">
              Flag and send executive notification to <strong className="text-[#facc15]">Ram Sir</strong>
            </span>
          </label>

          <div className="pt-3 pb-1 border-t border-[#1e222b] flex items-center justify-end gap-2.5 sticky bottom-0 bg-[#0b0c10] z-10">
            <button
              type="button"
              onClick={onClose}
              className="btn-tactile h-9 px-4 rounded-lg bg-[#14171f] border border-[#242936] text-zinc-300 hover:text-white font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-tactile h-9 px-5 rounded-lg bg-[#facc15] hover:bg-[#eab308] text-black font-semibold disabled:opacity-60"
            >
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Enquiry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
