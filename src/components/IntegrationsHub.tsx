import React, { useState } from 'react';
import { Network, Key, Terminal, ArrowUpRight } from 'lucide-react';

interface IntegrationsProps {
  db: any;
  setDb: React.Dispatch<React.SetStateAction<any>>;
  addNotification: (title: string, message: string) => void;
}

export const IntegrationsHub: React.FC<IntegrationsProps> = ({ db, setDb, addNotification }) => {
  const { logs } = db;
  const [stripeSecret, setStripeSecret] = useState('sk_test_51Px...94x');
  const [twilioSid, setTwilioSid] = useState('AC720e...994e');
  const [calendarId, setCalendarId] = useState('primary');

  const handleFireStripeWebhook = () => {
    const rawPayload = {
      event: "charge.succeeded",
      data: {
        id: `ch_${Date.now()}`,
        amount: 8500, // $85.00
        currency: "usd",
        billing_details: {
          name: "Sarah Connor",
          email: "sarah@connor.com"
        }
      }
    };

    // Add telemetry logs
    setDb((prev: any) => {
      const newLog = {
        id: `log-${Date.now()}-stripe`,
        source: "Stripe Webhook Gateway",
        type: "payment_webhook",
        detail: `Stripe Webhook parsed! ID: ${rawPayload.data.id}. Received $85.00 from Sarah Connor. Updating CRM status to PAID.`,
        timestamp: new Date().toISOString()
      };
      
      const newLog2 = {
        id: `log-${Date.now()}-crm`,
        source: "HubSpot CRM Service",
        type: "crm_sync",
        detail: `Updated Contact 'Sarah Connor': marked service appointment status as PAID.`,
        timestamp: new Date().toISOString()
      };

      return {
        ...prev,
        logs: [newLog, newLog2, ...prev.logs]
      };
    });

    addNotification("Stripe Webhook Received", "Sarah Connor paid $85.00. CRM sync complete.");
  };

  const handleFireCrmWebhook = () => {
    // Add CRM sync logs
    setDb((prev: any) => {
      const newLog = {
        id: `log-${Date.now()}-contact`,
        source: "HubSpot Webhook",
        type: "contact_created",
        detail: `HubSpot triggered Contact Created: Thomas Anderson (neo@matrix.io). Synced to local database.`,
        timestamp: new Date().toISOString()
      };

      return {
        ...prev,
        logs: [newLog, ...prev.logs]
      };
    });

    addNotification("CRM Sync Activated", "Contact 'Thomas Anderson' synced from HubSpot.");
  };

  return (
    <div>
      <div className="header-section">
        <div>
          <h1 className="page-title">Integrations Hub</h1>
          <p className="page-subtitle">Configure external API gateways, test incoming webhooks, and monitor raw telemetry streams.</p>
        </div>
      </div>

      <div className="grid-cols-2">
        {/* API connection panel */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Key size={18} /> API Connections
          </h3>

          <div className="config-group">
            <label className="config-label">Stripe API Secret Key</label>
            <input 
              type="password" 
              className="input-text" 
              value={stripeSecret}
              onChange={(e) => setStripeSecret(e.target.value)}
            />
          </div>

          <div className="config-group">
            <label className="config-label">Twilio SMS Account SID</label>
            <input 
              type="text" 
              className="input-text" 
              value={twilioSid}
              onChange={(e) => setTwilioSid(e.target.value)}
            />
          </div>

          <div className="config-group">
            <label className="config-label">Google Calendar ID</label>
            <input 
              type="text" 
              className="input-text" 
              value={calendarId}
              onChange={(e) => setCalendarId(e.target.value)}
            />
          </div>
        </div>

        {/* Developer Webhook Tool */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Network size={18} /> Webhook Simulation
          </h3>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '20px' }}>Manually trigger incoming API payloads from external systems to verify pipeline triggers.</p>
          
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div 
              style={{ 
                padding: '14px', 
                background: 'rgba(255,255,255,0.02)', 
                border: '1px solid var(--glass-border)', 
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <span style={{ fontWeight: 600, fontSize: '14px' }}>Stripe Payment Webhook</span>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>Simulate POST payment confirmation payload.</p>
              </div>
              <button className="btn btn-secondary" onClick={handleFireStripeWebhook} style={{ fontSize: '13px' }}>
                POST Stripe Webhook <ArrowUpRight size={12} />
              </button>
            </div>

            <div 
              style={{ 
                padding: '14px', 
                background: 'rgba(255,255,255,0.02)', 
                border: '1px solid var(--glass-border)', 
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <span style={{ fontWeight: 600, fontSize: '14px' }}>HubSpot CRM Contact Created</span>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>Simulate new lead sync trigger.</p>
              </div>
              <button className="btn btn-secondary" onClick={handleFireCrmWebhook} style={{ fontSize: '13px' }}>
                POST CRM Webhook <ArrowUpRight size={12} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Terminal logs display */}
      <div className="glass-panel" style={{ marginTop: '20px' }}>
        <div className="flex-between mb-16">
          <h3 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Terminal size={18} /> API Telemetry logs
          </h3>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>active_stream: 5000/websocket</span>
        </div>

        <div className="terminal-console">
          {logs.map((log: any) => {
            const isStripe = log.source.toLowerCase().includes('stripe');
            const isCrm = log.source.toLowerCase().includes('crm') || log.source.toLowerCase().includes('hubspot');
            const logClass = isStripe ? 'outbound' : isCrm ? 'inbound' : '';
            
            return (
              <div key={log.id} className="log-entry">
                <span className="log-entry timestamp">
                  [{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}]
                </span>{' '}
                <span style={{ fontWeight: 600 }}>{log.source}:</span>{' '}
                <span className={logClass}>{log.detail}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
