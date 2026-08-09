import React from 'react';
import type { AuditLog } from '../context/AppContext';
import { FileText, Edit3, UserCheck, MessageSquare, RefreshCw, XCircle, ArrowRight, ShieldCheck, CheckCircle } from 'lucide-react';

interface TimelineProps {
  logs: AuditLog[];
}

export const Timeline: React.FC<TimelineProps> = ({ logs }) => {
  const getIcon = (action: string) => {
    switch (action) {
      case 'Created':
        return <FileText className="w-4.5 h-4.5 text-blue-500" />;
      case 'Status Changed':
        return <RefreshCw className="w-4.5 h-4.5 text-emerald-500" />;
      case 'IT Evaluation Submitted':
      case 'IT Approved':
        return <ShieldCheck className="w-4.5 h-4.5 text-indigo-500" />;
      case 'Management Approval Submitted':
      case 'Approved':
        return <CheckCircle className="w-4.5 h-4.5 text-green-500" />;
      case 'Rejected':
        return <XCircle className="w-4.5 h-4.5 text-rose-500" />;
      case 'Attachment Uploaded':
        return <Edit3 className="w-4.5 h-4.5 text-amber-500" />;
      case 'Internal Comment Added':
      case 'Public Comment Added':
        return <MessageSquare className="w-4.5 h-4.5 text-slate-500" />;
      default:
        return <UserCheck className="w-4.5 h-4.5 text-sky-500" />;
    }
  };

  const formatDate = (isoStr: string) => {
    const d = new Date(isoStr);
    return d.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  if (logs.length === 0) {
    return <div className="text-sm text-slate-400 p-4 text-center">No timeline records found.</div>;
  }

  return (
    <div className="relative border-l border-slate-200 dark:border-slate-800 ml-4 pl-6 space-y-6 py-2">
      {logs.map((log) => (
        <div key={log.id} className="relative group">
          {/* Bullet Icon */}
          <span className="absolute -left-[35px] top-0.5 flex items-center justify-center w-7.5 h-7.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm group-hover:border-blue-500 transition-colors z-10">
            {getIcon(log.action)}
          </span>

          {/* Time & User info */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {log.user}
              <span className="ml-1.5 px-1.5 py-0.5 text-[10px] rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                {log.role}
              </span>
            </span>
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
              {formatDate(log.timestamp)}
            </span>
          </div>

          {/* Action description */}
          <div className="text-xs text-slate-600 dark:text-slate-300">
            <span className="font-medium text-slate-900 dark:text-slate-100">{log.action}: </span>
            {log.previousValue && log.newValue ? (
              <span className="inline-flex items-center gap-1 bg-slate-50 dark:bg-slate-850 px-1.5 py-0.5 rounded border border-slate-100 dark:border-slate-800">
                <span className="line-through text-slate-400 font-mono">{log.previousValue}</span>
                <ArrowRight className="w-3 h-3 text-slate-400" />
                <span className="text-blue-600 dark:text-blue-400 font-semibold font-mono">{log.newValue}</span>
              </span>
            ) : (
              <span className="italic text-slate-500 dark:text-slate-400">{log.newValue || log.previousValue}</span>
            )}
          </div>

          {/* Client Metadata */}
          <div className="mt-1 text-[9px] text-slate-400 dark:text-slate-500 flex items-center gap-2">
            <span>IP: {log.ipAddress}</span>
            <span>•</span>
            <span>{log.device}</span>
          </div>
        </div>
      ))}
    </div>
  );
};
