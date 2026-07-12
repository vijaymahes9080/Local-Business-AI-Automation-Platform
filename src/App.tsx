import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Zap, 
  Bot, 
  BarChart3, 
  PlayCircle, 
  Smartphone, 
  Network, 
  Bell, 
  X, 
  Loader2,
  Mic
} from 'lucide-react';

// Import subcomponents
import { DashboardOverview } from './components/DashboardOverview';
import { AutomationStudio } from './components/AutomationStudio';
import { AIControlCenter } from './components/AIControlCenter';
import { AnalyticsConsole } from './components/AnalyticsConsole';
import { SimulatorPortal } from './components/SimulatorPortal';
import { MobileCompanion } from './components/MobileCompanion';
import { IntegrationsHub } from './components/IntegrationsHub';
import { VoiceCloneLab } from './components/VoiceCloneLab';

interface ToastMessage {
  id: string;
  title: string;
  message: string;
}

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [db, setDb] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [notifications, setNotifications] = useState<ToastMessage[]>([]);

  // Add toast notification
  const addNotification = (title: string, message: string) => {
    const id = `toast-${Date.now()}`;
    setNotifications(prev => [...prev, { id, title, message }]);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  // Initial fetch from backend, fallback to client mock database on offline/error
  useEffect(() => {
    const fetchDb = async () => {
      try {
        const response = await fetch('/api/db');
        const data = await response.json();
        setDb(data);
        setIsLoading(false);
      } catch (error) {
        console.warn("Express backend server offline or loading. Launching local mock database.");
        // Fallback: build standard client state structure
        import('./utils/mockData').then((module) => {
          setDb(module.mockInitialData);
          setIsLoading(false);
        });
      }
    };
    fetchDb();
  }, []);

  // Save changes to backend server when state db updates (if online)
  useEffect(() => {
    if (!db || isLoading) return;
    
    const saveDb = async () => {
      try {
        await fetch('/api/db/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(db)
        });
      } catch (err) {
        // Normal if Express server is offline
      }
    };
    saveDb();
  }, [db, isLoading]);

  if (isLoading || !db) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', width: '100vw', height: '100vh', background: 'var(--bg-primary)', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
        <Loader2 className="animate-spin" size={32} style={{ color: 'var(--accent-violet)', animation: 'spin 1s linear infinite' }} />
        <span style={{ color: 'var(--text-secondary)', fontSize: '14px', fontFamily: 'var(--font-sans)' }}>Initializing Platform Modules...</span>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo-icon">LA</div>
          <span className="logo-text">Local Business AI</span>
        </div>

        <nav className="sidebar-menu">
          <a className={`menu-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
            <LayoutDashboard />
            <span>Dashboard</span>
          </a>
          <a className={`menu-item ${activeTab === 'studio' ? 'active' : ''}`} onClick={() => setActiveTab('studio')}>
            <Zap />
            <span>Automation Studio</span>
          </a>
          <a className={`menu-item ${activeTab === 'ai-control' ? 'active' : ''}`} onClick={() => setActiveTab('ai-control')}>
            <Bot />
            <span>AI Control Center</span>
          </a>
          <a className={`menu-item ${activeTab === 'voice-lab' ? 'active' : ''}`} onClick={() => setActiveTab('voice-lab')}>
            <Mic />
            <span>Voice Agent Studio</span>
          </a>
          <a className={`menu-item ${activeTab === 'analytics' ? 'active' : ''}`} onClick={() => setActiveTab('analytics')}>
            <BarChart3 />
            <span>Analytics Console</span>
          </a>
          <a className={`menu-item ${activeTab === 'simulator' ? 'active' : ''}`} onClick={() => setActiveTab('simulator')}>
            <PlayCircle />
            <span>Simulator Portal</span>
          </a>
          <a className={`menu-item ${activeTab === 'mobile' ? 'active' : ''}`} onClick={() => setActiveTab('mobile')}>
            <Smartphone />
            <span>Mobile App</span>
          </a>
          <a className={`menu-item ${activeTab === 'integrations' ? 'active' : ''}`} onClick={() => setActiveTab('integrations')}>
            <Network />
            <span>Integrations</span>
          </a>
        </nav>

        <div className="sidebar-footer">
          <div className="user-avatar">AD</div>
          <div className="user-info">
            <span className="user-name">{db.settings.brandName || 'Acme Care'}</span>
            <span className="user-role">Administrator</span>
          </div>
        </div>
      </aside>

      {/* Main Panel views switcher */}
      <main className="main-content">
        {activeTab === 'overview' && (
          <DashboardOverview 
            db={db} 
            setDb={setDb} 
            addNotification={addNotification} 
            setActiveTab={setActiveTab} 
          />
        )}
        {activeTab === 'studio' && (
          <AutomationStudio 
            db={db} 
            setDb={setDb} 
            addNotification={addNotification} 
          />
        )}
        {activeTab === 'ai-control' && (
          <AIControlCenter 
            db={db} 
            setDb={setDb} 
            addNotification={addNotification} 
          />
        )}
        {activeTab === 'analytics' && (
          <AnalyticsConsole 
            db={db} 
          />
        )}
        {activeTab === 'simulator' && (
          <SimulatorPortal 
            db={db} 
            setDb={setDb} 
            addNotification={addNotification} 
          />
        )}
        {activeTab === 'mobile' && (
          <MobileCompanion 
            db={db} 
            setDb={setDb} 
            addNotification={addNotification} 
          />
        )}
        {activeTab === 'integrations' && (
          <IntegrationsHub 
            db={db} 
            setDb={setDb} 
            addNotification={addNotification} 
          />
        )}
        {activeTab === 'voice-lab' && (
          <VoiceCloneLab 
            db={db} 
            setDb={setDb} 
            addNotification={addNotification} 
          />
        )}
      </main>

      {/* Toast Notification stack */}
      <div style={{ position: 'fixed', bottom: '24px', right: '24px', display: 'flex', flexDirection: 'column', gap: '10px', zIndex: 10000 }}>
        {notifications.map(n => (
          <div key={n.id} className="notification-toast">
            <div className="logo-icon" style={{ width: '28px', height: '28px', borderRadius: '6px', fontSize: '11px', flexShrink: 0 }}>
              <Bell size={14} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'white' }}>{n.title}</span>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{n.message}</p>
            </div>
            <button 
              onClick={() => setNotifications(prev => prev.filter(x => x.id !== n.id))}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginLeft: '8px' }}
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
