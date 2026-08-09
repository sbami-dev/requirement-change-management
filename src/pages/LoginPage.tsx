import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Lock, User, Eye, EyeOff, Activity, Key, CheckCircle2, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { loginWithCredentials } = useApp();

  const [identifier, setIdentifier] = useState('admin@hospital.org');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setError('Please enter your Employee ID / Email and Password.');
      return;
    }

    setIsLoading(true);
    setError('');

    const res = await loginWithCredentials(identifier, password);
    setIsLoading(false);

    if (!res.success) {
      setError(res.error || 'Authentication failed. Please check your credentials.');
    }
  };

  const handleDemoClick = (demoEmail: string, demoPwd: string) => {
    setIdentifier(demoEmail);
    setPassword(demoPwd);
    setError('');
  };

  const demoAccounts = [
    { label: 'IT Admin (Full Access)', email: 'admin@hospital.org', pass: 'admin123', role: 'Administrator', color: 'border-blue-500/40 bg-blue-50/40 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300' },
    { label: 'Cardiology (Employee)', email: 'cardiology@hospital.org', pass: 'password123', role: 'Employee', color: 'border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300' },
    { label: 'IT Department (IT Team)', email: 'it.team@hospital.org', pass: 'password123', role: 'IT Team', color: 'border-indigo-500/40 bg-indigo-50/40 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300' },
    { label: 'Hospital Management', email: 'management@hospital.org', pass: 'password123', role: 'Management', color: 'border-amber-500/40 bg-amber-50/40 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 text-white flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background ambient glow shapes */}
      <div className="absolute top-1/4 left-10 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10">
        
        {/* Left Branding Column */}
        <div className="lg:col-span-5 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-400 text-xs font-semibold">
            <Activity className="w-4 h-4 animate-pulse" />
            <span>MedInfo ERP • Hospital Info System</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Change Request & Governance Center
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              NABH Compliant Hospital Information System. Streamline IT evaluation, management approval workflows, and audit analytics.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3 text-xs text-slate-300 justify-center lg:justify-start">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Multi-Role Access Control (RBAC) & SLA Tracking</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-300 justify-center lg:justify-start">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Tamper-proof Immutable Audit Trace Logging</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-300 justify-center lg:justify-start">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Encrypted File Attachment Storage & Previews</span>
            </div>
          </div>
        </div>

        {/* Right Login Form Column */}
        <div className="lg:col-span-7">
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white tracking-wide">Sign In to Your Account</h2>
              <p className="text-xs text-slate-400">Enter your hospital credentials to access your workspace</p>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2 animate-shake">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Employee ID / Email */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Employee ID or Email Address *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. admin@hospital.org or EMP-ADMIN-001"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Account Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-xs pl-10 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-blue-600/20 cursor-pointer transition-all disabled:opacity-50"
              >
                {isLoading ? (
                  <span className="inline-block animate-spin">⏳</span>
                ) : (
                  <>
                    <Lock className="w-4 h-4" /> Sign In to MedInfo
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Credentials Helper */}
            <div className="pt-4 border-t border-slate-800/80 space-y-3">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-blue-400" /> One-Click Quick Login Demo Accounts:
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {demoAccounts.map(acc => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => handleDemoClick(acc.email, acc.pass)}
                    className={`p-2.5 rounded-xl border text-left transition-all hover:scale-[1.02] cursor-pointer ${acc.color}`}
                  >
                    <p className="text-xs font-bold truncate leading-tight">{acc.label}</p>
                    <p className="text-[10px] font-mono opacity-80 mt-1">
                      {acc.email} • <span className="underline">{acc.pass}</span>
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 text-center text-[10px] text-slate-500 font-mono">
              MedInfo ERP Security Console v3.2 • Powered by NABH Compliance Framework
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
