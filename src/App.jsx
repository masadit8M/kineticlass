import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import LoginPage from './components/LoginPage';
import AdminDashboard from './components/AdminDashboard';
import CoachDashboard from './components/CoachDashboard';
import ParentDashboard from './components/ParentDashboard';
import { CheckCircle2, LogOut, Sparkles } from 'lucide-react';

function AppShell() {
  const { currentUser, loading, logout, toast } = useApp();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDF8EE] flex items-center justify-center">
        <div className="kc-card px-6 py-5 text-center space-y-2">
          <Sparkles className="w-7 h-7 text-[#1D9A8E] mx-auto animate-spin" />
          <p className="font-display font-extrabold text-sm text-[#4A3428]">Memuat KinetiClass Cloud...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <>
        <LoginPage />
        {toast && <ToastBanner toast={toast} />}
      </>
    );
  }

  const roleMeta = {
    admin: { label: 'ADMIN PUSAT', color: '#4A3428' },
    coach: { label: 'PENGAJAR / COACH', color: '#1D9A8E' },
    parent: { label: 'ORANG TUA', color: '#F47B38' }
  }[currentUser.role] || { label: currentUser.role, color: '#4A3428' };

  return (
    <div className="min-h-screen bg-[#FDF8EE] pb-12">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b-2.5 border-[#4A3428] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#1D9A8E] border-2 border-[#4A3428] text-white flex items-center justify-center shadow-[0_2px_0_#4A3428]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-display font-black text-lg sm:text-xl text-[#4A3428] tracking-tight">
                Kineti<span className="text-[#F47B38]">Class</span>
              </span>
              <span
                style={{ backgroundColor: roleMeta.color }}
                className="ml-2 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold text-white align-middle"
              >
                {roleMeta.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-extrabold text-[#4A3428] leading-tight">{currentUser.fullName}</p>
              <p className="text-[11px] text-[#8C7566] font-mono">@{currentUser.username}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="px-3.5 py-2 rounded-xl bg-[#FDF8EE] border-2 border-[#4A3428] text-xs font-extrabold hover:bg-[#E85D4A] hover:text-white transition flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Keluar
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {currentUser.role === 'admin' && <AdminDashboard />}
        {currentUser.role === 'coach' && <CoachDashboard />}
        {currentUser.role === 'parent' && <ParentDashboard />}
      </main>

      {toast && <ToastBanner toast={toast} />}
    </div>
  );
}

function ToastBanner({ toast }) {
  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-md bg-[#4A3428] text-white px-4 py-3 rounded-2xl border-2 border-[#1D9A8E] shadow-xl flex items-center gap-2.5 animate-bounce">
      <CheckCircle2 className="w-5 h-5 text-[#2CC0B3] shrink-0" />
      <p className="text-xs sm:text-sm font-bold leading-snug">{toast.msg}</p>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
