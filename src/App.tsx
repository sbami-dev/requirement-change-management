import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Dashboards } from './pages/Dashboards';
import { RequestForm } from './pages/RequestForm';
import { RequestDetail } from './pages/RequestDetail';
import { ReportsPanel } from './components/ReportsPanel';
import { AdminSettings } from './pages/AdminSettings';
import { LoginPage } from './pages/LoginPage';
import { LayoutDashboard, FileSpreadsheet, Settings, PlusCircle, Shield, LogOut } from 'lucide-react';

type ActivePage = 'dashboard' | 'form' | 'detail' | 'reports' | 'settings';

const AppContent: React.FC = () => {
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const { activeRole, isAuthenticated, logout, currentUser } = useApp();

  // If not authenticated, render Login Screen
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const handleSelectRequest = (id: string) => {
    setSelectedRequestId(id);
    setActivePage('detail');
  };

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <Dashboards 
            onSelectRequest={handleSelectRequest} 
            onCreateNew={() => setActivePage('form')} 
          />
        );
      case 'form':
        return <RequestForm onClose={() => setActivePage('dashboard')} />;
      case 'detail':
        return selectedRequestId ? (
          <RequestDetail 
            requestId={selectedRequestId} 
            onBack={() => {
              setSelectedRequestId(null);
              setActivePage('dashboard');
            }} 
          />
        ) : (
          <div className="text-center py-8">Select a request from dashboard.</div>
        );
      case 'reports':
        return <ReportsPanel />;
      case 'settings':
        return <AdminSettings />;
      default:
        return <div className="text-center py-8">Page not found.</div>;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden transition-colors duration-200">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-slate-350 flex flex-col justify-between border-r border-slate-800 hidden md:flex">
        <div>
          {/* Logo Brand in sidebar */}
          <div className="p-5 flex items-center gap-2.5 border-b border-slate-800">
            <div className="w-7 h-7 rounded bg-blue-600 flex items-center justify-center text-white font-extrabold text-xs">
              M
            </div>
            <div>
              <p className="font-extrabold text-sm text-white tracking-wide leading-none">MedInfo ERP</p>
              <p className="text-[10px] text-slate-500 mt-1 font-semibold uppercase tracking-wider">Change Center</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5 flex-1">
            <button
              onClick={() => setActivePage('dashboard')}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activePage === 'dashboard' || activePage === 'detail'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Workflow Boards
            </button>

            <button
              onClick={() => setActivePage('form')}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activePage === 'form'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              New Change Request
            </button>

            <button
              onClick={() => setActivePage('reports')}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activePage === 'reports'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              Audit Analytics
            </button>

            {activeRole === 'Administrator' && (
              <button
                onClick={() => setActivePage('settings')}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  activePage === 'settings'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                    : 'hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Settings className="w-4 h-4" />
                Policy & RBAC
              </button>
            )}
          </nav>
        </div>

        {/* Footer/Logout area */}
        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between px-2 py-1 bg-slate-850 rounded-lg">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-500" />
              <div>
                <p className="text-[10px] font-bold text-white uppercase">{currentUser.role}</p>
                <p className="text-[9px] text-slate-400 font-mono">{currentUser.employeeId}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="p-1 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors cursor-pointer"
              title="Log Out of MedInfo ERP"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[9px] text-slate-550 text-center font-mono">Session Logged: {new Date().toLocaleDateString('en-IN')}</p>
        </div>
      </aside>

      {/* Main Panel */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        {/* Main content body */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50 dark:bg-slate-950 transition-colors duration-250">
          {/* Mobile quick navigation tabs */}
          <div className="flex md:hidden gap-1.5 mb-4 bg-slate-200/50 dark:bg-slate-900 p-1 rounded-lg text-xs">
            <button
              onClick={() => setActivePage('dashboard')}
              className={`flex-1 text-center py-2 rounded font-semibold ${
                activePage === 'dashboard' || activePage === 'detail' ? 'bg-white dark:bg-slate-805 text-blue-600 font-extrabold' : 'text-slate-500'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActivePage('form')}
              className={`flex-1 text-center py-2 rounded font-semibold ${
                activePage === 'form' ? 'bg-white dark:bg-slate-805 text-blue-600 font-extrabold' : 'text-slate-500'
              }`}
            >
              Submit
            </button>
            <button
              onClick={() => setActivePage('reports')}
              className={`flex-1 text-center py-2 rounded font-semibold ${
                activePage === 'reports' ? 'bg-white dark:bg-slate-805 text-blue-600 font-extrabold' : 'text-slate-500'
              }`}
            >
              Reports
            </button>
            {activeRole === 'Administrator' && (
              <button
                onClick={() => setActivePage('settings')}
                className={`flex-1 text-center py-2 rounded font-semibold ${
                  activePage === 'settings' ? 'bg-white dark:bg-slate-805 text-blue-600 font-extrabold' : 'text-slate-500'
                }`}
              >
                RBAC
              </button>
            )}
          </div>

          {renderActivePage()}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
