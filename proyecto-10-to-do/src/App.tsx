import { useState } from 'react';
import { Layout } from './components/Layout';
import { TaskList } from './components/TaskList';
import { Menu } from 'lucide-react';

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState('my-day');

  const getTitle = () => {
    switch (currentView) {
      case 'my-day': return 'My Day';
      case 'important': return 'Important';
      case 'tasks': return 'Tasks';
      default: return 'To Do';
    }
  };

  return (
    <Layout
      isSidebarOpen={isSidebarOpen}
      onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      currentView={currentView}
      onSelectView={setCurrentView}
    >
      <div style={{ padding: 'var(--spacing-lg) var(--spacing-lg) 0', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
        {!isSidebarOpen && (
          <button onClick={() => setIsSidebarOpen(true)} style={{ color: 'var(--color-primary)' }}>
            <Menu size={24} />
          </button>
        )}
        <div>
          <h1 style={{ fontSize: 'var(--font-size-xxl)', color: 'var(--color-primary)', marginBottom: 'var(--spacing-xs)' }}>
            {getTitle()}
          </h1>
          {currentView === 'my-day' && (
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-lg)' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          )}
        </div>
      </div>
      <TaskList filter={currentView} />
    </Layout>
  );
}

export default App;
