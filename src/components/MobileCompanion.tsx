import React, { useState } from 'react';
import { Inbox, Calendar as CalIcon, Bell, ShieldAlert, Check } from 'lucide-react';

interface MobileProps {
  db: any;
  setDb: React.Dispatch<React.SetStateAction<any>>;
  addNotification: (title: string, message: string) => void;
}

export const MobileCompanion: React.FC<MobileProps> = ({ db, setDb, addNotification }) => {
  const { conversations, calendar, logs } = db;
  const [activeSubTab, setActiveSubTab] = useState<'inbox' | 'notifications' | 'schedule'>('inbox');
  const [activeConvId, setActiveConvId] = useState<string | null>(null);

  const getPushNotifications = () => {
    // Filter logs that look like customer notifications
    return logs.filter((l: any) => l.type === 'workflow_triggered' || l.detail.includes('booked') || l.detail.includes('Incoming'));
  };

  const handleClaimHandoff = (convId: string) => {
    setDb((prev: any) => ({
      ...prev,
      conversations: prev.conversations.map((c: any) => 
        c.id === convId ? { ...c, status: "Human claimed", lastMessage: "claimed by business advisor" } : c
      ),
      logs: [
        {
          id: `log-${Date.now()}-handoff`,
          source: "Mobile Companion",
          type: "human_override",
          detail: `Human agent claimed conversation ${convId}. AI autopilot paused.`,
          timestamp: new Date().toISOString()
        },
        ...prev.logs
      ]
    }));

    addNotification("Human Claimed Handoff", "AI receptionist paused. You now have manual control over this thread.");
  };

  const activeInboxConv = conversations.find((c: any) => c.id === activeConvId) || conversations[0];

  return (
    <div>
      <div className="header-section">
        <div>
          <h1 className="page-title">Mobile Companion</h1>
          <p className="page-subtitle">Owner's mobile application viewport tracking notifications and claiming chat control.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '30px', alignItems: 'start' }}>
        {/* Smartphone Shell Frame */}
        <div className="device-mockup">
          <div className="device-notch"></div>
          <div className="device-screen">
            {/* Screen Header bar */}
            <div style={{ padding: '12px 16px', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', fontWeight: 600 }}>
              <span>Local Business AI</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <span style={{ color: 'var(--accent-emerald)' }}>● Live</span>
              </div>
            </div>

            {/* Screen Content Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column' }}>
              {activeSubTab === 'inbox' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', height: '100%' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>Unified Inbox</span>
                  {conversations.map((conv: any) => (
                    <div 
                      key={conv.id} 
                      onClick={() => setActiveConvId(conv.id)}
                      style={{ 
                        padding: '10px', 
                        background: 'rgba(255,255,255,0.02)', 
                        border: '1px solid var(--glass-border)', 
                        borderRadius: '8px', 
                        cursor: 'pointer',
                        borderColor: activeConvId === conv.id ? 'var(--accent-violet)' : ''
                      }}
                    >
                      <div className="flex-between">
                        <span style={{ fontSize: '12px', fontWeight: 600 }}>{conv.customerName}</span>
                        <span style={{ fontSize: '9px', background: 'rgba(255,255,255,0.05)', padding: '2px 4px', borderRadius: '4px' }}>{conv.channel}</span>
                      </div>
                      <p style={{ fontSize: '11px', color: 'var(--text-secondary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', marginTop: '4px' }}>{conv.lastMessage}</p>
                      <div className="flex-between" style={{ marginTop: '6px', fontSize: '9px' }}>
                        <span style={{ color: conv.status.includes('Human') ? 'var(--accent-amber)' : 'var(--accent-cyan)' }}>{conv.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeSubTab === 'notifications' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>Push Notifications</span>
                  {getPushNotifications().map((notif: any) => (
                    <div key={notif.id} style={{ padding: '8px 10px', background: 'var(--accent-violet-glow)', border: '1px solid rgba(139,92,246,0.1)', borderRadius: '8px', fontSize: '11px' }}>
                      <div className="flex-between" style={{ fontWeight: 600, marginBottom: '2px' }}>
                        <span>{notif.source}</span>
                        <span style={{ color: 'var(--text-muted)' }}>
                          {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p style={{ color: 'white' }}>{notif.detail}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeSubTab === 'schedule' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>Approvals</span>
                  {calendar.map((event: any) => (
                    <div key={event.id} style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', borderRadius: '8px', fontSize: '11px' }}>
                      <span style={{ fontWeight: 600 }}>{event.name}</span>
                      <p style={{ color: 'var(--text-secondary)' }}>{event.service} @ {event.time}</p>
                      <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                        <button className="btn btn-primary" style={{ padding: '4px 8px', fontSize: '9px', background: 'var(--accent-emerald)' }}>
                          Approve
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '9px' }}>
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Screen Navigation bar */}
            <div style={{ padding: '8px', background: 'var(--bg-secondary)', borderTop: '1px solid var(--glass-border)', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', justifyItems: 'center' }}>
              <button 
                onClick={() => setActiveSubTab('inbox')}
                style={{ background: 'transparent', border: 'none', color: activeSubTab === 'inbox' ? 'var(--accent-violet)' : 'var(--text-muted)', cursor: 'pointer' }}
              >
                <Inbox size={18} />
              </button>
              <button 
                onClick={() => setActiveSubTab('notifications')}
                style={{ background: 'transparent', border: 'none', color: activeSubTab === 'notifications' ? 'var(--accent-violet)' : 'var(--text-muted)', cursor: 'pointer' }}
              >
                <Bell size={18} />
              </button>
              <button 
                onClick={() => setActiveSubTab('schedule')}
                style={{ background: 'transparent', border: 'none', color: activeSubTab === 'schedule' ? 'var(--accent-violet)' : 'var(--text-muted)', cursor: 'pointer' }}
              >
                <CalIcon size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Right side manual controller dashboard */}
        <div className="glass-panel" style={{ height: '580px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, borderBottom: '1px solid var(--glass-border)', paddingBottom: '15px' }}>Companion Controller</h3>
          
          {activeInboxConv ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '20px' }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Active Thread details</span>
                <h4 style={{ fontSize: '18px', fontWeight: 600, color: 'white', marginTop: '4px' }}>{activeInboxConv.customerName}</h4>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Active Channel: {activeInboxConv.channel}</p>
                <span style={{ display: 'inline-block', marginTop: '6px', fontSize: '11px', background: 'var(--accent-cyan-glow)', color: 'var(--accent-cyan)', padding: '2px 8px', borderRadius: '4px' }}>
                  Autopilot Status: {activeInboxConv.status}
                </span>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-tertiary)', borderRadius: '8px', border: '1px solid var(--glass-border)', padding: '12px' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>Thread Transcript</span>
                <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px' }}>
                  {activeInboxConv.messages.map((m: any, idx: number) => (
                    <div key={idx} style={{ 
                      alignSelf: m.sender === 'customer' ? 'flex-start' : 'flex-end',
                      background: m.sender === 'customer' ? 'rgba(255,255,255,0.03)' : 'var(--accent-violet-glow)',
                      padding: '6px 10px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      maxWidth: '85%'
                    }}>
                      <span style={{ fontWeight: 600, fontSize: '9px', display: 'block', color: 'var(--text-muted)' }}>{m.sender.toUpperCase()}</span>
                      {m.text}
                    </div>
                  ))}
                </div>
              </div>

              {activeInboxConv.status.includes('Active') ? (
                <button 
                  className="btn btn-primary" 
                  onClick={() => handleClaimHandoff(activeInboxConv.id)}
                  style={{ background: 'var(--accent-amber)', color: 'black', alignSelf: 'flex-start' }}
                >
                  <ShieldAlert size={16} /> Intervene & Claim Handoff
                </button>
              ) : (
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--accent-emerald)', fontSize: '13px' }}>
                  <Check size={16} /> <span>You have control over this conversation. AI autopilot is paused.</span>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-center text-muted" style={{ flex: 1, fontSize: '13px' }}>
              Select a conversation in the smartphone frame inbox.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
