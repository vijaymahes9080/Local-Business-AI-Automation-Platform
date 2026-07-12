import React, { useState } from 'react';
import { UserCheck, Bot, Check, Plus, Trash2, ShieldAlert } from 'lucide-react';

interface AIControlProps {
  db: any;
  setDb: React.Dispatch<React.SetStateAction<any>>;
  addNotification: (title: string, message: string) => void;
}

export const AIControlCenter: React.FC<AIControlProps> = ({ db, setDb, addNotification }) => {
  const { settings } = db;
  const [activeAgent, setActiveAgent] = useState<'sales' | 'support' | 'booking'>('booking');
  const [testQuery, setTestQuery] = useState('');
  const [testOutput, setTestOutput] = useState('');
  const [testReasoning, setTestReasoning] = useState('');
  
  // Knowledge Base creation state
  const [kbTitle, setKbTitle] = useState('');
  const [kbContent, setKbContent] = useState('');

  // Local state copy for prompt editing
  const [systemPrompts, setSystemPrompts] = useState({
    booking: "You are the Booking Agent for Acme Auto Care. Your primary goal is to help customers schedule oil changes, brake repairs, diagnostics, and tire rotations. Offer tomorrow's times: 11:00 AM, 1:00 PM, or 3:00 PM. Keep responses under two sentences.",
    sales: "You are the Sales Agent. Answer customer inquiries about pricing (oil changes $45, brakes $120) and encourage them to book a slot today. Keep tone friendly and energetic.",
    support: "You are the Support Agent. Resolve complaints, explain our 12-month mechanical warranty, and gather contact details (email and phone) for human handoff if they are unhappy."
  });

  const handleSaveSettings = () => {
    const updatedSettings = {
      ...settings,
      systemPrompts
    };
    
    setDb((prev: any) => ({
      ...prev,
      settings: updatedSettings
    }));

    addNotification("AI Settings Updated", "Active agent instructions and temperature sliders successfully saved.");
  };

  const handleAddKb = () => {
    if (!kbTitle || !kbContent) return;
    const newItem = {
      id: `k-${Date.now()}`,
      title: kbTitle,
      content: kbContent
    };
    
    setDb((prev: any) => ({
      ...prev,
      settings: {
        ...prev.settings,
        knowledgeBase: [...prev.settings.knowledgeBase, newItem]
      }
    }));

    setKbTitle('');
    setKbContent('');
    addNotification("RAG Document Indexed", `Successfully tokenized and stored: "${kbTitle}"`);
  };

  const handleDeleteKb = (id: string) => {
    setDb((prev: any) => ({
      ...prev,
      settings: {
        ...prev.settings,
        knowledgeBase: prev.settings.knowledgeBase.filter((k: any) => k.id !== id)
      }
    }));
    addNotification("Document Deleted", "Knowledge base index cleared for this source.");
  };

  const runTestPrompt = () => {
    if (!testQuery) return;
    
    // Simulate LLM processing
    const qLower = testQuery.toLowerCase();
    const activePrompt = systemPrompts[activeAgent];
    
    let answer = "";
    let reasoning = `[Prompt Analysis]\nPersona: ${activeAgent.toUpperCase()}\nPrompt Length: ${activePrompt.length} chars\nTemperature: ${settings.temperature}\n\n[RAG Retrieval]\nChecking knowledge database...\nFound matches: `;

    // Simple keyword retrieve
    const matchedKb = settings.knowledgeBase.find((k: any) => 
      qLower.split(' ').some((word: string) => word.length > 3 && k.content.toLowerCase().includes(word))
    );

    if (matchedKb) {
      reasoning += `"${matchedKb.title}" (Relevance: 0.94)\nInjected Context: "${matchedKb.content}"\n\n`;
    } else {
      reasoning += `None. Falling back to base agent system prompt.\n\n`;
    }

    if (activeAgent === 'booking') {
      if (qLower.includes('book') || qLower.includes('schedule') || qLower.includes('slot')) {
        answer = "I can book that. I have slot availability tomorrow at 11:00 AM, 1:00 PM, or 3:00 PM. Please state which time and give your phone/email.";
      } else {
        answer = "Hello, I am the scheduling assistant for Acme. Would you like to check tomorrow's open booking times?";
      }
    } else if (activeAgent === 'sales') {
      if (qLower.includes('price') || qLower.includes('how much')) {
        answer = "We have great rates! Standard oil changes are $45, brake repairs are $120. We can get you set up with a slot right now!";
      } else {
        answer = "Thanks for asking! We offer premium quality care and parts. Let me know what service you're looking for!";
      }
    } else { // support
      if (qLower.includes('warranty') || qLower.includes('guarantee')) {
        answer = "Acme offers a 12-month or 12,000-mile parts and labor warranty on all mechanical work. Rest assured your car is in safe hands.";
      } else {
        answer = "I understand you have some questions. Please provide your email and phone so I can escalate this case to a human service advisor.";
      }
    }

    reasoning += `[LLM Inference]\nTokens: 142 prompt / 58 completion\nGenerative output matching tone '${settings.tone}' completed.`;

    setTestOutput(answer);
    setTestReasoning(reasoning);
  };

  return (
    <div>
      <div className="header-section">
        <div>
          <h1 className="page-title">AI Agent Control Center</h1>
          <p className="page-subtitle">Configure agent personas, fine-tune temperature sliders, and manage index files.</p>
        </div>
        <button className="btn btn-primary" onClick={handleSaveSettings}>
          <Check size={16} /> Save Configurations
        </button>
      </div>

      <div className="grid-cols-3" style={{ gridTemplateColumns: '2fr 1.2fr' }}>
        {/* Prompt Configuration form */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '15px' }}>
            <button 
              className={`btn ${activeAgent === 'booking' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveAgent('booking')}
            >
              <Bot size={16} /> Booking Agent
            </button>
            <button 
              className={`btn ${activeAgent === 'sales' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveAgent('sales')}
            >
              <UserCheck size={16} /> Sales Agent
            </button>
            <button 
              className={`btn ${activeAgent === 'support' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveAgent('support')}
            >
              <ShieldAlert size={16} /> Support Agent
            </button>
          </div>

          <div className="config-group">
            <label className="config-label">System Persona Prompt ({activeAgent.toUpperCase()})</label>
            <p className="config-desc">Defines the underlying system instructions that govern the LLM behavior, boundaries, and reply rules.</p>
            <textarea 
              className="textarea-input"
              value={systemPrompts[activeAgent]}
              onChange={(e) => setSystemPrompts({...systemPrompts, [activeAgent]: e.target.value})}
            />
          </div>

          <div className="grid-cols-2" style={{ marginBottom: 0 }}>
            <div className="config-group">
              <label className="config-label">Model Engine</label>
              <select 
                className="select-input"
                value={settings.model || 'llama3'}
                onChange={(e) => setDb({...db, settings: {...settings, model: e.target.value}})}
              >
                <option value="llama3">Ollama / Llama 3 (Local Open-Source)</option>
                <option value="gemini-flash">Gemini 1.5 Flash (Free Tier)</option>
                <option value="gpt-4o">GPT-4o (Cloud API)</option>
              </select>
            </div>

            <div className="config-group">
              <label className="config-label">Conversational Tone</label>
              <select 
                className="select-input"
                value={settings.tone}
                onChange={(e) => setDb({...db, settings: {...settings, tone: e.target.value}})}
              >
                <option value="professional">Professional / Direct</option>
                <option value="friendly">Friendly / Empathetic</option>
                <option value="casual">Casual / Conversational</option>
                <option value="energetic">Energetic / Action-oriented</option>
              </select>
            </div>
          </div>

          <div className="config-group">
            <label className="config-label">Temperature: {settings.temperature}</label>
            <p className="config-desc">Lower values make responses more deterministic; higher values make them more creative.</p>
            <div className="slider-container">
              <span>Deterministic</span>
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.1" 
                className="range-slider" 
                value={settings.temperature}
                onChange={(e) => setDb({...db, settings: {...settings, temperature: parseFloat(e.target.value)}})}
              />
              <span>Creative</span>
            </div>
          </div>
        </div>

        {/* RAG Knowledge Base */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>RAG Knowledge Base</h3>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>Provide document context that will be injected into prompts for vector matching.</p>
          
          <div style={{ flex: 1, overflowY: 'auto', marginBottom: '20px' }} className="kb-list">
            {settings.knowledgeBase.map((kb: any) => (
              <div key={kb.id} className="kb-card">
                <div>
                  <div className="kb-title">{kb.title}</div>
                  <div className="kb-snippet">{kb.content}</div>
                </div>
                <button 
                  style={{ background: 'transparent', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer', padding: '2px' }}
                  onClick={() => handleDeleteKb(kb.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid var(--glass-border)', paddingTop: '15px' }}>
            <h4 style={{ fontSize: '13px', fontWeight: 600 }}>Index New Document</h4>
            <input 
              type="text" 
              className="input-text" 
              placeholder="Document Title (e.g. Refund Policy)" 
              style={{ padding: '8px 12px', fontSize: '13px' }}
              value={kbTitle}
              onChange={(e) => setKbTitle(e.target.value)}
            />
            <textarea 
              className="textarea-input" 
              placeholder="Write facts or details for the AI to retrieve..." 
              style={{ minHeight: '60px', padding: '8px 12px', fontSize: '13px' }}
              value={kbContent}
              onChange={(e) => setKbContent(e.target.value)}
            />
            <button className="btn btn-secondary w-full" onClick={handleAddKb} style={{ fontSize: '13px', padding: '8px' }}>
              <Plus size={14} /> Index Document
            </button>
          </div>
        </div>
      </div>

      {/* Interactive LLM Playground Sandbox */}
      <div className="glass-panel" style={{ marginTop: '20px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>AI Prompt Playground</h3>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>Quick-test the selected agent configuration using simple inputs.</p>
        
        <div style={{ display: 'flex', gap: '16px' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input 
              type="text" 
              className="input-text" 
              placeholder={`Ask the ${activeAgent} agent something... (e.g., 'What is the price of an oil change?')`}
              value={testQuery}
              onChange={(e) => setTestQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && runTestPrompt()}
            />
            <button className="btn btn-primary" onClick={runTestPrompt}>
              Run Inference
            </button>
            {testOutput && (
              <div style={{ padding: '14px', background: 'var(--bg-tertiary)', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                <span style={{ fontSize: '11px', color: 'var(--accent-emerald)', fontWeight: 600, textTransform: 'uppercase' }}>AI Completion</span>
                <p style={{ fontSize: '14px', marginTop: '6px', color: 'white' }}>{testOutput}</p>
              </div>
            )}
          </div>
          
          <div style={{ width: '320px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Execution Trace / RAG logs</span>
            <div 
              style={{ 
                marginTop: '6px', 
                height: '130px', 
                background: 'black', 
                fontFamily: 'var(--font-mono)', 
                fontSize: '11px', 
                color: 'var(--accent-cyan)', 
                padding: '10px', 
                borderRadius: '8px', 
                overflowY: 'auto',
                whiteSpace: 'pre-wrap'
              }}
            >
              {testReasoning || "Awaiting query dispatch..."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
