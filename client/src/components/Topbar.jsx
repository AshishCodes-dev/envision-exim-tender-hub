import { useEffect, useRef, useState } from 'react';
import { Bell, Cloud, Menu, Plus, Search, X } from 'lucide-react';
import { formatTimeOnly } from '../utils/format.js';

export default function Topbar({
  title,
  searchQuery,
  onSearchChange,
  lastSyncedAt,
  notifications,
  unreadAlerts,
  onMarkRead,
  onMarkAllRead,
  onOpenMenu,
  onNewEnquiryClick,
}) {
  const inputRef = useRef(null);
  const bellRef = useRef(null);
  const [bellOpen, setBellOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setBellOpen(false);
      }
    };
    const onMouseDown = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, []);

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="h-16 px-4 lg:px-6 bg-[#08090c] border-b border-[#1e222b] flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          className="lg:hidden p-2 rounded-lg bg-[#12141a] border border-[#1e222b] text-zinc-300 hover:text-white"
          aria-label="Open menu"
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base lg:text-lg font-semibold tracking-[-0.02em] text-white truncate">
            {title}
          </h1>
          <p className="text-[11px] text-zinc-400 truncate hidden sm:block">{todayLabel}</p>
        </div>
      </div>

      <div className="flex-1 max-w-md hidden md:block">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search ID, client, state, or employee..."
            className="w-full h-9 pl-9 pr-16 rounded-lg bg-[#111319] border border-[#1e222b] text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#facc15]/60"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 text-zinc-400 hover:text-white"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="absolute right-2.5 text-[10px] font-mono-id text-zinc-400 bg-[#191c24] border border-[#262b36] px-1.5 py-0.5 rounded">
              Ctrl K
            </kbd>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <div
          className="hidden sm:flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-xs text-zinc-300"
          title="Automatic Cloud Save active"
        >
          <Cloud className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden xl:inline">Auto-Saved</span>
          <span className="font-mono-id text-[11px] text-zinc-400">
            {formatTimeOnly(lastSyncedAt)}
          </span>
        </div>

        <div ref={bellRef} className="relative">
          <button
            type="button"
            onClick={() => setBellOpen((prev) => !prev)}
            className="btn-tactile relative h-9 w-9 rounded-lg bg-[#111319] border border-[#1e222b] flex items-center justify-center text-zinc-300 hover:text-white hover:border-[#2c313d]"
            aria-label="Ram Sir Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadAlerts > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#facc15] text-black text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadAlerts}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="panel-enter absolute right-0 mt-2 w-80 rounded-xl bg-[#0f1116] border border-[#252a36] shadow-2xl z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-[#1e222b] flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-white">Ram Sir Notifications</p>
                  <p className="text-[11px] text-zinc-400">{unreadAlerts} unread escalation(s)</p>
                </div>
                {unreadAlerts > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-[11px] font-medium text-[#facc15] hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#1a1d26]">
                {notifications.length === 0 ? (
                  <p className="p-4 text-xs text-zinc-400 text-center">No notifications yet.</p>
                ) : (
                  notifications.slice(0, 6).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => !item.is_read && onMarkRead(item.id)}
                      className={`w-full text-left px-4 py-3 hover:bg-[#151821] transition-colors ${
                        item.is_read ? 'opacity-60' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white truncate">
                          {item.title}
                        </span>
                        {!item.is_read && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#facc15] shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2">{item.message}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onNewEnquiryClick}
          className="btn-tactile h-9 px-3 sm:px-3.5 rounded-lg bg-[#facc15] hover:bg-[#eab308] text-black text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.2] shrink-0" />
          <span className="sm:hidden">New</span>
          <span className="hidden sm:inline">New Enquiry</span>
        </button>
      </div>
    </header>
  );
}
