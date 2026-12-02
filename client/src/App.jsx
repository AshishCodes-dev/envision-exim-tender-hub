import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import KpiCards from './components/KpiCards.jsx';
import PipelineStrip from './components/PipelineStrip.jsx';
import FilterBar from './components/FilterBar.jsx';
import RecentTendersTable from './components/RecentTendersTable.jsx';
import TenderDetailDrawer from './components/TenderDetailDrawer.jsx';
import TenderFormModal from './components/TenderFormModal.jsx';
import ConfirmDeleteModal from './components/ConfirmDeleteModal.jsx';
import EmployeesView from './components/EmployeesView.jsx';
import StatesView from './components/StatesView.jsx';
import NotificationsView from './components/NotificationsView.jsx';
import ReportsView from './components/ReportsView.jsx';
import { exportTenderWorkbook } from './utils/excelExport.js';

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
  const [selectedStates, setSelectedStates] = useState([]);
  const [employeeFilter, setEmployeeFilter] = useState('All');
  const [serviceModeFilter, setServiceModeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('updated_at');

  const [dashboard, setDashboard] = useState({
    summary: EMPTY_SUMMARY,
    stateBreakdown: [],
    employeeBreakdown: [],
    modeBreakdown: [],
  });
  const [tenders, setTenders] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [meta, setMeta] = useState({
    nextEnquiryId: 'EE-2026-0001',
    statuses: [],
    priorities: [],
    serviceModes: [],
    activeStates: [],
  });
  const [notifications, setNotifications] = useState([]);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState(new Date().toISOString());

  const [selectedTender, setSelectedTender] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTender, setEditingTender] = useState(null);
  const [deletingTender, setDeletingTender] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const showNotice = useCallback((msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3200);
  }, []);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, tendersRes, empRes, metaRes, notifRes] = await Promise.all([
        api.getDashboard(),
        api.getTenders({
          q: searchQuery,
          status: statusFilter,
          states: selectedStates,
          employeeId: employeeFilter,
          serviceMode: serviceModeFilter,
          sortBy,
        }),
        api.getEmployees(),
        api.getMeta(),
        api.getNotifications(),
      ]);
      setDashboard(dashRes);
      setTenders(tendersRes.tenders || []);
      setEmployees(empRes.employees || []);
      setMeta(metaRes);
      setNotifications(notifRes.notifications || []);
      setUnreadAlerts(notifRes.unreadCount || 0);
      setLastSyncedAt(new Date().toISOString());
    } catch (err) {
      setNotice(err.message);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter, selectedStates, employeeFilter, serviceModeFilter, sortBy]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadWorkspace();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadWorkspace]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setSelectedStates([]);
    setEmployeeFilter('All');
    setServiceModeFilter('All');
    setSortBy('updated_at');
  };

  const handleSaveTender = async (payload) => {
    if (editingTender) {
      const updated = await api.updateTender(editingTender.id, payload);
      showNotice(`Cloud Saved: ${updated.enquiry_id} updated.`);
      if (selectedTender?.id === updated.id) setSelectedTender(updated);
    } else {
      const created = await api.createTender(payload);
      showNotice(`Created ${created.enquiry_id} and synced to SQL database.`);
    }
    await loadWorkspace();
  };

  const handleQuickStatusChange = async (tender, nextStatus) => {
    if (tender.status === nextStatus) return;
    try {
      const updated = await api.patchTenderStatus(tender.id, { status: nextStatus });
      showNotice(`Cloud Saved: ${updated.enquiry_id} marked ${nextStatus}.`);
      await loadWorkspace();
    } catch (err) {
      showNotice(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTender) return;
    setDeleting(true);
    try {
      await api.deleteTender(deletingTender.id);
      showNotice(`Deleted ${deletingTender.enquiry_id} from SQL database.`);
      if (selectedTender?.id === deletingTender.id) setSelectedTender(null);
      setDeletingTender(null);
      await loadWorkspace();
    } catch (err) {
      showNotice(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleAddEmployee = async (payload) => {
    const created = await api.createEmployee(payload);
    showNotice(`Added ${created.name} (${created.emp_code}).`);
    await loadWorkspace();
  };

  const handleDeleteEmployee = async (emp) => {
    try {
      await api.deleteEmployee(emp.id);
      showNotice(`Removed ${emp.name}.`);
      await loadWorkspace();
    } catch (err) {
      showNotice(err.message);
    }
  };

  const handleMarkRead = async (id) => {
    await api.markNotificationRead(id);
    loadWorkspace();
  };

  const handleMarkAllRead = async () => {
    await api.markAllNotificationsRead();
    loadWorkspace();
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white flex overflow-x-hidden">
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
          onNewEnquiryClick={() => {
            setEditingTender(null);
            setFormOpen(true);
          }}
        />

        <main className="flex-1 p-4 lg:p-6 space-y-5 max-w-[1440px] w-full mx-auto">
          {notice && (
            <div className="rounded-lg bg-[#14171f] border border-[#facc15]/40 px-4 py-2.5 text-xs text-[#facc15] flex items-center justify-between">
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice('')}
                className="text-zinc-400 hover:text-white"
              >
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
                  onOpenStates={() => setActiveTab('states')}
                />
              )}

              <FilterBar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedStates={selectedStates}
                onStatesChange={setSelectedStates}
                employeeId={employeeFilter}
                onEmployeeChange={setEmployeeFilter}
                serviceMode={serviceModeFilter}
                onServiceModeChange={setServiceModeFilter}
                sortBy={sortBy}
                onSortChange={setSortBy}
                employees={employees}
                serviceModes={meta.serviceModes || []}
                activeStates={meta.activeStates || []}
                hasExtraFilters={Boolean(searchQuery || statusFilter !== 'All')}
                onReset={handleResetFilters}
              />

              <RecentTendersTable
                tenders={tenders}
                loading={loading}
                activeStatus={statusFilter}
                onSelectStatus={setStatusFilter}
                onViewTender={setSelectedTender}
                onEditTender={(row) => {
                  setEditingTender(row);
                  setFormOpen(true);
                }}
                onDeleteTender={setDeletingTender}
                onQuickStatusChange={handleQuickStatusChange}
                onExportExcel={async () => {
                  try {
                    await exportTenderWorkbook({
                      tenders,
                      stateBreakdown: dashboard.stateBreakdown,
                      employeeBreakdown: dashboard.employeeBreakdown,
                      filenamePrefix: 'Envision_Exim_Filtered_Enquiries',
                    });
                    showNotice(`Exported ${tenders.length} record(s) to Excel.`);
                  } catch (err) {
                    showNotice(err.message);
                  }
                }}
              />
            </>
          ) : activeTab === 'states' ? (
            <StatesView
              stateBreakdown={dashboard.stateBreakdown}
              onSelectStateFilter={(stateName) => {
                setSelectedStates([stateName]);
                setActiveTab('enquiries');
              }}
              onExportExcel={async () => {
                try {
                  const res = await api.getTenders({});
                  await exportTenderWorkbook({
                    tenders: res.tenders || [],
                    stateBreakdown: dashboard.stateBreakdown,
                    employeeBreakdown: dashboard.employeeBreakdown,
                    filenamePrefix: 'Envision_Exim_State_Report',
                  });
                  showNotice('State-wise Excel report downloaded.');
                } catch (err) {
                  showNotice(err.message);
                }
              }}
            />
          ) : activeTab === 'employees' ? (
            <EmployeesView
              employees={employees}
              onSelectEmployeeFilter={(empId) => {
                setEmployeeFilter(String(empId));
                setActiveTab('enquiries');
              }}
              onAddEmployee={handleAddEmployee}
              onDeleteEmployee={handleDeleteEmployee}
            />
          ) : activeTab === 'notifications' ? (
            <NotificationsView
              notifications={notifications}
              unreadAlerts={unreadAlerts}
              tenders={tenders}
              onMarkRead={handleMarkRead}
              onMarkAllRead={handleMarkAllRead}
              onSendAlert={async (payload) => {
                await api.notifyRamSir(payload);
                showNotice('Ram Sir notification logged.');
                await loadWorkspace();
              }}
              onInspectEnquiry={async (enquiryId) => {
                try {
                  const found = await api.getTender(enquiryId);
                  setSelectedTender(found);
                } catch (err) {
                  showNotice(err.message);
                }
              }}
            />
          ) : (
            <ReportsView
              tenders={tenders}
              dashboard={dashboard}
              hasActiveFilter={Boolean(
                searchQuery ||
                  statusFilter !== 'All' ||
                  selectedStates.length > 0 ||
                  employeeFilter !== 'All' ||
                  serviceModeFilter !== 'All'
              )}
              onDownloadFullWorkbook={async () => {
                try {
                  const res = await api.getTenders({});
                  await exportTenderWorkbook({
                    tenders: res.tenders || [],
                    stateBreakdown: dashboard.stateBreakdown,
                    employeeBreakdown: dashboard.employeeBreakdown,
                    filenamePrefix: 'Envision_Exim_Master_Report',
                  });
                  showNotice('Master Excel workbook downloaded.');
                } catch (err) {
                  showNotice(err.message);
                }
              }}
              onDownloadFilteredWorkbook={async () => {
                try {
                  await exportTenderWorkbook({
                    tenders,
                    stateBreakdown: dashboard.stateBreakdown,
                    employeeBreakdown: dashboard.employeeBreakdown,
                    filenamePrefix: 'Envision_Exim_Filtered_Enquiries',
                  });
                  showNotice(`Exported ${tenders.length} filtered enquiry record(s).`);
                } catch (err) {
                  showNotice(err.message);
                }
              }}
            />
          )}
        </main>
      </div>

      <TenderDetailDrawer
        tender={selectedTender}
        onClose={() => setSelectedTender(null)}
        onEdit={(row) => {
          setSelectedTender(null);
          setEditingTender(row);
          setFormOpen(true);
        }}
      />

      <TenderFormModal
        open={formOpen}
        initialData={editingTender}
        nextEnquiryId={meta.nextEnquiryId}
        employees={employees}
        meta={meta}
        onClose={() => {
          setFormOpen(false);
          setEditingTender(null);
        }}
        onSubmit={handleSaveTender}
      />

      <ConfirmDeleteModal
        tender={deletingTender}
        deleting={deleting}
        onCancel={() => setDeletingTender(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default App;
