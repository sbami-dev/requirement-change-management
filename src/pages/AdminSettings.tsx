import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Role, PermissionMatrix } from '../context/AppContext';
import { CreateUserModal } from '../components/CreateUserModal';
import { 
  Shield, Clock, ShieldAlert, UserPlus, Users, Search, 
  UserCheck, UserX, CheckCircle, ShieldCheck, Mail, Phone, Trash2 
} from 'lucide-react';

export const AdminSettings: React.FC = () => {
  const { 
    permissions, updatePermissions, slaConfig, updateSLAConfig, 
    activeRole, users, loginWithCredentials, updateUserStatus, deleteUserAccount, currentUser, hasPermission 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'users' | 'rbac' | 'sla'>('users');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{ id: string; name: string } | null>(null);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('All');

  const roles: Role[] = [
    'Employee',
    'IT Team',
    'IT Manager',
    'Management',
    'Developer',
    'Tester',
    'Administrator'
  ];

  const permissionKeys: Array<keyof PermissionMatrix[string]> = [
    'create',
    'edit',
    'delete',
    'approve',
    'reject',
    'assign',
    'download',
    'print',
    'viewCost',
    'viewAttachments',
    'uploadAttachments',
    'manageUsers',
    'export',
    'configureWorkflow'
  ];

  const formatKeyName = (key: string) => {
    const result = key.replace(/([A-Z])/g, " $1");
    return result.charAt(0).toUpperCase() + result.slice(1);
  };

  const handleCheckboxToggle = (role: Role, key: keyof PermissionMatrix[string]) => {
    const updatedMatrix = { ...permissions };
    updatedMatrix[role] = {
      ...updatedMatrix[role],
      [key]: !updatedMatrix[role][key]
    };
    updatePermissions(updatedMatrix);
  };

  const handleSLAChange = (key: keyof typeof slaConfig, value: number) => {
    const updatedSLA = { ...slaConfig, [key]: value };
    updateSLAConfig(updatedSLA);
  };

  const isAuthorized = activeRole === 'Administrator' || hasPermission('manageUsers') || hasPermission('configureWorkflow');

  if (!isAuthorized) {
    return (
      <div className="glass-panel p-8 text-center max-w-md mx-auto my-12">
        <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h3 className="text-sm font-bold text-slate-800 dark:text-white">Access Restricted</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Only authorized IT Administrators can access user provisioning and RBAC settings.
        </p>
      </div>
    );
  }

  const filteredUsers = users.filter(u => {
    const query = userSearch.toLowerCase();
    const matchesSearch = 
      u.name.toLowerCase().includes(query) ||
      u.employeeId.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      u.department.toLowerCase().includes(query);
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 border border-slate-200/50 dark:border-slate-800/60 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 text-blue-600 bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/40 rounded-xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-850 dark:text-white tracking-tight">
              IT Security & User Account Administration
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Provision user accounts, configure role-based access control (RBAC), and manage SLAs
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/10 cursor-pointer self-start md:self-auto transition-all"
        >
          <UserPlus className="w-4 h-4" />
          Make User Account
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 px-5 text-xs font-bold uppercase tracking-wider border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'users'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Users className="w-4 h-4" />
          User Directory ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('rbac')}
          className={`pb-3 px-5 text-xs font-bold uppercase tracking-wider border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'rbac'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Shield className="w-4 h-4" />
          RBAC Matrix
        </button>
        <button
          onClick={() => setActiveTab('sla')}
          className={`pb-3 px-5 text-xs font-bold uppercase tracking-wider border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'sla'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Clock className="w-4 h-4" />
          Compliance SLAs
        </button>
      </div>

      {/* TAB 1: USER ACCOUNTS DIRECTORY */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search user by name, ID, email, or department..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
              />
            </div>
            
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-slate-500 font-semibold">Role:</span>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
              >
                <option value="All">All Roles</option>
                {roles.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>

          {/* User Accounts Table */}
          <div className="glass-panel overflow-hidden border border-slate-200/60 dark:border-slate-800 rounded-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                    <th className="px-4 py-3.5">User Identity</th>
                    <th className="px-4 py-3.5">Employee ID</th>
                    <th className="px-4 py-3.5">Assigned Role</th>
                    <th className="px-4 py-3.5">Department</th>
                    <th className="px-4 py-3.5">Contact Details</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">IT Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-800/60 text-xs">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-slate-400">
                        No user accounts matched your search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map(u => {
                      const isCurrent = u.id === currentUser.id;
                      const isActive = u.status !== 'Inactive';
                      return (
                        <tr key={u.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-900/40 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                                {u.name.substring(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                                  {u.name}
                                  {isCurrent && (
                                    <span className="text-[9px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-extrabold px-1.5 py-0.5 rounded">
                                      Active Session
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-400 font-semibold">
                            {u.employeeId}
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-1 rounded-md text-[10px] font-extrabold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200/60 dark:border-blue-900/60">
                              {u.role}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-300">
                            {u.department}
                          </td>
                          <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                            <div className="space-y-0.5 text-[11px]">
                              <p className="flex items-center gap-1"><Mail className="w-3 h-3" /> {u.email}</p>
                              <p className="flex items-center gap-1"><Phone className="w-3 h-3" /> {u.mobile}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            {isActive ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-900/40">
                                <UserCheck className="w-3 h-3" /> Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-full border border-rose-200 dark:border-rose-900/40">
                                <UserX className="w-3 h-3" /> Inactive
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {!isCurrent && (
                                <button
                                  onClick={() => loginWithCredentials(u.email, u.role === 'Administrator' ? 'admin123' : 'password123')}
                                  className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                                >
                                  Switch To
                                </button>
                              )}
                              {!isCurrent && (
                                <button
                                  onClick={() => updateUserStatus(u.id, isActive ? 'Inactive' : 'Active')}
                                  className={`p-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                    isActive 
                                      ? 'text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40' 
                                      : 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                                  }`}
                                  title={isActive ? 'Deactivate Account' : 'Activate Account'}
                                >
                                  {isActive ? <UserX className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                                </button>
                              )}
                              {!isCurrent && (
                                <button
                                  onClick={() => setUserToDelete({ id: u.id, name: u.name })}
                                  className="p-1 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                                  title="Delete User Account"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Account Deletion Confirmation Modal */}
            {userToDelete && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
                  <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
                    <div className="p-2 bg-rose-100 dark:bg-rose-950/60 rounded-xl">
                      <Trash2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-850 dark:text-white">Delete User Account</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Permanent IT Administration Action</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Are you sure you want to permanently delete <strong className="text-slate-800 dark:text-white">{userToDelete.name}</strong>? This action cannot be undone.
                  </p>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      onClick={() => setUserToDelete(null)}
                      className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        deleteUserAccount(userToDelete.id);
                        setUserToDelete(null);
                      }}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold shadow-md cursor-pointer"
                    >
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: RBAC MATRIX EDITOR */}
      {activeTab === 'rbac' && (
        <div className="glass-panel p-6 space-y-4 rounded-2xl border border-slate-200/60 dark:border-slate-800">
          <div>
            <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2">
              Role-Based Access Control (RBAC) Permission Matrix
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Toggle specific action privileges for standard role groups across the system.
            </p>
          </div>
          
          <div className="overflow-x-auto border border-slate-200/50 dark:border-slate-800 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                  <th className="px-4 py-3.5">Action Domain</th>
                  {roles.map(r => (
                    <th key={r} className="px-2 py-3.5 text-center min-w-[95px]">{r}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-800 text-xs">
                {permissionKeys.map(key => (
                  <tr key={key} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20">
                    <td className="px-4 py-3 font-bold text-slate-700 dark:text-slate-300">
                      {formatKeyName(key)}
                    </td>
                    {roles.map(role => {
                      const checked = permissions[role]?.[key];
                      return (
                        <td key={role} className="px-2 py-3 text-center">
                          <label className="inline-flex items-center justify-center p-1 rounded-md hover:bg-slate-150 dark:hover:bg-slate-800 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={checked || false}
                              onChange={() => handleCheckboxToggle(role, key)}
                              className="w-4 h-4 rounded text-blue-600 focus:ring-0 border-slate-300 dark:border-slate-700 dark:bg-slate-950 cursor-pointer"
                            />
                          </label>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SLA THRESHOLDS */}
      {activeTab === 'sla' && (
        <div className="glass-panel p-6 space-y-6 max-w-lg rounded-2xl border border-slate-200/60 dark:border-slate-800">
          <div>
            <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-blue-600" /> NABH Compliance SLA Timers
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Set target review times for IT evaluation and management decision workflows.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                IT Team Evaluation SLA (Days) *
              </label>
              <input
                type="number"
                min={1}
                value={slaConfig.itReviewDays}
                onChange={(e) => handleSLAChange('itReviewDays', Number(e.target.value))}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-slate-800 dark:text-slate-100 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Management Decision SLA (Days) *
              </label>
              <input
                type="number"
                min={1}
                value={slaConfig.managementApprovalDays}
                onChange={(e) => handleSLAChange('managementApprovalDays', Number(e.target.value))}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-slate-800 dark:text-slate-100 outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* Account Creation Modal */}
      <CreateUserModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </div>
  );
};
