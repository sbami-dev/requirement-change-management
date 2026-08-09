import React, { useState } from 'react';
import type { AuditLog } from '../context/AppContext';
import { ShieldCheck, Search, Filter } from 'lucide-react';

interface AuditLogViewerProps {
  logs: AuditLog[];
  requestId?: string; // Optional: filter by request
}

export const AuditLogViewer: React.FC<AuditLogViewerProps> = ({ logs, requestId }) => {
  const [search, setSearch] = useState('');
  const [selectedAction, setSelectedAction] = useState('All');

  // Filter logs
  const filtered = logs.filter(log => {
    // If requestId is provided, only show logs matching that ID
    if (requestId && log.requestId !== requestId) return false;

    // Search query match
    const query = search.toLowerCase();
    const matchesSearch = 
      log.user.toLowerCase().includes(query) ||
      log.role.toLowerCase().includes(query) ||
      log.action.toLowerCase().includes(query) ||
      log.requestId.toLowerCase().includes(query) ||
      (log.newValue && log.newValue.toLowerCase().includes(query)) ||
      (log.previousValue && log.previousValue.toLowerCase().includes(query));

    // Action match
    const matchesAction = selectedAction === 'All' || log.action === selectedAction;

    return matchesSearch && matchesAction;
  });

  const getUniqueActions = () => {
    const actions = new Set<string>();
    logs.forEach(l => {
      if (!requestId || l.requestId === requestId) {
        actions.add(l.action);
      }
    });
    return ['All', ...Array.from(actions)];
  };

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search audit trail by user, role, changes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-slate-800 dark:text-slate-200 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedAction}
            onChange={(e) => setSelectedAction(e.target.value)}
            className="text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
          >
            {getUniqueActions().map(act => (
              <option key={act} value={act}>{act}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="overflow-x-auto border border-slate-200/60 dark:border-slate-800 rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
              {!requestId && <th className="px-4 py-3">Request ID</th>}
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">User & Role</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Audit Details (Previous → New)</th>
              <th className="px-4 py-3">Trace Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-150 dark:divide-slate-800 text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  No audit logs found matching your filters.
                </td>
              </tr>
            ) : (
              filtered.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors">
                  {!requestId && (
                    <td className="px-4 py-3 font-mono font-bold text-blue-600 dark:text-blue-400">
                      {log.requestId}
                    </td>
                  )}
                  <td className="px-4 py-3 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                    {formatDate(log.timestamp)}
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-200 leading-none">{log.user}</p>
                      <span className="inline-block mt-1 px-1.5 py-0.2 text-[9px] font-medium rounded bg-slate-100 dark:bg-slate-800 text-slate-550 dark:text-slate-400">
                        {log.role}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 dark:text-slate-300">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 max-w-xs md:max-w-sm truncate">
                    {log.previousValue || log.newValue ? (
                      <div className="flex flex-col gap-0.5">
                        {log.previousValue && (
                          <div className="text-[10px] text-slate-400 leading-none">
                            <span className="font-semibold">Prev:</span> <span className="line-through">{log.previousValue}</span>
                          </div>
                        )}
                        {log.newValue && (
                          <div className="text-[11px] text-slate-800 dark:text-slate-200 font-semibold leading-normal">
                            <span className="font-semibold text-blue-600 dark:text-blue-400">New:</span> {log.newValue}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="italic text-slate-400">No data modifications recorded</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    <div>
                      <p>IP: {log.ipAddress}</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">{log.device}</p>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
