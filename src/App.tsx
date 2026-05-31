/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LandingPage } from './components/LandingPage';
import { AgentDashboard } from './components/AgentDashboard';
import { MerchantDashboard } from './components/MerchantDashboard';
import { InstitutionDashboard } from './components/InstitutionDashboard';
import { UserRole } from './types';
import { 
  ShieldCheck, 
  Users, 
  User, 
  Building, 
  LogOut, 
  RefreshCw, 
  Loader2, 
  AlertCircle, 
  FolderPlus,
  Home,
  Sliders
} from 'lucide-react';

function AppContent() {
  const { 
    user, 
    userProfile, 
    role, 
    loading, 
    demoMode, 
    setDemoRole,
    signUpUser, 
    signInUser, 
    signInWithGoogle, 
    logOut,
    error,
    setError
  } = useAuth();

  const [authView, setAuthView] = useState<'none' | 'login' | 'signup'>('none');
  const [selectedRole, setSelectedRole] = useState<UserRole>('merchant');
  
  // Login Form form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Toggle dialog form
  const handleJoinRole = (r: UserRole) => {
    setSelectedRole(r);
    setAuthView('signup');
  };

  const handleEnterSimulator = () => {
    // Quick enter under demo sandbox merchant role
    setDemoRole('merchant');
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      if (authView === 'signup') {
        await signUpUser(email, password, fullName, selectedRole);
      } else {
        await signInUser(email, password);
      }
      setAuthView('none');
      // clear forms
      setEmail('');
      setPassword('');
      setFullName('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRoleQuickSwitch = (newRole: UserRole) => {
    setDemoRole(newRole);
  };

  if (loading) {
    return (
      <div className="bg-slate-50 text-slate-900 min-h-screen flex flex-col justify-center items-center space-y-4 font-sans">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
        <div className="text-center space-y-1">
          <p className="font-display font-bold text-sm tracking-widest text-slate-600 uppercase">Trust Middleware</p>
          <p className="text-[10px] text-slate-400 font-mono">ASSEMBLING DECENTRALIZED TRUST MATRICES...</p>
        </div>
      </div>
    );
  }

  // If no auth segment is active and user is logged out, show primary landing page
  if (!role && authView === 'none') {
    return (
      <LandingPage 
        onJoin={handleJoinRole} 
        onEnterSimulator={handleEnterSimulator} 
      />
    );
  }

  // Render Authentication Modal forms
  if (!role && authView !== 'none') {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans text-slate-900 relative">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />
        
        <div className="relative w-full max-w-md bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl space-y-6 shadow-xl">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center mx-auto shadow-md">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-display font-extrabold text-xl text-slate-950">
              {authView === 'signup' ? 'Create Secure Account' : 'Partner Sign In'}
            </h3>
            <p className="text-xs text-slate-500">
              {authView === 'signup' 
                ? `Join as formal ${selectedRole.toUpperCase()} stakeholder` 
                : 'Access sovereign alternative credit ledgers'}
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-xs flex items-start gap-2 animate-pulse">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authView === 'signup' && (
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 font-medium">Full Legal Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Amina Mwangi"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs text-slate-500 font-medium font-medium">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="amina@trustmiddleware.io"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-500 font-medium">Security Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
              />
            </div>

            {authView === 'signup' && (
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 font-medium block">Stakeholder Role selection</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['agent', 'merchant', 'institution'] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setSelectedRole(r)}
                      className={`py-2 text-[11px] font-mono rounded-lg border uppercase font-bold transition-all cursor-pointer ${
                        selectedRole === r 
                          ? 'bg-indigo-600 border-indigo-550 text-white' 
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-550 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{authView === 'signup' ? 'Sign Up' : 'Sign In'}</span>
            </button>
          </form>

          {/* Quick Demo Trigger Block */}
          <div className="space-y-3 pt-3 border-t border-slate-100 text-center">
            <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-widest font-semibold">Hackathon Evaluator Quick Trigger</span>
            <div className="flex gap-2 justify-center flex-wrap">
              <button
                onClick={() => handleRoleQuickSwitch('agent')}
                className="px-3 py-1.5 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-[10px] font-mono border border-cyan-200 text-cyan-700 uppercase tracking-wider font-semibold cursor-pointer transition-all"
              >
                Simulate Field Agent
              </button>
              <button
                onClick={() => handleRoleQuickSwitch('merchant')}
                className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-[10px] font-mono border border-indigo-200 text-indigo-700 uppercase tracking-wider font-semibold cursor-pointer transition-all"
              >
                Simulate Merchant
              </button>
              <button
                onClick={() => handleRoleQuickSwitch('institution')}
                className="px-3 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-[10px] font-mono border border-purple-200 text-purple-700 uppercase tracking-wider font-semibold cursor-pointer transition-all"
              >
                Simulate Institution
              </button>
            </div>
          </div>

          <div className="text-center text-xs">
            {authView === 'signup' ? (
              <p className="text-slate-600">
                Already registered?{' '}
                <button 
                  onClick={() => { setError(null); setAuthView('login'); }} 
                  className="text-cyan-600 font-semibold hover:underline cursor-pointer"
                >
                  Log In
                </button>
              </p>
            ) : (
              <p className="text-slate-600">
                New partner?{' '}
                <button 
                  onClick={() => { setError(null); setAuthView('signup'); }} 
                  className="text-cyan-600 font-semibold hover:underline cursor-pointer"
                >
                  Onboard Stakeholder Role
                </button>
              </p>
            )}
            
            <button
              onClick={() => setAuthView('none')}
              className="mt-4 text-slate-500 hover:text-slate-800 flex items-center gap-1 mx-auto font-medium"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Back to Landing Page</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // RENDER WORKSPACE WRAPPER SHELL
  return (
    <div className="bg-slate-50 text-slate-900 min-h-screen flex flex-col font-sans">
      
      {/* Top Global Navigation Bar */}
      <header className="glass backdrop-blur-md sticky top-0 z-50 px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between border-b border-slate-20s select-none bg-white/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-display font-bold text-base text-slate-900 tracking-tight">Trust Middleware</span>
            <span className="block text-[8px] font-mono text-cyan-600 uppercase tracking-widest">Sandbox workspace</span>
          </div>
        </div>

        {/* Global Hackathon Quick Role-Switcher Toolbar */}
        <div className="hidden lg:flex items-center gap-2 bg-slate-100 border border-slate-200 p-1 rounded-xl">
          <span className="text-[10px] text-slate-500 font-mono px-3.5 uppercase tracking-wider">Fast Role Switcher:</span>
          {(['agent', 'merchant', 'institution'] as UserRole[]).map((r) => {
            const isActive = role === r;
            const getIcon = () => {
              if (r === 'agent') return <User className="w-3.5 h-3.5" />;
              if (r === 'merchant') return <Users className="w-3.5 h-3.5" />;
              return <Building className="w-3.5 h-3.5" />;
            };
            return (
              <button
                key={r}
                onClick={() => handleRoleQuickSwitch(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-md' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
                }`}
              >
                {getIcon()}
                <span className="capitalize">{r === 'institution' ? 'Bank Underwriter' : r}</span>
              </button>
            );
          })}
        </div>

        {/* User Info Details & Logout */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <span className="block font-semibold text-xs text-slate-800">
              {userProfile?.fullName || 'Sandbox Evaluator'}
            </span>
            <span className="text-[9px] font-mono text-slate-500 tracking-wider uppercase bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded leading-none">
              {role === 'institution' ? 'Bank Underwriter' : role}
            </span>
          </div>

          <button
            onClick={logOut}
            className="w-9 h-9 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 font-semibold cursor-pointer text-slate-500 hover:text-red-500 hover:border-red-200 flex items-center justify-center transition-all shadow-sm"
            title="Log Out Session"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Quick Role-Switcher Toolbar */}
      <div className="lg:hidden flex items-center justify-between gap-1 bg-white p-2.5 border-b border-slate-200 text-xs font-mono select-none">
        <span className="text-[9px] uppercase tracking-wider text-slate-400 pr-1">Switch:</span>
        <div className="flex gap-1 overflow-x-auto">
          {(['agent', 'merchant', 'institution'] as UserRole[]).map((r) => (
            <button
              key={r}
              onClick={() => handleRoleQuickSwitch(r)}
              className={`px-2 py-1 rounded text-[10px] capitalize font-medium ${
                role === r 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'bg-slate-55 border border-slate-200 text-slate-600'
              }`}
            >
              {r === 'institution' ? 'Underwriter' : r}
            </button>
          ))}
        </div>
      </div>

      {/* Primary Workspace container viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto pb-16">
        {role === 'agent' && <AgentDashboard demoMode={demoMode || !user} />}
        {role === 'merchant' && <MerchantDashboard demoMode={demoMode || !user} merchantUserId={user?.uid} />}
        {role === 'institution' && <InstitutionDashboard demoMode={demoMode || !user} />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
