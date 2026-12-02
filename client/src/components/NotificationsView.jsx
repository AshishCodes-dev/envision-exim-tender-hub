import { useState } from 'react';
import { Bell, CheckCheck, Copy, Send, Check } from 'lucide-react';
import { formatINRCompact, formatShortDate } from '../utils/format.js';

const SEVERITY_BADGE = {
  urgent: 'bg-red-500/12 text-red-400 border-red-500/30',
  warning: 'bg-[#facc15]/12 text-[#facc15] border-[#facc15]/30',
  info: 'bg-emerald-500/12 text-emerald-400 border-emerald-500/30',
};

export default function NotificationsView({
  notifications,
  unreadAlerts,
  tenders,
  onMarkRead,
  onMarkAllRead,
  onSendAlert,
  onInspectEnquiry,
}) {
  const [filter, setFilter] = useState('all');
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({
    enquiry_id: '',
    severity: 'warning',
    title: '',
    message: '',
  });
  const [error, setError] = useState('');

  const filtered = notifications.filter((n) => {
    if (filter === 'unread') return !n.is_read;
    if (filter === 'urgent') return n.severity === 'urgent';
    return true;
  });

  const handleCopyBriefing = async () => {
    const priorityItems = tenders.filter(
      (t) =>
        t.priority === 'Urgent' ||
        t.status === 'Follow-up Required' ||
        t.status === 'Pending'
    );

    const lines = [
      'ENVISION EXIM PVT. LTD. - Daily Tender Briefing for Ram Sir',
      `Date: ${new Date().toLocaleDateString('en-IN')}`,
      `Total Active Action Items: ${priorityItems.length}`,
      '',
      ...priorityItems.slice(0, 8).map(
        (t, idx) =>
          `${idx + 1}. ${t.enquiry_id} | ${t.client_name} | ${t.status} (${t.priority}) | ${t.states.join(', ')} | ${formatINRCompact(t.estimated_value)} | Handler: ${t.employee_name}`
      ),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      const linked = tenders.find((t) => t.enquiry_id === form.enquiry_id);
      await onSendAlert({
        tender_id: linked ? linked.id : null,
        enquiry_id: form.enquiry_id || null,
        severity: form.severity,
        title: form.title,
        message: form.message,
      });
      setForm({ enquiry_id: '', severity: 'warning', title: '', message: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Ram Sir Notifications Center</h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Automated MD escalations for urgent bids, overdue follow-ups, and awarded deals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyBriefing}
            className="btn-tactile h-9 px-3.5 rounded-lg bg-[#12141a] border border-[#242936] hover:border-[#facc15]/60 text-xs font-medium text-white flex items-center gap-1.5"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#facc15]" />
            )}
            <span>{copied ? 'Briefing Copied' : 'Copy WhatsApp Briefing'}</span>
          </button>

          {unreadAlerts > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="btn-tactile h-9 px-3.5 rounded-lg bg-[#facc15] hover:bg-[#eab308] text-black text-xs font-semibold flex items-center gap-1.5"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark All Read ({unreadAlerts})</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form
          onSubmit={handleSubmit}
          className="rounded-xl bg-[#0b0c10] border border-[#1e222b] p-5 space-y-3.5 text-xs h-fit"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-[#1e222b]">
            <Bell className="w-4 h-4 text-[#facc15]" />
            <h3 className="text-sm font-semibold text-white">Send Escalation to Ram Sir</h3>
          </div>

          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-3 py-2 text-red-300">
              {error}
            </div>
          )}

          <div>
            <label className="block text-zinc-300 font-medium mb-1">Link Enquiry (Optional)</label>
            <select
              value={form.enquiry_id}
              onChange={(e) => setForm((p) => ({ ...p, enquiry_id: e.target.value }))}
              className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
            >
              <option value="">General MD Alert</option>
              {tenders.map((t) => (
                <option key={t.id} value={t.enquiry_id}>
                  {t.enquiry_id} - {t.client_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-zinc-300 font-medium mb-1">Priority Level</label>
            <select
              value={form.severity}
              onChange={(e) => setForm((p) => ({ ...p, severity: e.target.value }))}
              className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
            >
              <option value="urgent">Urgent (Immediate Approval)</option>
              <option value="warning">Follow-up Escalation</option>
              <option value="info">Status Update</option>
            </select>
          </div>

          <div>
            <label className="block text-zinc-300 font-medium mb-1">Alert Title *</label>
            <input
              required
              type="text"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Rate approval needed for Mundra shipment"
              className="w-full h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
            />
          </div>

          <div>
            <label className="block text-zinc-300 font-medium mb-1">Message *</label>
            <textarea
              required
              rows={3}
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              placeholder="Write clear context for Ram Sir..."
              className="w-full p-3 rounded-lg bg-[#111319] border border-[#1e222b] text-white focus:outline-none focus:border-[#facc15]/60"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="btn-tactile w-full h-9 rounded-lg bg-[#facc15] hover:bg-[#eab308] text-black font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{sending ? 'Sending...' : 'Log Ram Sir Notification'}</span>
          </button>
        </form>

        <div className="lg:col-span-2 rounded-xl bg-[#0b0c10] border border-[#1e222b] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#1e222b] flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white">
              Notification Feed ({filtered.length})
            </span>
            <div className="flex gap-1.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'unread', label: 'Unread' },
                { id: 'urgent', label: 'Urgent' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium border ${
                    filter === tab.id
                      ? 'bg-[#facc15] text-black border-[#facc15] font-semibold'
                      : 'bg-[#12141a] text-zinc-300 border-[#1e222b] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#181b23]">
            {filtered.length === 0 ? (
              <p className="p-8 text-center text-xs text-zinc-400">No notifications in this view.</p>
            ) : (
              filtered.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 ${
                    item.is_read ? 'opacity-65' : 'bg-[#0e1016]'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${
                          SEVERITY_BADGE[item.severity] || SEVERITY_BADGE.info
                        }`}
                      >
                        {item.severity}
                      </span>
                      {item.enquiry_id && (
                        <button
                          type="button"
                          onClick={() => onInspectEnquiry(item.enquiry_id)}
                          className="font-mono-id text-xs font-semibold text-[#facc15] hover:underline"
                        >
                          {item.enquiry_id}
                        </button>
                      )}
                      {!item.is_read && <span className="w-1.5 h-1.5 rounded-full bg-[#facc15]" />}
                    </div>
                    <p className="text-sm font-medium text-white">{item.title}</p>
                    <p className="text-xs text-zinc-400 leading-relaxed">{item.message}</p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                    <span className="text-[11px] text-zinc-500 tabular-nums">
                      {formatShortDate(item.created_at)}
                    </span>
                    {!item.is_read && (
                      <button
                        type="button"
                        onClick={() => onMarkRead(item.id)}
                        className="text-[11px] font-medium text-[#facc15] hover:underline"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
