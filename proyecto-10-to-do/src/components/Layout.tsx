import React from 'react';
import { Sidebar } from './Sidebar';

interface LayoutProps {
  children: React.ReactNode;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  currentView: string;
  onSelectView: (view: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  isSidebarOpen, 
  onToggleSidebar, 
  currentView, 
  onSelectView 
}) => {
  return (
    <div className="app-container" style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar 
        isOpen={isSidebarOpen} 
        onToggle={onToggleSidebar} 
        currentView={currentView} 
        onSelectView={onSelectView} 
      />

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-bg)' }}>
        {children}
      </main>
    </div>
  );
};
