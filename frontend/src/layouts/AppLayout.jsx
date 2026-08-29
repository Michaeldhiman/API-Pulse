import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar.jsx';
import { Sidebar } from '../components/Sidebar.jsx';
import { ApiModal } from '../components/ApiModal.jsx';
import { ToastContainer } from '../components/ui/ToastContainer.jsx';

export const AppLayout = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSuccess = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#090d16] text-slate-100 antialiased selection:bg-sky-500/20 selection:text-sky-300">
      <Navbar
        onOpenAddModal={() => setIsModalOpen(true)}
        onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet context={{ triggerRefresh: handleSuccess, refreshKey, openAddModal: () => setIsModalOpen(true) }} />
        </main>
      </div>

      <ApiModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleSuccess}
      />

      <ToastContainer />
    </div>
  );
};

