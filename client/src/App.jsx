import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import KpiCards from './components/KpiCards.jsx';
import PipelineStrip from './components/PipelineStrip.jsx';
import RecentTendersTable from './components/RecentTendersTable.jsx';
import TenderDetailDrawer from './components/TenderDetailDrawer.jsx';

const TAB_TITLES = {
  dashboard: 'Executive Overview',
  enquiries: 'All Tender Enquiries',
  states: 'State-Wise Management',
  employees: 'Employee-Wise Tracking',
  notifications: 'Ram Sir Notifications',
  reports: 'Excel Reports & Export',
};

const EMPTY_SUMMARY = {
  totalEnquiries: 0,
  pendingEnquiries: 0,
  respondedEnquiries: 0,
  followUpRequired: 0,
  awardedEnquiries: 0,
  totalPipelineValue: 0,
  awardedValue: 0,
  closingSoonCount: 0,
  winRate: 0,
  unreadAlerts: 0,
};

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [dashboard, setDashboard] = useState({
    summary: EMPTY_SUMMARY,
    stateBreakdown: [],
    employeeBreakdown: [],
    modeBreakdown: [],
  });
  const [tenders, setTenders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [selectedTender, setSelectedTender] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(new Date().toISOString());

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, tendersRes, notifRes] = await Promise.all([
        api.getDashboard(),
        api.getTenders({ q: searchQuery, status: statusFilter }),
        api.getNotifications(),
      ]);
      setDashboard(dashRes);
      setTenders(tendersRes.tenders || []);
      setNotifications(notifRes.notifications || []);
      setUnreadAlerts(notifRes.unreadCount || 0);
      setLastSyncedAt(new Date().toISOString());
    } catch (err) {
      setNotice(err.message);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadWorkspace();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadWorkspace]);

  const handleMarkRead = async (id) => {
    await api.markNotificationRead(id);
    loadWorkspace();
  };

  const handleMarkAllRead = async () => {
    await api.markAllNotificationsRead();
    loadWorkspace();
  };

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3000);
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white flex">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        totalCount={dashboard.summary.totalEnquiries}
        unreadAlerts={unreadAlerts}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          title={TAB_TITLES[activeTab] || 'Executive Overview'}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          lastSyncedAt={lastSyncedAt}
          notifications={notifications}
          unreadAlerts={unreadAlerts}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onNewEnquiryClick={() => showNotice('New Enquiry modal will be wired in Phase 5.')}
        />

        <main className="flex-1 p-4 lg:p-6 space-y-5 max-w-[1440px] w-full mx-auto">
          {notice && (
            <div className="rounded-lg bg-[#14171f] border border-[#facc15]/40 px-4 py-2.5 text-xs text-[#facc15] flex items-center justify-between">
              <span>{notice}</span>
              <button type="button" onClick={() => setNotice('')} className="text-zinc-400 hover:text-white">
                Dismiss
              </button>
            </div>
          )}

          {activeTab === 'dashboard' || activeTab === 'enquiries' ? (
            <>
              <KpiCards
                summary={dashboard.summary}
                activeStatus={statusFilter}
                onSelectStatus={setStatusFilter}
              />

              {activeTab === 'dashboard' && (
                <PipelineStrip
                  summary={dashboard.summary}
                  stateBreakdown={dashboard.stateBreakdown}
                  modeBreakdown={dashboard.modeBreakdown}
                />
              )}

              <RecentTendersTable
                tenders={tenders}
                loading={loading}
                activeStatus={statusFilter}
                onSelectStatus={setStatusFilter}
                onViewTender={setSelectedTender}
                onEditPlaceholder={(row) =>
                  showNotice(`Edit for ${row.enquiry_id} will be enabled in Phase 5.`)
                }
                onDeletePlaceholder={(row) =>
                  showNotice(`Delete for ${row.enquiry_id} will be enabled in Phase 5.`)
                }
              />
            </>
          ) : (
            <section className="rounded-xl bg-[#0b0c10] border border-[#1e222b] p-8">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#facc15]">
                Scheduled Module
              </span>
              <h2 className="text-lg font-semibold text-white mt-1.5">
                {TAB_TITLES[activeTab]}
              </h2>
              <p className="text-xs text-zinc-400 mt-1 max-w-lg">
                This dedicated module will be built in Phases 5 and 6 while keeping live SQL data
                synced across the dashboard.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className="btn-tactile mt-4 h-9 px-4 rounded-lg bg-[#facc15] text-black text-xs font-semibold"
              >
                Back to Dashboard
              </button>
            </section>
          )}
        </main>
      </div>

      <TenderDetailDrawer tender={selectedTender} onClose={() => setSelectedTender(null)} />
    </div>
  );
}

export default App;
