import {
  LayoutDashboard,
  FileSpreadsheet,
  MapPin,
  Users,
  Bell,
  FileDown,
  ShieldCheck,
  X,
} from 'lucide-react';

const NAV_GROUPS = [
  {
    heading: 'Operations',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'enquiries', label: 'All Enquiries', icon: FileSpreadsheet },
      { id: 'states', label: 'State-Wise', icon: MapPin },
      { id: 'employees', label: 'Team Tracker', icon: Users },
    ],
  },
  {
    heading: 'Alerts & Reports',
    items: [
      { id: 'notifications', label: 'Ram Sir Alerts', icon: Bell },
      { id: 'reports', label: 'Excel Reports', icon: FileDown },
    ],
  },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  totalCount,
  unreadAlerts,
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:sticky lg:top-0 inset-y-0 left-0 z-40 w-60 lg:h-screen shrink-0 bg-[#08090c] border-r border-[#1e222b] flex flex-col justify-between transition-transform duration-200 overflow-y-auto ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="h-16 px-4 flex items-center justify-between border-b border-[#1e222b]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-[#facc15] text-black flex items-center justify-center font-bold text-xs tracking-tight shrink-0">
                EE
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-wide text-white truncate">
                  ENVISION EXIM
                </p>
                <p className="text-[10px] font-medium tracking-[0.14em] text-[#facc15] truncate">
                  GLOBAL, LOCAL, TOTAL.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1 text-zinc-400 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-3 py-4 space-y-5">
            {NAV_GROUPS.map((group) => (
              <div key={group.heading}>
                <p className="px-2.5 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                  {group.heading}
                </p>
                <nav className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectTab(item.id);
                          onCloseMobile();
                        }}
                        className={`btn-tactile w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13px] font-medium ${
                          isActive
                            ? 'bg-[#facc15]/12 text-[#facc15] border border-[#facc15]/30'
                            : 'text-zinc-400 hover:text-white hover:bg-[#12141a] border border-transparent'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{item.label}</span>
                        </span>

                        {item.id === 'enquiries' && totalCount > 0 && (
                          <span className="text-[11px] font-mono-id px-1.5 py-0.5 rounded bg-[#161922] text-zinc-200 border border-[#252a36]">
                            {totalCount}
                          </span>
                        )}
                        {item.id === 'notifications' && unreadAlerts > 0 && (
                          <span className="text-[11px] font-mono-id px-1.5 py-0.5 rounded bg-[#facc15] text-black font-semibold">
                            {unreadAlerts}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 border-t border-[#1e222b]">
          <div className="rounded-lg bg-[#0f1116] border border-[#1e222b] p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-white">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>SQL Cloud Sync Active</span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              Enquiry Tender Hub &middot; Jaipur HQ
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
