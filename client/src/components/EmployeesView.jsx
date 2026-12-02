import { useState } from 'react';
import { ArrowRight, Mail, MapPin, Phone, Plus, Trash2, X } from 'lucide-react';
import { formatINRCompact } from '../utils/format.js';
import { INDIAN_STATES } from '../utils/states.js';

export default function EmployeesView({
  employees,
  onSelectEmployeeFilter,
  onAddEmployee,
  onDeleteEmployee,
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    role: '',
    department: 'Tender & EXIM',
    state_region: 'Rajasthan',
    email: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onAddEmployee(form);
      setForm({
        name: '',
        role: '',
        department: 'Tender & EXIM',
        state_region: 'Rajasthan',
        email: '',
        phone: '',
      });
      setShowAdd(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Employee-Wise Tender Tracking</h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Track workload, pending bids, and pipeline value handled by each executive.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((prev) => !prev)}
          className="btn-tactile h-9 px-3.5 rounded-lg bg-[#facc15] hover:bg-[#eab308] text-black text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto"
        >
          {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showAdd ? 'Close Form' : 'Add Employee'}</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleSubmit}
          className="panel-enter rounded-xl bg-[#0b0c10] border border-[#252a36] p-5 space-y-4 text-xs"
        >
          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-3 py-2 text-red-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-zinc-300 font-medium mb-1">Full Name *</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Karan Singhania"
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              />
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1">Role / Designation *</label>
              <input
                required
                type="text"
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                placeholder="e.g. Export Desk Executive"
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              />
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1">Primary State *</label>
              <select
                value={form.state_region}
                onChange={(e) => setForm((p) => ({ ...p, state_region: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1">Work Email *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="name@envisionexim.in"
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              />
            </div>

            <div>
              <label className="block text-zinc-300 font-medium mb-1">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+91 98XXXXXXXX"
                className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={saving}
                className="btn-tactile h-9 px-5 rounded-lg bg-[#facc15] hover:bg-[#eab308] text-black font-semibold disabled:opacity-60"
              >
                {saving ? 'Adding...' : 'Save Employee'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {employees.map((emp) => (
          <article
            key={emp.id}
            className="rounded-xl bg-[#0b0c10] border border-[#1e222b] p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono-id text-[11px] font-semibold text-[#facc15]">
                    {emp.emp_code}
                  </span>
                  <h3 className="text-sm font-semibold text-white mt-0.5">{emp.name}</h3>
                  <p className="text-xs text-zinc-400">{emp.role}</p>
                </div>

                {emp.total_tenders === 0 && (
                  <button
                    type="button"
                    onClick={() => onDeleteEmployee(emp)}
                    className="p-1.5 rounded-md text-zinc-500 hover:text-red-400 hover:bg-[#14171f]"
                    title="Remove employee"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="mt-3 space-y-1 text-[11px] text-zinc-400">
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Region: {emp.state_region}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-zinc-500" />
                  <span className="truncate">{emp.email}</span>
                </p>
                {emp.phone && (
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-zinc-500" />
                    <span>{emp.phone}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-4 gap-2 text-center rounded-lg bg-[#111319] border border-[#1e222b] p-2.5">
                <div>
                  <p className="text-[10px] text-zinc-400">Total</p>
                  <p className="text-sm font-bold text-white tabular-nums">{emp.total_tenders}</p>
                </div>
                <div>
                  <p className="text-[10px] text-zinc-400">Pending</p>
                  <p className="text-sm font-bold text-[#facc15] tabular-nums">{emp.pending_count}</p>
                </div>
                <div>
                  <p className="text-[10px] text-zinc-400">Responded</p>
                  <p className="text-sm font-bold text-emerald-400 tabular-nums">
                    {emp.responded_count}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-zinc-400">Follow-up</p>
                  <p className="text-sm font-bold text-white tabular-nums">{emp.follow_up_count}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-semibold tabular-nums text-white">
                  {formatINRCompact(emp.pipeline_value)}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectEmployeeFilter(emp.id)}
                  className="btn-tactile text-xs font-medium text-[#facc15] hover:underline flex items-center gap-1"
                >
                  <span>View Enquiries</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
