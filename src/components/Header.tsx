import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreateUserModal } from './CreateUserModal';
import { Sun, Moon, UserPlus, Users, ChevronDown, Check, ShieldCheck, Activity } from 'lucide-react';

export const Header: React.FC = () => {
  const { currentUser, login, users, darkMode, setDarkMode, hasPermission } = useApp();
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const canManageUsers = hasPermission('manageUsers') || currentUser.role === 'Administrator';

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-3 border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-slate-200/50 dark:border-slate-800/50 transition-colors">
        {/* Branding */}
        <div className="flex items-center gap-3">
          <div className="p-2 text-white bg-blue-600 rounded-lg shadow-md shadow-blue-500/20 dark:bg-blue-500">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-slate-800 dark:text-white tracking-tight flex items-center gap-1.5 text-base md:text-lg">
              MedInfo HIS Change Manager
            </h1>
            <p className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400 font-medium tracking-wide flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              NABH Compliance Standard v3.2
            </p>
          </div>
        </div>

        {/* User Account Controls */}
        <div className="flex items-center gap-3">
          {/* IT Admin Create User Quick Button */}
          {canManageUsers && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/40 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-sm"
              title="IT Admin: Create New User Account"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Make Account</span>
            </button>
          )}

          {/* Dark Mode Button */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Toggle Light/Dark Mode"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* User Profile & Account Switcher */}
          <div className="relative">
            <button
              onClick={() => setShowAccountDropdown(!showAccountDropdown)}
              className="flex items-center gap-2.5 p-1.5 pl-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100/60 dark:hover:bg-slate-800/60 transition-all cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-xs shadow-md">
                {currentUser.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
              </div>
              <div className="hidden lg:block text-left">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-none">{currentUser.name}</p>
                  <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-900/60">
                    {currentUser.role}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-none mt-1 font-mono">
                  {currentUser.employeeId} • {currentUser.department}
                </p>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400 ml-1" />
            </button>

            {/* Dropdown Menu */}
            {showAccountDropdown && (
              <div 
                className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150"
                onClick={() => setShowAccountDropdown(false)}
              >
                <div className="p-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <Users className="w-3 h-3 text-blue-600" /> Switch Logged Account
                    </p>
                    {canManageUsers && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowAccountDropdown(false);
                          setShowCreateModal(true);
                        }}
                        className="text-[10px] text-blue-600 dark:text-blue-400 font-bold hover:underline"
                      >
                        + Create Account
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
                  {users.map(u => {
                    const isSelected = u.id === currentUser.id;
                    return (
                      <button
                        key={u.id}
                        onClick={() => login(u.id)}
                        className={`w-full p-2.5 flex items-center justify-between text-left transition-colors ${
                          isSelected 
                            ? 'bg-blue-50/60 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100' 
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`w-7 h-7 rounded-md flex items-center justify-center font-bold text-xs shrink-0 ${
                            isSelected ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}>
                            {u.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate leading-none">{u.name}</p>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate leading-none mt-1 font-mono">
                              {u.role} ({u.employeeId})
                            </p>
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {canManageUsers && (
                  <div className="p-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 text-center">
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                      <ShieldCheck className="w-3 h-3 inline text-emerald-500 mr-1" />
                      IT Admin Account Provisioning Active
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Account Creation Modal */}
      <CreateUserModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </>
  );
};
