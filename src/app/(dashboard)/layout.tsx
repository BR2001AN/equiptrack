'use client';

import { Toaster } from 'sonner';
import { Sidebar } from '@/components/layout/Sidebar';
import { NotificationsPopover } from '@/components/notifications/NotificationsPopover';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="flex h-screen bg-gray-50">
        {/* Sidebar */}
        <Sidebar />
        
        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          {/* Header with Notifications */}
          <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Equipment Dashboard</h1>
              <p className="text-gray-600">Manage your equipment inventory</p>
            </div>
            <div className="flex items-center gap-4">
              <NotificationsPopover />
              {/* Add user menu or other header items here */}
            </div>
          </header>
          
          {/* Page Content */}
          <div className="h-full p-6">
            {children}
          </div>
        </main>
      </div>
      
      {/* Sonner Toaster */}
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: 'white',
            color: 'black',
            border: '1px solid #e5e7eb',
          },
        }}
      />
    </>
  );
}