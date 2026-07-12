import React from 'react';
import { TrendingUp, MessageSquare, Calendar, DollarSign, Users, Award, Play, AlertCircle, ArrowUpRight } from 'lucide-react';

interface DashboardProps {
  db: any;
  setDb: React.Dispatch<React.SetStateAction<any>>;
  addNotification: (title: string, message: string) => void;
  setActiveTab: (tab: string) => void;
}

export const DashboardOverview: React.FC<DashboardProps> = ({ db, addNotification, setActiveTab }) => {
  const { conversations, calendar, logs, settings } = db;

  // Calculate quick metrics
  const totalRevenue = calendar.length * 85; // assume average job is $85
  const activeChats = conversations.filter((c: any) => c.status === "AI Active").length;
  const bookedSlots = calendar.length;
  const leadConversion = ((calendar.length / (conversations.length || 1)) * 100).toFixed(1);

  // Generate SVG graph parameters
  const maxSales = Math.max(...db.analytics.revenue.map((r: any) => r.sales));
  const points = db.analytics.revenue
    .map((r: any, idx: number) => {
      const x = (idx / (db.analytics.revenue.length - 1)) * 320 + 20;
      const y = 140 - (r.sales / maxSales) * 100;
      return `${x},${y}`;
    })
    .join(' ');

  const areaPoints = `20,140 ${points} 340,140`;

  return (
    <div>
      <div className="header-section">
        <div>
          <h1 className="page-title">Innovation Hub</h1>
          <p className="page-subtitle">Real-time automation monitoring for {settings.brandName}</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-secondary" onClick={() => {
            addNotification("Manual Sync", "Synchronized state with local SQLite simulation.");
          }}>
            Refresh State
          </button>
          <button className="btn btn-primary" onClick={() => setActiveTab('simulator')}>
            <Play size={16} /> Open Simulators
          </button>
        </div>
      </div>

      {/* Grid Counters */}
      <div className="grid-cols-4">
        <div className="glass-panel metric-card violet">
          <div className="metric-header">
            <span>Simulated Revenue</span>
            <DollarSign size={18} className="trend-up" />
          </div>
          <div className="metric-value">${totalRevenue}</div>
          <div className="metric-footer">
            <span className="trend-up" style={{ display: 'flex', alignItems: 'center' }}>
              <TrendingUp size={12} /> +12.4%
            </span>
            <span>vs last month</span>
          </div>
        </div>

        <div className="glass-panel metric-card cyan">
          <div className="metric-header">
            <span>Conversations</span>
            <MessageSquare size={18} />
          </div>
          <div className="metric-value">{conversations.length}</div>
          <div className="metric-footer">
            <span className="trend-up" style={{ display: 'flex', alignItems: 'center' }}>
              <TrendingUp size={12} /> +8.2%
            </span>
            <span>{activeChats} currently active</span>
          </div>
        </div>

        <div className="glass-panel metric-card emerald">
          <div className="metric-header">
            <span>Active Appointments</span>
            <Calendar size={18} />
          </div>
          <div className="metric-value">{bookedSlots}</div>
          <div className="metric-footer">
            <span className="trend-up" style={{ display: 'flex', alignItems: 'center' }}>
              <TrendingUp size={12} /> +18.9%
            </span>
            <span>slots filled</span>
          </div>
        </div>

        <div className="glass-panel metric-card rose">
          <div className="metric-header">
            <span>Lead Conversion</span>
            <Award size={18} />
          </div>
          <div className="metric-value">{leadConversion}%</div>
          <div className="metric-footer">
            <span className="trend-up" style={{ display: 'flex', alignItems: 'center' }}>
              <TrendingUp size={12} /> +4.5%
            </span>
            <span>inquiries booked</span>
          </div>
        </div>
      </div>

      {/* Two Column details */}
      <div className="grid-cols-3" style={{ gridTemplateColumns: '2fr 1fr 1fr' }}>
        {/* Sales Chart */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="flex-between mb-16">
            <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Automation Sales Impact</h3>
            <span style={{ fontSize: '12px', color: 'var(--accent-cyan)' }}>Total growth</span>
          </div>
          <div className="chart-container" style={{ flex: 1 }}>
            <svg viewBox="0 0 360 160" style={{ width: '100%', height: '100%' }}>
              <defs>
                <linearGradient id="cyan-violet-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="var(--accent-cyan)" />
                  <stop offset="100%" stopColor="var(--accent-violet)" />
                </linearGradient>
                <linearGradient id="chart-fade-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="var(--accent-violet)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Grid Lines */}
              <line x1="20" y1="40" x2="340" y2="40" className="chart-grid" />
              <line x1="20" y1="90" x2="340" y2="90" className="chart-grid" />
              <line x1="20" y1="140" x2="340" y2="140" className="chart-grid" />

              {/* Area Path */}
              <polygon points={areaPoints} className="chart-area" />
              {/* Line Path */}
              <polyline points={points} className="chart-line" />
              
              {/* Grid labels */}
              {db.analytics.revenue.map((r: any, idx: number) => {
                const x = (idx / (db.analytics.revenue.length - 1)) * 320 + 20;
                return (
                  <text key={r.month} x={x} y="155" fill="var(--text-muted)" fontSize="9" textAnchor="middle">
                    {r.month}
                  </text>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Live Channel Activities */}
        <div className="glass-panel" style={{ maxHeight: '350px', display: 'flex', flexDirection: 'column' }}>
          <div className="flex-between mb-16">
            <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Live Activity Feed</h3>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => setActiveTab('integrations')}>
              API Logs
            </span>
          </div>
          <div style={{ overflowY: 'auto', flex: 1 }} className="activity-list">
            {logs.slice(0, 10).map((log: any) => {
              const getIconClass = () => {
                if (log.source.toLowerCase().includes('whatsapp')) return 'whatsapp';
                if (log.source.toLowerCase().includes('web')) return 'web';
                if (log.source.toLowerCase().includes('voice')) return 'voice';
                return 'system';
              };
              return (
                <div key={log.id} className="activity-item">
                  <div className={`activity-icon-container ${getIconClass()}`}>
                    <MessageSquare size={14} />
                  </div>
                  <div className="activity-details">
                    <div className="activity-meta">
                      <span className="activity-title" style={{ fontSize: '12px' }}>{log.source}</span>
                      <span className="activity-time">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                    <p className="activity-desc" style={{ fontSize: '11px', lineBreak: 'anywhere' }}>{log.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mini Calendar List */}
        <div className="glass-panel" style={{ maxHeight: '350px', display: 'flex', flexDirection: 'column' }}>
          <div className="flex-between mb-16">
            <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Active Calendar</h3>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              ({calendar.length} Booked)
            </span>
          </div>
          <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {calendar.length === 0 ? (
              <div className="flex-center text-muted" style={{ height: '100%', flexDirection: 'column', gap: '8px' }}>
                <AlertCircle size={24} />
                <span style={{ fontSize: '13px' }}>No bookings scheduled</span>
              </div>
            ) : (
              calendar.map((event: any) => (
                <div key={event.id} className="activity-item" style={{ flexDirection: 'column', gap: '4px', padding: '10px' }}>
                  <div className="flex-between">
                    <span style={{ fontWeight: 600, fontSize: '13px', color: 'white' }}>{event.name}</span>
                    <span style={{ fontSize: '10px', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px', color: 'var(--accent-cyan)' }}>
                      {event.time}
                    </span>
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{event.service}</span>
                  <div className="flex-between" style={{ marginTop: '4px', fontSize: '10px', color: 'var(--text-muted)' }}>
                    <span>{event.date}</span>
                    <span>Channel: {event.channel}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Templates Quick Start Link */}
      <div className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(to right, rgba(139, 92, 246, 0.05), rgba(6, 182, 212, 0.05))', borderColor: 'rgba(139, 92, 246, 0.1)' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div className="logo-icon" style={{ background: 'var(--bg-tertiary)', color: 'var(--accent-violet)', border: '1px solid var(--glass-border)' }}>
            <Users size={18} />
          </div>
          <div>
            <h4 style={{ fontSize: '15px', fontWeight: 600 }}>Create custom workflows inside the Automation Studio</h4>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>Define triggers, test logic channels, check CRM mappings, and write rules for your AI receptionist.</p>
          </div>
        </div>
        <button className="btn btn-secondary" onClick={() => setActiveTab('studio')}>
          Open Studio <ArrowUpRight size={14} />
        </button>
      </div>
    </div>
  );
};
