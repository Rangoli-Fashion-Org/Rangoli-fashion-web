'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { AdminHeader } from '@/components/layout/AdminHeader';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isLoading } = useAdminAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      const hasSavedSession = typeof window !== 'undefined' && localStorage.getItem('rf_admin_user');
      if (!user && !hasSavedSession) {
        router.replace('/login');
      }
    }
  }, [user, isLoading, router]);

  const hasSavedSession = typeof window !== 'undefined' && localStorage.getItem('rf_admin_user');
  if (isLoading && !user && !hasSavedSession) {
    return (
      <div className="min-h-screen bg-[#002D21] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#C9A34A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <ToastProvider>
      <div className="min-h-screen flex bg-[#F8F9FA]">
        <AdminSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
        <div className="flex-1 flex flex-col lg:pl-64">
          <AdminHeader onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
