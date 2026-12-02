import { RotateCcw, Search } from 'lucide-react';
import MultiStateSelect from './MultiStateSelect.jsx';

export default function FilterBar({
  searchQuery,
  onSearchChange,
  selectedStates,
  onStatesChange,
  employeeId,
  onEmployeeChange,
  serviceMode,
  onServiceModeChange,
  sortBy,
  onSortChange,
  employees,
  serviceModes,
  activeStates,
  hasExtraFilters = false,
  onReset,
}) {
  const hasFilters =
    hasExtraFilters ||
    selectedStates.length > 0 ||
    employeeId !== 'All' ||
    serviceMode !== 'All' ||
    sortBy !== 'updated_at';

  return (
    <section className="rounded-xl bg-[#0b0c10] border border-[#1e222b] p-3.5 flex flex-col lg:flex-row lg:items-center gap-3">
      <div className="relative md:hidden">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search ID, client, state, or employee..."
          className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#111319] border border-[#1e222b] text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#facc15]/60"
        />
      </div>

      <div className="flex-1 min-w-[220px]">
        <MultiStateSelect
          selected={selectedStates}
          onChange={onStatesChange}
          options={activeStates.length ? activeStates : undefined}
          placeholder="Filter multiple states..."
          compact
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 lg:w-auto">
        <select
          value={employeeId}
          onChange={(e) => onEmployeeChange(e.target.value)}
          className="h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-xs text-white focus:outline-none focus:border-[#facc15]/60"
        >
          <option value="All">All Employees</option>
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.name} ({emp.emp_code})
            </option>
          ))}
        </select>

        <select
          value={serviceMode}
          onChange={(e) => onServiceModeChange(e.target.value)}
          className="h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-xs text-white focus:outline-none focus:border-[#facc15]/60"
        >
          <option value="All">All Service Modes</option>
          {serviceModes.map((mode) => (
            <option key={mode} value={mode}>
              {mode}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="h-9 px-3 rounded-lg bg-[#111319] border border-[#1e222b] text-xs text-white focus:outline-none focus:border-[#facc15]/60"
        >
          <option value="updated_at">Sort: Recently Updated</option>
          <option value="closing_date">Sort: Closing Date</option>
          <option value="estimated_value">Sort: Highest Value</option>
          <option value="enquiry_date">Sort: Enquiry Date</option>
        </select>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={onReset}
          className="btn-tactile h-9 px-3 rounded-lg bg-[#14171f] border border-[#252a36] text-xs font-medium text-[#facc15] hover:bg-[#1a1e28] flex items-center justify-center gap-1.5 shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      )}
    </section>
  );
}
