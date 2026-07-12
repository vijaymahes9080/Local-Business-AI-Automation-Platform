import React from 'react';
import { Sparkles, Smile, Clock } from 'lucide-react';

interface AnalyticsProps {
  db: any;
}

export const AnalyticsConsole: React.FC<AnalyticsProps> = ({ db }) => {
  const { analytics, conversations } = db;

  // Recalculate sentiment stats from current conversations list dynamically
  let positiveCount = 2;
  let neutralCount = 1;
  let negativeCount = 0;

  conversations.forEach((c: any) => {
    c.messages.forEach((m: any) => {
      if (m.sender === 'customer') {
        const text = m.text.toLowerCase();
        if (text.includes('great') || text.includes('thanks') || text.includes('perfect') || text.includes('yes')) positiveCount++;
        else if (text.includes('bad') || text.includes('expensive') || text.includes('no') || text.includes('slow')) negativeCount++;
        else neutralCount++;
      }
    });
  });

  const totalSentiment = positiveCount + neutralCount + negativeCount || 1;
  const positivePct = Math.round((positiveCount / totalSentiment) * 100);
  const neutralPct = Math.round((neutralCount / totalSentiment) * 100);
  const negativePct = Math.round((negativeCount / totalSentiment) * 100);

  // CSAT Circle calculation
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const csatScore = analytics.csat; // 4.8
  const csatPercent = (csatScore / 5) * 100;
  const strokeDashoffset = circumference - (csatPercent / 100) * circumference;

  return (
    <div>
      <div className="header-section">
        <div>
          <h1 className="page-title">Analytics Console</h1>
          <p className="page-subtitle">Historical performance data and live customer sentiment telemetry.</p>
        </div>
      </div>

      <div className="grid-cols-3">
        {/* CSAT Radial Circle Widget */}
        <div className="glass-panel flex-center" style={{ flexDirection: 'column', padding: '30px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '20px' }}>Customer Satisfaction (CSAT)</h3>
          <div style={{ position: 'relative', width: '120px', height: '120px' }}>
            <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
              <circle 
                cx="60" 
                cy="60" 
                r={radius} 
                fill="transparent" 
                stroke="rgba(255,255,255,0.05)" 
                strokeWidth="10" 
              />
              <circle 
                cx="60" 
                cy="60" 
                r={radius} 
                fill="transparent" 
                stroke="var(--accent-violet)" 
                strokeWidth="10" 
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 1s ease' }}
              />
            </svg>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '120px', height: '120px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '28px', fontWeight: 700 }}>{csatScore}</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>out of 5.0</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '20px', color: 'var(--accent-emerald)', fontSize: '13px' }}>
            <Smile size={16} /> <span>Excellent rating (Top 5% in Auto Services)</span>
          </div>
        </div>

        {/* CSAT AI Accuracy */}
        <div className="glass-panel flex-center" style={{ flexDirection: 'column', padding: '30px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '20px' }}>Intent Detection Accuracy</h3>
          <div style={{ position: 'relative', width: '120px', height: '120px' }}>
            <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
              <circle 
                cx="60" 
                cy="60" 
                r={radius} 
                fill="transparent" 
                stroke="rgba(255,255,255,0.05)" 
                strokeWidth="10" 
              />
              <circle 
                cx="60" 
                cy="60" 
                r={radius} 
                fill="transparent" 
                stroke="var(--accent-cyan)" 
                strokeWidth="10" 
                strokeDasharray={circumference}
                strokeDashoffset={circumference - (analytics.accuracy / 100) * circumference}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 1s ease' }}
              />
            </svg>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '120px', height: '120px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '28px', fontWeight: 700 }}>{analytics.accuracy}%</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>confidence</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '20px', color: 'var(--accent-cyan)', fontSize: '13px' }}>
            <Sparkles size={16} /> <span>NLP Engine optimized locally</span>
          </div>
        </div>

        {/* Performance Latency Stats */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '24px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '16px' }}>System Response Metrics</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div className="flex-between" style={{ fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={12} /> AI Autopilot Delay</span>
                <span style={{ fontWeight: 600, color: 'var(--accent-emerald)' }}>0.8s</span>
              </div>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px' }}>
                <div style={{ width: '15%', height: '100%', background: 'var(--accent-emerald)', borderRadius: '2px' }}></div>
              </div>
            </div>

            <div>
              <div className="flex-between" style={{ fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={12} /> External CRM sync delay</span>
                <span style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>1.4s</span>
              </div>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px' }}>
                <div style={{ width: '30%', height: '100%', background: 'var(--accent-cyan)', borderRadius: '2px' }}></div>
              </div>
            </div>

            <div>
              <div className="flex-between" style={{ fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={12} /> Human Handoff Wait Time</span>
                <span style={{ fontWeight: 600, color: 'var(--accent-rose)' }}>45s</span>
              </div>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px' }}>
                <div style={{ width: '75%', height: '100%', background: 'var(--accent-rose)', borderRadius: '2px' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid-cols-2">
        {/* Dynamic Sentiment breakdowns */}
        <div className="glass-panel">
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px' }}>Active Sentiment Tracker</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div className="flex-between" style={{ fontSize: '13px', marginBottom: '6px' }}>
                <span>Positive feedback</span>
                <span>{positivePct}% ({positiveCount})</span>
              </div>
              <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                <div style={{ width: `${positivePct}%`, height: '100%', background: 'var(--accent-emerald)', borderRadius: '4px' }}></div>
              </div>
            </div>

            <div>
              <div className="flex-between" style={{ fontSize: '13px', marginBottom: '6px' }}>
                <span>Neutral inquiry</span>
                <span>{neutralPct}% ({neutralCount})</span>
              </div>
              <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                <div style={{ width: `${neutralPct}%`, height: '100%', background: 'var(--accent-cyan)', borderRadius: '4px' }}></div>
              </div>
            </div>

            <div>
              <div className="flex-between" style={{ fontSize: '13px', marginBottom: '6px' }}>
                <span>Complaints / Escalated</span>
                <span>{negativePct}% ({negativeCount})</span>
              </div>
              <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                <div style={{ width: `${negativePct}%`, height: '100%', background: 'var(--accent-rose)', borderRadius: '4px' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Channel breakdown bar graphs SVG */}
        <div className="glass-panel">
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px' }}>Channel Traffic Distribution</h3>
          <div className="chart-container" style={{ height: '140px' }}>
            <svg viewBox="0 0 400 140" style={{ width: '100%', height: '100%' }}>
              {analytics.channels.map((chan: any, idx: number) => {
                const x = idx * 90 + 35;
                const barHeight = (chan.value / 50) * 80;
                const y = 100 - barHeight;
                return (
                  <g key={chan.name}>
                    <rect 
                      x={x} 
                      y={y} 
                      width="40" 
                      height={barHeight} 
                      className="chart-bar" 
                      style={{ 
                        fill: idx === 0 ? 'var(--accent-emerald)' : idx === 1 ? 'var(--accent-cyan)' : idx === 2 ? 'var(--accent-violet)' : 'var(--text-muted)',
                        transition: 'height 0.5s ease, y 0.5s ease' 
                      }} 
                    />
                    <text x={x + 20} y="118" fill="var(--text-secondary)" fontSize="10" textAnchor="middle">
                      {chan.name}
                    </text>
                    <text x={x + 20} y={y - 6} fill="white" fontSize="10" fontWeight="600" textAnchor="middle">
                      {chan.value}%
                    </text>
                  </g>
                );
              })}
              <line x1="20" y1="102" x2="380" y2="102" stroke="var(--glass-border)" strokeWidth="1" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
