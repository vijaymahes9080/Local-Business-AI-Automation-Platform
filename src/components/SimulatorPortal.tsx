import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Phone, Send, PhoneCall, PhoneOff, Mic, Volume2 } from 'lucide-react';
import { generateAIResponse, analyzeSentiment, detectIntent } from '../utils/aiSimulator';

interface SimulatorProps {
  db: any;
  setDb: React.Dispatch<React.SetStateAction<any>>;
  addNotification: (title: string, message: string) => void;
}

export const SimulatorPortal: React.FC<SimulatorProps> = ({ db, setDb, addNotification }) => {
  const { settings, conversations } = db;
  const [activeChannel, setActiveChannel] = useState<'whatsapp' | 'web' | 'voice'>('whatsapp');
  
  // Chat input states
  const [chatMessage, setChatMessage] = useState('');
  
  // Call simulation states
  const [callState, setCallState] = useState<'idle' | 'calling' | 'connected'>('idle');
  const [callTranscript, setCallTranscript] = useState<{ sender: 'customer' | 'ai'; text: string }[]>([]);
  const [callInput, setCallInput] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Retrieve current active simulator conversation
  const getActiveConversation = () => {
    const channelName = activeChannel === 'whatsapp' ? 'WhatsApp' : 'Web Chat';
    return conversations.find((c: any) => c.channel === channelName) || conversations[0];
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversations, callTranscript, activeChannel]);

  // Dispatch message to Express server API (or fallback to local simulator if server offline)
  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    const activeConv = getActiveConversation();
    const payload = {
      customerName: activeConv.customerName,
      message: text,
      channel: activeChannel === 'whatsapp' ? 'WhatsApp' : 'Web Chat',
      conversationId: activeConv.id
    };

    // Client-side visual append (optimistic update)
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const localUpdatedMessages = [
      ...activeConv.messages,
      { sender: "customer", text, time: nowTime }
    ];

    setDb((prev: any) => ({
      ...prev,
      conversations: prev.conversations.map((c: any) => 
        c.id === activeConv.id ? { ...c, messages: localUpdatedMessages, lastMessage: text } : c
      )
    }));

    setChatMessage('');

    try {
      // Attempt API dispatch
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (data.success) {
        setDb(data.db);
        // Show push notification
        addNotification(`New AI Reply (${payload.channel})`, data.reply);
        return;
      }
    } catch (err) {
      console.log("Express server offline, running fallback client-side simulation.");
    }

    // Fallback: Client-side logic execution
    setTimeout(() => {
      const replyText = generateAIResponse(text, settings.brandName, settings.tone);
      const sentiment = analyzeSentiment(text);
      const intentInfo = detectIntent(text);
      
      const newMessages = [
        ...localUpdatedMessages,
        { sender: "ai", text: replyText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ];

      setDb((prev: any) => {
        // Build mock calendar event if booking confirms
        const updatedCalendar = [...prev.calendar];
        if (intentInfo.intent === 'appointment_confirm') {
          updatedCalendar.push({
            id: `cal-${Date.now()}`,
            title: `Service - ${activeConv.customerName}`,
            name: activeConv.customerName,
            email: activeConv.customerName.toLowerCase().replace(" ", "") + "@example.com",
            phone: "+1 (555) 555-0122",
            service: intentInfo.entities.service || "General Maintenance",
            date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            time: intentInfo.entities.slot || "1:00 PM",
            channel: payload.channel
          });
        }

        // Build mock log
        const updatedLogs = [
          {
            id: `log-${Date.now()}-out`,
            source: `${payload.channel} Gateway`,
            type: "message_sent",
            detail: `Client-fallback reply to ${activeConv.customerName}: "${replyText}"`,
            timestamp: new Date().toISOString()
          },
          {
            id: `log-${Date.now()}-nlp`,
            source: "AI Logic Engine",
            type: "intent_detected",
            detail: `Intent detected: ${intentInfo.intent} (Confidence: ${intentInfo.confidence}). Sentiment: ${sentiment.label}`,
            timestamp: new Date().toISOString()
          },
          ...prev.logs
        ];

        return {
          ...prev,
          conversations: prev.conversations.map((c: any) => 
            c.id === activeConv.id ? { ...c, messages: newMessages, lastMessage: replyText } : c
          ),
          calendar: updatedCalendar,
          logs: updatedLogs
        };
      });

      addNotification(`AI Reply (${payload.channel})`, replyText);
    }, 1000);
  };

  // Text-To-Speech browser synthesis helper
  const speakVoiceReply = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      // Try to find a nice female/receptionist voice if possible
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find(v => v.name.includes('Google') || v.name.includes('Natural') || v.lang.startsWith('en'));
      if (preferred) utterance.voice = preferred;
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Call handling simulation
  const handleStartCall = () => {
    setCallState('calling');
    setCallTranscript([]);
    
    setTimeout(() => {
      setCallState('connected');
      const welcomeMsg = `Thank you for calling ${settings.brandName}. I am your automated AI receptionist. How can I help you book or check hours today?`;
      setCallTranscript([{ sender: 'ai', text: welcomeMsg }]);
      speakVoiceReply(welcomeMsg);

      // Log voice connection event
      setDb((prev: any) => ({
        ...prev,
        logs: [
          {
            id: `log-${Date.now()}-voice`,
            source: "Voice Gateway",
            type: "webhook_received",
            detail: "Voice SIP Call connected. Active speech recognition channel initiated.",
            timestamp: new Date().toISOString()
          },
          ...prev.logs
        ]
      }));
    }, 1500);
  };

  const handleEndCall = () => {
    setCallState('idle');
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    addNotification("Voice Call Completed", "SIP connection severed. Dialogue logs written to CRM database.");
  };

  const submitVoiceMessage = () => {
    if (!callInput.trim()) return;

    const text = callInput;
    const currentTranscript = [...callTranscript, { sender: 'customer', text } as any];
    setCallTranscript(currentTranscript);
    setCallInput('');

    // Process intelligence query
    setTimeout(() => {
      const intentInfo = detectIntent(text);
      const replyText = generateAIResponse(text, settings.brandName, settings.tone);
      
      setCallTranscript(prev => [...prev, { sender: 'ai', text: replyText }]);
      speakVoiceReply(replyText);

      // Log to telemetry
      setDb((prev: any) => {
        const updatedLogs = [
          {
            id: `log-${Date.now()}-speech`,
            source: "Voice Gateway",
            type: "intent_detected",
            detail: `Speech Recognized: "${text}". Translated intent: ${intentInfo.intent}. Speak synthesis: "${replyText}"`,
            timestamp: new Date().toISOString()
          },
          ...prev.logs
        ];

        // Create booking if appropriate
        const updatedCalendar = [...prev.calendar];
        if (intentInfo.intent === 'appointment_confirm') {
          updatedCalendar.push({
            id: `cal-${Date.now()}`,
            title: `Voice Book - Call Customer`,
            name: "Voice Simulator Customer",
            email: "voice@example.com",
            phone: "+1 (555) 777-0199",
            service: "Maintenance Diagnostics",
            date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            time: intentInfo.entities.slot || "11:00 AM",
            channel: "Voice Call"
          });
        }

        return { ...prev, logs: updatedLogs, calendar: updatedCalendar };
      });
    }, 1200);
  };

  return (
    <div>
      <div className="header-section">
        <div>
          <h1 className="page-title">Simulator Portal</h1>
          <p className="page-subtitle">Test and review AI conversions across digital chat and real-time Voice receptionist.</p>
        </div>
      </div>

      <div className="simulator-layout">
        {/* Left Side Options Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>Channels</h4>
            <button 
              className={`menu-item w-full ${activeChannel === 'whatsapp' ? 'active' : ''}`}
              onClick={() => setActiveChannel('whatsapp')}
            >
              <MessageSquare size={16} /> WhatsApp Sim
            </button>
            <button 
              className={`menu-item w-full ${activeChannel === 'web' ? 'active' : ''}`}
              onClick={() => setActiveChannel('web')}
            >
              <MessageSquare size={16} /> Website Chat Widget
            </button>
            <button 
              className={`menu-item w-full ${activeChannel === 'voice' ? 'active' : ''}`}
              onClick={() => setActiveChannel('voice')}
            >
              <Phone size={16} /> Voice AI Assistant
            </button>
          </div>

          {activeChannel !== 'voice' && (
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h4 style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>FAQ Testing Shortcuts</h4>
              <button className="btn btn-secondary w-full" style={{ fontSize: '12px', textAlign: 'left', display: 'block' }} onClick={() => sendMessage("I need to book an oil change tomorrow")}>
                "I want to book tomorrow"
              </button>
              <button className="btn btn-secondary w-full" style={{ fontSize: '12px', textAlign: 'left', display: 'block' }} onClick={() => sendMessage("What are your prices?")}>
                "What are your prices?"
              </button>
              <button className="btn btn-secondary w-full" style={{ fontSize: '12px', textAlign: 'left', display: 'block' }} onClick={() => sendMessage("Confirming 11:00 slot, email test@gmail.com")}>
                "Confirming 11:00 slot"
              </button>
            </div>
          )}
        </div>

        {/* Right side Chat window / Dial Console */}
        <div style={{ height: '100%' }}>
          {activeChannel === 'whatsapp' && (
            <div className="sim-container whatsapp-sim">
              <div className="sim-header">
                <div className="sim-avatar">S</div>
                <div>
                  <div className="sim-title" style={{ color: '#e9edef' }}>Sarah Connor (WhatsApp User)</div>
                  <div className="sim-status" style={{ color: '#8696a0' }}>Online</div>
                </div>
              </div>
              
              <div className="sim-body">
                {getActiveConversation().messages.map((m: any, idx: number) => (
                  <div key={idx} className={`sim-message ${m.sender}`}>
                    <p>{m.text}</p>
                    <span className="msg-time">{m.time}</span>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="sim-input-area" style={{ background: '#1f2c34', borderTop: 'none' }}>
                <input 
                  type="text" 
                  className="input-text" 
                  placeholder="Type WhatsApp message..." 
                  style={{ background: '#2a3942', border: 'none', color: '#e9edef' }}
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage(chatMessage)}
                />
                <button className="btn btn-primary" onClick={() => sendMessage(chatMessage)} style={{ background: '#00a884' }}>
                  <Send size={16} />
                </button>
              </div>
            </div>
          )}

          {activeChannel === 'web' && (
            <div className="sim-container">
              <div className="sim-header">
                <div className="sim-avatar" style={{ color: 'white' }}>W</div>
                <div>
                  <div className="sim-title">Web Chatbot Widget</div>
                  <div className="sim-status">AI Receptionist Active</div>
                </div>
              </div>
              
              <div className="sim-body">
                {getActiveConversation().messages.map((m: any, idx: number) => (
                  <div key={idx} className={`sim-message ${m.sender}`}>
                    <p>{m.text}</p>
                    <span className="msg-time">{m.time}</span>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="sim-input-area">
                <input 
                  type="text" 
                  className="input-text" 
                  placeholder="Ask a question..." 
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage(chatMessage)}
                />
                <button className="btn btn-primary" onClick={() => sendMessage(chatMessage)}>
                  <Send size={16} />
                </button>
              </div>
            </div>
          )}

          {activeChannel === 'voice' && (
            <div className="glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              {callState === 'idle' && (
                <div className="voice-call-sim">
                  <div className="voice-avatar">
                    <PhoneCall size={32} style={{ color: 'white' }} />
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>Voice AI Receptionist Call System</h3>
                  <p className="voice-status">Test real-time conversation. The system listens to input speech transcripts, interprets intent, and synthesizes audio replies.</p>
                  <button className="btn btn-primary" onClick={handleStartCall} style={{ background: 'var(--accent-emerald)', padding: '12px 24px' }}>
                    <PhoneCall size={16} /> Dial Receptionist (Inbound)
                  </button>
                </div>
              )}

              {callState === 'calling' && (
                <div className="voice-call-sim">
                  <div className="voice-avatar active">
                    <PhoneCall size={32} style={{ color: 'white' }} />
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>Ringing...</h3>
                  <p className="voice-status">SIP Trunking to server on port 5000...</p>
                  <button className="btn btn-primary" onClick={handleEndCall} style={{ background: 'var(--accent-rose)' }}>
                    <PhoneOff size={16} /> Cancel Call
                  </button>
                </div>
              )}

              {callState === 'connected' && (
                <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px', height: '100%' }}>
                  {/* Left Call Transcript */}
                  <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                    <div className="flex-between mb-16" style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Volume2 size={16} className="trend-up" />
                        <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent-emerald)' }}>Call Connected</span>
                      </div>
                      <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px', background: 'var(--accent-rose-glow)', color: 'var(--accent-rose)', borderColor: 'transparent' }} onClick={handleEndCall}>
                        <PhoneOff size={12} /> End Call
                      </button>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingRight: '10px' }}>
                      {callTranscript.map((t, idx) => (
                        <div key={idx} style={{ 
                          alignSelf: t.sender === 'customer' ? 'flex-end' : 'flex-start',
                          background: t.sender === 'customer' ? 'var(--accent-cyan-glow)' : 'rgba(255,255,255,0.03)',
                          padding: '10px 14px',
                          borderRadius: '8px',
                          maxWidth: '85%',
                          border: t.sender === 'ai' ? '1px solid var(--glass-border)' : 'none',
                          fontSize: '13px'
                        }}>
                          <span style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px' }}>
                            {t.sender === 'customer' ? 'Customer Speech (STT)' : 'AI Receptionist Voice'}
                          </span>
                          <p style={{ color: 'white' }}>{t.text}</p>
                        </div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>

                    <div style={{ display: 'flex', gap: '8px', marginTop: '15px' }}>
                      <input 
                        type="text" 
                        className="input-text" 
                        placeholder="Say something to the AI Receptionist..." 
                        value={callInput}
                        onChange={(e) => setCallInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && submitVoiceMessage()}
                      />
                      <button className="btn btn-primary" onClick={submitVoiceMessage}>
                        Speak <Mic size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Right Audio Visualizer Wave */}
                  <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.1)' }}>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '20px' }}>Audio Amplitude Spectrum</span>
                    <div className="wave-container">
                      <div className="wave-bar"></div>
                      <div className="wave-bar"></div>
                      <div className="wave-bar"></div>
                      <div className="wave-bar"></div>
                      <div className="wave-bar"></div>
                      <div className="wave-bar"></div>
                      <div className="wave-bar"></div>
                      <div className="wave-bar"></div>
                    </div>
                    <div style={{ textAlign: 'center', fontSize: '12px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Vocal state: </span>
                      <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>Listening...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
