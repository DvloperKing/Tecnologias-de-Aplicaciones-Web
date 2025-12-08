import React from 'react';
import { Sun, Star, Home, Menu } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  currentView: string;
  onSelectView: (view: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle, currentView, onSelectView }) => {
  const navItems = [
    { icon: Sun, label: 'My Day', id: 'my-day' },
    { icon: Star, label: 'Important', id: 'important' },
    { icon: Home, label: 'Tasks', id: 'tasks' },
  ];

  return (
    <aside style={{
      width: isOpen ? '280px' : '0',
      backgroundColor: 'var(--color-sidebar-bg)',
      borderRight: '1px solid var(--color-border)',
      transition: 'width var(--transition-normal)',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0
    }}>
      <div style={{ padding: 'var(--spacing-md)', display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
        <button onClick={onToggle} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Menu size={20} color="var(--color-primary)" />
        </button>
      </div>
      
      <nav style={{ flex: 1, padding: '0 var(--spacing-xs)' }}>
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectView(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--spacing-md)',
                width: '100%',
                padding: 'var(--spacing-sm) var(--spacing-md)',
                backgroundColor: isActive ? 'var(--color-surface)' : 'transparent',
                borderRadius: '4px',
                marginBottom: '2px',
                color: isActive ? 'var(--color-primary)' : 'var(--color-text)',
                fontWeight: isActive ? '600' : '400',
                transition: 'background-color var(--transition-fast)'
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.03)';
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <item.icon size={20} color={isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)'} />
              <span style={{ fontSize: 'var(--font-size-md)' }}>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};
