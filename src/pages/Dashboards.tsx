import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { TicketStatus } from '../context/AppContext';
import { 
  Plus, Search, Filter, ShieldAlert, LayoutGrid, List, FileText, 
  Clock, AlertCircle, FileCheck, CheckCircle2, ChevronRight 
} from 'lucide-react';

interface DashboardsProps {
  onSelectRequest: (id: string) => void;
  onCreateNew: () => void;
}

export const Dashboards: React.FC<DashboardsProps> = ({ onSelectRequest, onCreateNew }) => {
  const { requests, activeRole, currentUser } = useApp();

  // Search & Filters
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedType, setSelectedType] = useState('All');

  // List vs Grid View Toggle
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  // Extract unique departments for filter dropdown
  const departments = ['All', ...Array.from(new Set(requests.map(r => r.department)))];

  // Filters logic
  const filteredRequests = requests.filter(req => {
    // Search match
    const query = search.toLowerCase();
    const matchesSearch = 
      req.id.toLowerCase().includes(query) ||
      req.title.toLowerCase().includes(query) ||
      req.name.toLowerCase().includes(query) ||
      req.department.toLowerCase().includes(query);

    // Filters match
    const matchesDept = selectedDept === 'All' || req.department === selectedDept;
    const matchesStatus = selectedStatus === 'All' || req.status === selectedStatus;
    const matchesType = selectedType === 'All' || req.type === selectedType;

    // Role restrictions (Employee can only see their own requests, unless they are Admin/IT/Management)
    const matchesRoleScope = 
      ['IT Team', 'IT Manager', 'Management', 'Developer', 'Tester', 'Administrator'].includes(activeRole) || 
      req.userId === currentUser.employeeId;

    return matchesSearch && matchesDept && matchesStatus && matchesType && matchesRoleScope;
  });

  const getStatusColor = (s: TicketStatus) => {
    switch (s) {
      case 'Approved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-250 dark:bg-emerald-950/20 dark:text-emerald-450 dark:border-emerald-900/40';
      case 'Rejected':
        return 'bg-rose-50 text-rose-700 border-rose-250 dark:bg-rose-950/20 dark:text-rose-450 dark:border-rose-900/40';
      case 'IT Evaluation':
        return 'bg-blue-50 text-blue-700 border-blue-250 dark:bg-blue-955/20 dark:text-blue-450 dark:border-blue-900/40';
      case 'Management Approval':
        return 'bg-indigo-50 text-indigo-700 border-indigo-255 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/40';
      case 'Need Discussion':
        return 'bg-amber-50 text-amber-705 border-amber-250 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/40';
      default:
        return 'bg-slate-50 text-slate-650 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
    }
  };

  const getCriticalAlerts = () => {
    return requests.filter(r => r.status === 'IT Evaluation' || r.status === 'Management Approval').length;
  };

  const renderDashboardStats = () => {
    const totalRequests = filteredRequests.length;
    const pendingIT = filteredRequests.filter(r => r.status === 'IT Evaluation').length;
    const pendingApproval = filteredRequests.filter(r => r.status === 'Management Approval').length;
    const approved = filteredRequests.filter(r => r.status === 'Approved').length;

    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
        {/* Stat 1 */}
        <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-blue-600">
          <div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Filtered Items</span>
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">{totalRequests}</h3>
          </div>
          <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg">
            <FileText className="w-4.5 h-4.5" />
          </div>
        </div>

        {/* Stat 2 */}
        <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-amber-500">
          <div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Awaiting IT Eval</span>
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">{pendingIT}</h3>
          </div>
          <div className="p-2 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-lg">
            <Clock className="w-4.5 h-4.5" />
          </div>
        </div>

        {/* Stat 3 */}
        <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-indigo-500">
          <div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Awaiting Approvals</span>
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">{pendingApproval}</h3>
          </div>
          <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg">
            <FileCheck className="w-4.5 h-4.5" />
          </div>
        </div>

        {/* Stat 4 */}
        <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-emerald-500">
          <div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Total Approved</span>
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">{approved}</h3>
          </div>
          <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-lg">
            <CheckCircle2 className="w-4.5 h-4.5" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Banner info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 border border-slate-200/50 dark:border-slate-800/60 rounded-xl shadow-sm">
        <div>
          <h2 className="text-base font-extrabold text-slate-850 dark:text-white">
            {activeRole === 'Employee' ? 'My Request Console' : `${activeRole} Dashboard`}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {activeRole === 'Employee' 
              ? 'Track and manage your submitted workflow change requests.' 
              : 'Review compliance status, backlog, and sign-offs for ERP modifications.'}
          </p>
        </div>

        <button
          onClick={onCreateNew}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-md shadow-blue-500/10 cursor-pointer transition-colors"
        >
          <Plus className="w-4 h-4" /> Submit Requirement
        </button>
      </div>

      {/* Critical SLA Alert Banner */}
      {getCriticalAlerts() > 0 && (
        <div className="bg-blue-50 dark:bg-blue-955/20 border border-blue-200 dark:border-blue-900/30 p-3.5 rounded-xl flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-pulse" />
          <div className="text-xs">
            <span className="font-extrabold text-blue-800 dark:text-blue-450">Active Requests:</span>
            <span className="text-blue-700 dark:text-blue-350 ml-1.5">You have {getCriticalAlerts()} active requests currently moving through IT Evaluation and Management Approval stages.</span>
          </div>
        </div>
      )}

      {/* Stat Widgets */}
      {renderDashboardStats()}

      <div className="space-y-4">
        {/* Filters and search section */}
        <div className="glass-panel p-4 flex flex-col md:flex-row gap-3">
          {/* Search Box */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Request #, module title, requester..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-955 text-slate-850 dark:text-slate-150 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
            />
          </div>

          {/* Filter inputs */}
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="w-4 h-4 text-slate-450 hidden md:block" />
            
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-slate-700 dark:text-slate-350 outline-none cursor-pointer"
            >
              {departments.map(d => (
                <option key={d} value={d}>Dept: {d}</option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-slate-700 dark:text-slate-350 outline-none cursor-pointer"
            >
              <option value="All">Status: All</option>
              <option value="IT Evaluation">IT Evaluation</option>
              <option value="Management Approval">Management Approval</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Need Discussion">Need Discussion</option>
            </select>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-slate-705 dark:text-slate-300 outline-none cursor-pointer"
            >
              <option value="All">Type: All</option>
              <option value="New Requirement">New Requirement</option>
              <option value="Change Requirement">Change Requirement</option>
            </select>

            <div className="flex border border-slate-250 dark:border-slate-800 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 cursor-pointer ${viewMode === 'list' ? 'bg-slate-100 dark:bg-slate-800 text-blue-650' : 'bg-transparent text-slate-450 hover:text-slate-700'}`}
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 cursor-pointer ${viewMode === 'grid' ? 'bg-slate-100 dark:bg-slate-800 text-blue-650' : 'bg-transparent text-slate-450 hover:text-slate-700'}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Grid/List */}
        {filteredRequests.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-xl">
            <AlertCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-705 dark:text-slate-300">No requests found</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRequests.map(req => (
              <div
                key={req.id}
                onClick={() => onSelectRequest(req.id)}
                className="glass-panel glass-panel-hover p-5 border border-slate-200/60 hover:border-blue-300 dark:hover:border-blue-900/30 cursor-pointer flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 font-mono">
                      {req.id}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-blue-50 text-blue-700 border border-blue-100 uppercase font-mono">
                      {req.type}
                    </span>
                  </div>

                  <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-2 mb-1.5">
                    {req.title}
                  </h4>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[10px]">
                  <div>
                    <p className="font-semibold text-slate-600 dark:text-slate-350">{req.name}</p>
                    <p className="text-slate-400 mt-0.5">{req.department}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wide ${getStatusColor(req.status)}`}>
                    {req.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-slate-200/50 dark:border-slate-800/60 rounded-xl overflow-hidden shadow-sm bg-white dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-955 border-b border-slate-200 dark:border-slate-800 text-[10px] text-slate-550 dark:text-slate-400 font-bold uppercase tracking-wider">
                    <th className="px-4 py-3">Req Number</th>
                    <th className="px-4 py-3">Title & Type</th>
                    <th className="px-4 py-3">Dept & Requester</th>
                    <th className="px-4 py-3">Submit Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-800 text-xs">
                  {filteredRequests.map(req => (
                    <tr
                      key={req.id}
                      onClick={() => onSelectRequest(req.id)}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-850/30 transition-colors cursor-pointer group"
                    >
                      <td className="px-4 py-3.5 font-mono font-bold text-blue-600 dark:text-blue-400">
                        {req.id}
                      </td>
                      <td className="px-4 py-3.5 max-w-xs md:max-w-sm">
                        <p className="font-semibold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                          {req.title}
                        </p>
                        <span className="text-[10px] text-slate-450 mt-1 block font-mono uppercase">{req.type}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-700 dark:text-slate-250">{req.name}</p>
                        <span className="text-[10px] text-slate-400 block">{req.department}</span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {new Date(req.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wide ${getStatusColor(req.status)}`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all inline" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
