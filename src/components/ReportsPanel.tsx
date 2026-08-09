import React from 'react';
import { useApp } from '../context/AppContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, Printer, BarChart3, TrendingUp, Users, CheckSquare, AlertTriangle } from 'lucide-react';

export const ReportsPanel: React.FC = () => {
  const { requests } = useApp();

  // Metrics
  const total = requests.length;
  const approved = requests.filter(r => r.status === 'Approved').length;
  const pending = requests.filter(r => r.status === 'IT Evaluation' || r.status === 'Management Approval').length;
  const rejected = requests.filter(r => r.status === 'Rejected').length;
  const totalHours = requests.reduce((acc, r) => acc + (r.itEvaluation?.tentativeHours || 0), 0);

  // Chart Data 1: Department Wise Request Counts
  const deptDataObj: { [key: string]: number } = {};
  requests.forEach(r => {
    deptDataObj[r.department] = (deptDataObj[r.department] || 0) + 1;
  });
  const deptChartData = Object.keys(deptDataObj).map(key => ({
    name: key,
    Requests: deptDataObj[key]
  }));

  // Chart Data 2: Status Wise
  const statusDataObj: { [key: string]: number } = {
    'IT Evaluation': 0,
    'Management Approval': 0,
    'Approved': 0,
    'Rejected': 0,
    'Need Discussion': 0
  };
  requests.forEach(r => {
    statusDataObj[r.status] = (statusDataObj[r.status] || 0) + 1;
  });
  const COLORS = ['#3b82f6', '#6366f1', '#10b981', '#ef4444', '#f59e0b'];
  const statusChartData = Object.keys(statusDataObj).map(key => ({
    name: key,
    value: statusDataObj[key]
  }));

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['Request Number', 'Type', 'Title', 'Department', 'User ID', 'Name', 'Status', 'Benefit Description', 'Created Date'];
    const rows = requests.map(r => [
      r.id,
      r.type,
      r.title.replace(/"/g, '""'),
      r.department,
      r.userId,
      r.name,
      r.status,
      r.benefitToOrganisation.replace(/"/g, '""'),
      r.createdAt.split('T')[0]
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `change_requests_audit_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-4 border border-slate-200/50 dark:border-slate-800/60 rounded-xl shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-650" />
            Compliance Analytics & Audit Reports
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Generate executive summary & exports for hospital board audit compliance</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-350 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
          >
            <Printer className="w-4 h-4" /> Print Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
        <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-blue-600">
          <div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Total Requests</span>
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">{total}</h3>
          </div>
          <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-amber-500">
          <div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Active Pipeline</span>
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">{pending}</h3>
          </div>
          <div className="p-2 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-lg">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-rose-500">
          <div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Rejected Requests</span>
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">{rejected}</h3>
          </div>
          <div className="p-2 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-lg">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-emerald-500">
          <div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Approved Requests</span>
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">{approved}</h3>
          </div>
          <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-lg">
            <CheckSquare className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Distribution */}
        <div className="glass-panel p-5">
          <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 tracking-wider uppercase mb-4">Department-wise Request Count</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                <Bar dataKey="Requests" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Share */}
        <div className="glass-panel p-5">
          <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 tracking-wider uppercase mb-4">Status Distribution</h3>
          <div className="h-64 flex flex-col sm:flex-row items-center justify-around">
            <div className="w-full sm:w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusChartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-4 sm:mt-0">
              {statusChartData.map((item, idx) => (
                <div key={item.name} className="flex items-center gap-2 text-xs">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx] }}></span>
                  <span className="font-semibold text-slate-700 dark:text-slate-350">{item.name}:</span>
                  <span className="text-slate-555 dark:text-slate-400">{item.value} ({Math.round(item.value / (total || 1) * 100)}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* SLA & Time Estimates */}
        <div className="glass-panel p-5 lg:col-span-2">
          <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 tracking-wider uppercase mb-4">Estimated Effort Overview</h3>
          <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-205 rounded-xl flex justify-between items-center">
            <div>
              <p className="text-xs font-semibold text-slate-750 dark:text-slate-200">Total Dev Hours Requested</p>
              <p className="text-[10px] text-slate-450 mt-0.5">Calculated from IT Evaluation time estimations</p>
            </div>
            <span className="text-sm font-bold text-blue-650">{totalHours} Hours</span>
          </div>
        </div>
      </div>
    </div>
  );
};
