import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  Volume2, 
  Play, 
  Sparkles, 
  Users, 
  PhoneCall, 
  CheckCircle2, 
  Activity, 
  Plus, 
  Trash2, 
  VolumeX,
  RefreshCw,
  Info
} from 'lucide-react';

interface VoiceCloneLabProps {
  db: any;
  setDb: React.Dispatch<React.SetStateAction<any>>;
  addNotification: (title: string, message: string) => void;
}

interface CampaignContact {
  id: string;
  name: string;
  phone: string;
  status: 'pending' | 'dialing' | 'connected' | 'completed' | 'failed';
  sentiment: 'neutral' | 'positive' | 'curious' | 'frustrated' | '-';
  duration: number;
  transcript: { sender: 'ai' | 'customer'; text: string }[];
}

export const VoiceCloneLab: React.FC<VoiceCloneLabProps> = ({ db, setDb, addNotification }) => {
  // Voice Persona Settings
  const [agentName, setAgentName] = useState('Sophia - AI Receptionist');
  const [selectedVoice, setSelectedVoice] = useState('en-US-Female-Premium');
  const [pitch, setPitch] = useState(1.1);
  const [speed, setSpeed] = useState(1.0);
  const [vocalTone, setVocalTone] = useState<'friendly' | 'professional' | 'energetic' | 'empathetic'>('friendly');
  const [auditionText, setAuditionText] = useState("Hello, thank you for calling Acme Auto Care! We are currently offering a brake inspection special. Would you like to schedule a slot?");
  const [isPlayingAudition, setIsPlayingAudition] = useState(false);

  // Voice Cloner States
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [cloningStatus, setCloningStatus] = useState<'idle' | 'recording' | 'recorded' | 'processing' | 'cloned'>('idle');
  const [cloningStepText, setCloningStepText] = useState('');
  const [cloningProgress, setCloningProgress] = useState(0);
  const [availableVoices, setAvailableVoices] = useState([
    { id: 'en-US-Female-Premium', name: 'Sophia (US English - Soft)', gender: 'Female', type: 'System' },
    { id: 'en-GB-Male-Standard', name: 'Oliver (UK English - Crisp)', gender: 'Male', type: 'System' },
    { id: 'en-AU-Female-Warm', name: 'Charlotte (AU English - Warm)', gender: 'Female', type: 'System' },
    { id: 'en-IN-Male-Professional', name: 'Aarav (IN English - Professional)', gender: 'Male', type: 'System' }
  ]);

  // Outbound Campaign States
  const [campaignName, setCampaignName] = useState("Brake Service Special Reminders");
  const [contacts, setContacts] = useState<CampaignContact[]>([
    { 
      id: 'c-101', 
      name: 'Sarah Connor', 
      phone: '+1 (555) 902-3921', 
      status: 'pending', 
      sentiment: '-', 
      duration: 0,
      transcript: [
        { sender: 'ai', text: "Hello Sarah, this is Sophia calling from Acme Auto Care. I see your brake warranty is expiring next week. Would you like me to book a complimentary brake check for tomorrow?" },
        { sender: 'customer', text: "Oh, hi! Yes, actually, my brakes have been squeaking. What times do you have tomorrow?" },
        { sender: 'ai', text: "We have openings tomorrow at 11:00 AM, 1:00 PM, and 3:00 PM. Which of those works best for you?" },
        { sender: 'customer', text: "Let's do 1:00 PM. That fits my schedule perfectly." },
        { sender: 'ai', text: "Excellent choice! I've booked you in for tomorrow at 1:00 PM. I'll send a text confirmation right now. Have a wonderful day!" }
      ]
    },
    { 
      id: 'c-102', 
      name: 'John Doe', 
      phone: '+1 (555) 555-0122', 
      status: 'pending', 
      sentiment: '-', 
      duration: 0,
      transcript: [
        { sender: 'ai', text: "Hello John, this is Sophia calling from Acme Auto Care. Our records show you are due for a routine tire rotation. Would you like to schedule it?" },
        { sender: 'customer', text: "Tire rotation? How much does that cost?" },
        { sender: 'ai', text: "Tire rotation is just $30, or we have a bundle with an oil change for $65. We have a slot tomorrow at 11:00 AM if you're interested." },
        { sender: 'customer', text: "Hmm, sounds reasonable. Go ahead and book the tire rotation only at 11:00 AM tomorrow." },
        { sender: 'ai', text: "Great. I have reserved 11:00 AM tomorrow for your tire rotation. You're all set! See you then." }
      ]
    },
    { 
      id: 'c-103', 
      name: 'Thomas Anderson', 
      phone: '+1 (555) 000-0101', 
      status: 'pending', 
      sentiment: '-', 
      duration: 0,
      transcript: [
        { sender: 'ai', text: "Hello, is this Thomas? This is Sophia from Acme Auto Care calling to follow up on your diagnostics quote." },
        { sender: 'customer', text: "Yeah, I'm currently busy. Can you call me back later?" },
        { sender: 'ai', text: "Of course! I will set a reminder to call you back tomorrow morning. Have a nice day!" }
      ]
    },
    { 
      id: 'c-104', 
      name: 'Alice Smith', 
      phone: '+1 (555) 123-4567', 
      status: 'pending', 
      sentiment: '-', 
      duration: 0,
      transcript: [
        { sender: 'ai', text: "Hello Alice, this is Sophia calling from Acme Auto Care. We noticed your vehicle was in for diagnostics last week. I wanted to verify if the car is running smoothly now?" },
        { sender: 'customer', text: "Hi! Yes, the car is running great after the repair. Thank you so much for checking in, I really appreciate it." },
        { sender: 'ai', text: "We are thrilled to hear that! If you ever need anything else, don't hesitate to give us a call. Goodbye!" }
      ]
    }
  ]);
  const [campaignActive, setCampaignActive] = useState(false);
  const [selectedCampaignContactId, setSelectedCampaignContactId] = useState<string | null>(null);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthRef.current = window.speechSynthesis;
    }
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  // TTS Speech Audition Function
  const speakAudition = () => {
    if (!synthRef.current) {
      addNotification("Voice Engine Error", "Speech synthesis is not supported on this browser.");
      return;
    }

    if (isPlayingAudition) {
      synthRef.current.cancel();
      setIsPlayingAudition(false);
      return;
    }

    setIsPlayingAudition(true);
    const utterance = new SpeechSynthesisUtterance(auditionText);
    utterance.pitch = pitch;
    utterance.rate = speed;

    // Map selected voice option to native web voices
    const voices = synthRef.current.getVoices();
    let selectedNativeVoice = null;
    
    if (selectedVoice.includes('GB') || selectedVoice.includes('Oliver')) {
      selectedNativeVoice = voices.find(v => v.lang.includes('GB') || v.name.includes('Great Britain') || v.name.includes('UK') || v.name.includes('Oliver'));
    } else if (selectedVoice.includes('AU') || selectedVoice.includes('Charlotte')) {
      selectedNativeVoice = voices.find(v => v.lang.includes('AU') || v.name.includes('Australia') || v.name.includes('Charlotte'));
    } else if (selectedVoice.includes('IN') || selectedVoice.includes('Aarav')) {
      selectedNativeVoice = voices.find(v => v.lang.includes('IN') || v.name.includes('India') || v.name.includes('Aarav'));
    } else if (selectedVoice.includes('Cloned')) {
      // Cloned Voice gets slightly modified pitch/rate settings to sound unique
      selectedNativeVoice = voices.find(v => v.lang.startsWith('en'));
      utterance.pitch = pitch * 0.85; // shift pitch slightly for cloned feel
      utterance.rate = speed * 0.95;
    } else {
      selectedNativeVoice = voices.find(v => v.lang.includes('US') || v.name.includes('Google') || v.name.includes('Microsoft Zira') || v.name.includes('Sophia'));
    }

    // Default fallback
    if (!selectedNativeVoice) {
      selectedNativeVoice = voices.find(v => v.lang.startsWith('en'));
    }

    if (selectedNativeVoice) {
      utterance.voice = selectedNativeVoice;
    }

    utterance.onend = () => {
      setIsPlayingAudition(false);
    };

    utterance.onerror = () => {
      setIsPlayingAudition(false);
    };

    synthRef.current.speak(utterance);
    addNotification("Playing Audition", `Auditioning voice: ${agentName} (${vocalTone})`);
  };

  // Cloner recording timer
  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingSeconds(prev => {
          if (prev >= 8) {
            clearInterval(interval);
            setIsRecording(false);
            setCloningStatus('recorded');
            addNotification("Audio Captured", "Voice sample recorded. Ready to process.");
            return 8;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => clearInterval(interval);
  }, [isRecording, addNotification]);

  const handleStartRecording = () => {
    setIsRecording(true);
    setCloningStatus('recording');
    setRecordingSeconds(0);
    addNotification("Microphone Active", "Recording your voice sample. Read the script aloud...");
  };

  const handleProcessClone = () => {
    setCloningStatus('processing');
    setCloningProgress(0);
    
    const steps = [
      { text: "Extracting acoustic fingerprints...", time: 1000 },
      { text: "Analyzing phonetic vocal harmonics...", time: 2500 },
      { text: "Training deep generative TTS network layers...", time: 4000 },
      { text: "Optimizing neural waveform matching...", time: 5500 },
      { text: "Synthesizing custom cloned voice profile...", time: 7000 },
      { text: "Successfully initialized voice clone model!", time: 8500 }
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        setCloningStepText(step.text);
        setCloningProgress(Math.min(100, Math.floor(((idx + 1) / steps.length) * 100)));
        
        if (idx === steps.length - 1) {
          setTimeout(() => {
            setCloningStatus('cloned');
            const newVoiceId = `voice-cloned-${Date.now()}`;
            const newVoiceName = `${db.settings.brandName || 'Custom'} Clone (Vijay)`;
            
            // Add cloned voice to available selection
            setAvailableVoices(prev => [
              ...prev,
              { id: newVoiceId, name: newVoiceName, gender: 'Cloned', type: 'Cloned' }
            ]);
            setSelectedVoice(newVoiceId);
            addNotification("Voice Cloned!", `Custom voice clone profile successfully deployed.`);
          }, 800);
        }
      }, step.time);
    });
  };

  // Launch Outbound Auto Dial Campaign Simulator
  const launchCampaign = () => {
    if (campaignActive) return;
    setCampaignActive(true);
    setSelectedCampaignContactId(null);
    addNotification("Campaign Launched", `Starting outbound calls for: "${campaignName}"`);

    // Reset status
    setContacts(prev => prev.map(c => ({
      ...c,
      status: 'pending',
      sentiment: '-',
      duration: 0
    })));

    let currentIndex = 0;

    const processNextCall = () => {
      if (currentIndex >= contacts.length) {
        setCampaignActive(false);
        addNotification("Campaign Complete", "All automated voice reminders have been dialed.");
        
        // Log to telemetry database
        fetch('/api/webhook/simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            source: "Voice Broadcast Engine",
            type: "campaign_completed",
            detail: `Outbound Campaign '${campaignName}' successfully finished. Calls processed: ${contacts.length}`
          })
        }).catch(() => {});
        return;
      }

      const currentContact = contacts[currentIndex];

      // 1. Dialing Phase (1.5 seconds)
      setContacts(prev => prev.map(c => 
        c.id === currentContact.id ? { ...c, status: 'dialing' } : c
      ));

      setTimeout(() => {
        // 2. Connected Phase (Active conversation simulation)
        setContacts(prev => prev.map(c => 
          c.id === currentContact.id ? { ...c, status: 'connected', sentiment: 'neutral' } : c
        ));
        
        // Automatically select the active call so user can watch it live
        setSelectedCampaignContactId(currentContact.id);

        let elapsedSeconds = 0;
        const callTimer = setInterval(() => {
          elapsedSeconds += 2;
          
          setContacts(prev => prev.map(c => {
            if (c.id === currentContact.id) {
              // Simulating changing sentiments as conversation flows
              let newSentiment: any = c.sentiment;
              if (elapsedSeconds === 4) newSentiment = 'curious';
              if (elapsedSeconds === 8) newSentiment = 'positive';
              return { 
                ...c, 
                duration: elapsedSeconds,
                sentiment: newSentiment
              };
            }
            return c;
          }));
        }, 1000);

        // 3. Talk duration (10 seconds total)
        setTimeout(() => {
          clearInterval(callTimer);
          // Complete Call
          setContacts(prev => prev.map(c => 
            c.id === currentContact.id ? { ...c, status: 'completed' } : c
          ));

          // Append calendar reservation automatically if client is John or Sarah
          if (currentContact.id === 'c-101' || currentContact.id === 'c-102') {
            const timeSlot = currentContact.id === 'c-101' ? '01:00' : '11:00';
            const serviceName = currentContact.id === 'c-101' ? 'Brake Repair' : 'Tire Rotation';
            
            setDb((prevDb: any) => {
              // Ensure calendar doesn't duplicate
              if (prevDb.calendar.some((x: any) => x.name === currentContact.name)) {
                return prevDb;
              }
              
              const newCalEvent = {
                id: `cal-campaign-${Date.now()}`,
                title: `${serviceName} - ${currentContact.name}`,
                name: currentContact.name,
                email: currentContact.name.toLowerCase().replace(" ", "") + "@example.com",
                phone: currentContact.phone,
                service: serviceName,
                date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // tomorrow
                time: timeSlot,
                channel: "Voice Broadcast"
              };

              // Add logs
              const newLog = {
                id: `log-broad-${Date.now()}`,
                source: "Voice Campaign Engine",
                type: "appointment_booked",
                detail: `Outbound call converted ${currentContact.name} for ${serviceName} slot tomorrow at ${timeSlot}`,
                timestamp: new Date().toISOString()
              };

              return {
                ...prevDb,
                calendar: [...prevDb.calendar, newCalEvent],
                logs: [newLog, ...prevDb.logs]
              };
            });
            addNotification("Booking Scheduled", `Automatically scheduled ${currentContact.name} in CRM calendar.`);
          }

          currentIndex++;
          processNextCall();
        }, 9000);

      }, 2000);
    };

    processNextCall();
  };

  // Add a new contact to dial campaign list
  const handleAddContact = () => {
    if (!newContactName || !newContactPhone) return;
    const newContact: CampaignContact = {
      id: `c-added-${Date.now()}`,
      name: newContactName,
      phone: newContactPhone,
      status: 'pending',
      sentiment: '-',
      duration: 0,
      transcript: [
        { sender: 'ai', text: `Hello ${newContactName}, this is ${agentName} calling from Acme Auto Care. We are verifying if you would like to book your maintenance slot?` },
        { sender: 'customer', text: "Yes, sure. Book me in for tomorrow at 3:00 PM." },
        { sender: 'ai', text: "All set! I've booked you in. See you tomorrow!" }
      ]
    };

    setContacts(prev => [...prev, newContact]);
    setNewContactName('');
    setNewContactPhone('');
    addNotification("Contact Added", `${newContactName} added to outbound call sheet.`);
  };

  const handleRemoveContact = (id: string) => {
    setContacts(prev => prev.filter(c => c.id !== id));
    if (selectedCampaignContactId === id) setSelectedCampaignContactId(null);
    addNotification("Contact Removed", "Removed dial recipient.");
  };

  const getSelectedContact = () => {
    return contacts.find(c => c.id === selectedCampaignContactId);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '15px' }}>
      <div className="header-section">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity className="trend-up" style={{ color: 'var(--accent-violet)' }} />
            AI Voice Agent & Campaign Studio
          </h1>
          <p className="page-subtitle">Configure AI acoustic personas, clone custom voices, and orchestrate outbound automated phone broadcasts.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '20px', flex: 1, minHeight: 0 }}>
        
        {/* Column 1: Voice Persona Designer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', color: 'white', borderBottom: '1px solid var(--glass-border)', paddingBottom: '10px' }}>
              <Volume2 size={16} style={{ color: 'var(--accent-cyan)' }} />
              Acoustic Persona Settings
            </h3>

            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '10px 0' }}>
              <div style={{ position: 'relative', width: '70px', height: '70px', borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--accent-violet)', flexShrink: 0 }}>
                <img 
                  src="/src/assets/ai_voice_avatar.png" 
                  alt="AI Avatar" 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  onError={(e) => {
                    // Fallback to initial icon if image path fails
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label className="input-label" style={{ marginBottom: '4px' }}>Agent Persona Name</label>
                <input 
                  type="text" 
                  className="input-text" 
                  value={agentName} 
                  onChange={(e) => setAgentName(e.target.value)} 
                />
              </div>
            </div>

            <div>
              <label className="input-label">Select Generative Voice Model</label>
              <select 
                className="select-input" 
                value={selectedVoice} 
                onChange={(e) => setSelectedVoice(e.target.value)}
                style={{ width: '100%' }}
              >
                {availableVoices.map(voice => (
                  <option key={voice.id} value={voice.id}>
                    {voice.name} ({voice.type})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label className="input-label">Voice Pitch Scale ({pitch}x)</label>
                <input 
                  type="range" 
                  min="0.5" 
                  max="2.0" 
                  step="0.1" 
                  value={pitch} 
                  onChange={(e) => setPitch(parseFloat(e.target.value))} 
                  style={{ width: '100%', accentColor: 'var(--accent-violet)' }}
                />
              </div>
              <div>
                <label className="input-label">Vocal Speed Rate ({speed}x)</label>
                <input 
                  type="range" 
                  min="0.5" 
                  max="2.0" 
                  step="0.1" 
                  value={speed} 
                  onChange={(e) => setSpeed(parseFloat(e.target.value))} 
                  style={{ width: '100%', accentColor: 'var(--accent-cyan)' }}
                />
              </div>
            </div>

            <div>
              <label className="input-label">Emotional Vocal Tone</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                {(['friendly', 'professional', 'energetic', 'empathetic'] as const).map(tone => (
                  <button 
                    key={tone} 
                    className={`btn ${vocalTone === tone ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setVocalTone(tone)}
                    style={{ padding: '6px 4px', fontSize: '11px', textTransform: 'capitalize' }}
                  >
                    {tone}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
              <label className="input-label">Script Audition Sandbox</label>
              <textarea 
                className="input-text" 
                style={{ flex: 1, minHeight: '60px', padding: '10px', fontSize: '12px', resize: 'none', background: 'rgba(0,0,0,0.15)' }}
                value={auditionText}
                onChange={(e) => setAuditionText(e.target.value)}
              />
              <button 
                className="btn btn-primary" 
                onClick={speakAudition}
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                {isPlayingAudition ? (
                  <>
                    <VolumeX size={16} /> Stop Audition
                  </>
                ) : (
                  <>
                    <Play size={16} /> Play Voice Audition
                  </>
                )}
              </button>
            </div>

            {isPlayingAudition && (
              <div className="wave-container" style={{ margin: '10px 0 0 0', height: '30px', gap: '3px' }}>
                <div className="wave-bar" style={{ height: '8px', animationDuration: '0.6s' }}></div>
                <div className="wave-bar" style={{ height: '14px', animationDuration: '0.7s' }}></div>
                <div className="wave-bar" style={{ height: '22px', animationDuration: '0.8s' }}></div>
                <div className="wave-bar" style={{ height: '28px', animationDuration: '0.5s' }}></div>
                <div className="wave-bar" style={{ height: '18px', animationDuration: '0.9s' }}></div>
                <div className="wave-bar" style={{ height: '12px', animationDuration: '0.7s' }}></div>
                <div className="wave-bar" style={{ height: '6px', animationDuration: '0.6s' }}></div>
              </div>
            )}
          </div>
        </div>

        {/* Column 2: Voice Clone Lab */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', color: 'white', borderBottom: '1px solid var(--glass-border)', paddingBottom: '10px' }}>
              <Mic size={16} style={{ color: 'var(--accent-violet)' }} />
              Vocal Clone Lab
            </h3>

            <div className="info-box" style={{ background: 'rgba(139, 92, 246, 0.05)', border: '1px solid rgba(139, 92, 246, 0.15)', borderRadius: '8px', padding: '10px', fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', gap: '8px' }}>
              <Info size={14} style={{ color: 'var(--accent-violet)', flexShrink: 0, marginTop: '2px' }} />
              <p>Train a custom speech model based on your unique vocal patterns. Record the phoneme sample below to construct a clone.</p>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '12px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '8px' }}>Training Script</span>
                <p style={{ fontSize: '12.5px', color: 'white', fontStyle: 'italic', lineHeight: '1.6', background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '6px', borderLeft: '3px solid var(--accent-violet)' }}>
                  "Acme AI receptionists drive local business growth through instant, responsive, and natural phone conversation."
                </p>
              </div>

              {cloningStatus === 'idle' && (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <button className="btn btn-primary" onClick={handleStartRecording} style={{ background: 'var(--accent-rose)', margin: '0 auto' }}>
                    <Mic size={16} /> Start Vocal Capture
                  </button>
                  <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>Requires browser microphone permission</span>
                </div>
              )}

              {cloningStatus === 'recording' && (
                <div style={{ textAlign: 'center', padding: '15px 0' }}>
                  <div className="voice-avatar active" style={{ width: '60px', height: '60px', margin: '0 auto 15px auto', fontSize: '18px', background: 'var(--accent-rose)', boxShadow: '0 0 15px rgba(244, 63, 94, 0.4)' }}>
                    <Mic size={20} />
                  </div>
                  <span style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--accent-rose)' }}>Recording... {recordingSeconds}/8s</span>
                  <div style={{ width: '120px', height: '3px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', margin: '8px auto 0 auto', overflow: 'hidden' }}>
                    <div style={{ width: `${(recordingSeconds / 8) * 100}%`, height: '100%', background: 'var(--accent-rose)', transition: 'width 1s linear' }}></div>
                  </div>
                </div>
              )}

              {cloningStatus === 'recorded' && (
                <div style={{ textAlign: 'center', padding: '20px 0', display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: 'var(--accent-emerald)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle2 size={16} /> Sample Recorded (8.0s)
                  </span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-secondary" onClick={handleStartRecording} style={{ fontSize: '12px' }}>
                      <RefreshCw size={12} /> Redo
                    </button>
                    <button className="btn btn-primary" onClick={handleProcessClone} style={{ background: 'var(--accent-violet)', fontSize: '12px' }}>
                      <Sparkles size={12} /> Generate Voice Clone
                    </button>
                  </div>
                </div>
              )}

              {cloningStatus === 'processing' && (
                <div style={{ padding: '20px 10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--accent-violet)', fontWeight: 500 }}>{cloningStepText || 'Processing...'}</span>
                  <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${cloningProgress}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-violet), var(--accent-cyan))', transition: 'width 0.4s ease' }}></div>
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'right' }}>{cloningProgress}% Compiled</span>
                </div>
              )}

              {cloningStatus === 'cloned' && (
                <div style={{ textAlign: 'center', padding: '20px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'var(--accent-emerald-glow)', border: '1px solid var(--accent-emerald)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-emerald)', marginBottom: '5px' }}>
                    <CheckCircle2 size={24} />
                  </div>
                  <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'white' }}>Neural Clone Deployed</h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', maxWidth: '220px' }}>Your custom cloned voice is now available as a model named <strong>"{db.settings.brandName || 'Custom'} Clone"</strong> in the settings dropdown.</p>
                  <button className="btn btn-secondary" onClick={() => setCloningStatus('idle')} style={{ fontSize: '11px', padding: '4px 10px', marginTop: '5px' }}>
                    Clone Another Voice
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Column 3: Outbound Broadcast Campaigns */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', color: 'white', borderBottom: '1px solid var(--glass-border)', paddingBottom: '10px' }}>
              <Users size={16} style={{ color: 'var(--accent-emerald)' }} />
              Auto-Dial Broadcasts
            </h3>

            <div>
              <label className="input-label">Campaign Trigger Target</label>
              <input 
                type="text" 
                className="input-text" 
                value={campaignName} 
                onChange={(e) => setCampaignName(e.target.value)}
                style={{ width: '100%' }}
                disabled={campaignActive}
              />
            </div>

            {/* Recipients Table */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '8px', background: 'rgba(0,0,0,0.1)' }}>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, display: 'block', padding: '2px' }}>Call List Sheet ({contacts.length})</span>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                {contacts.map(c => {
                  let statusColor = 'var(--text-secondary)';
                  if (c.status === 'dialing') statusColor = 'var(--accent-amber)';
                  if (c.status === 'connected') statusColor = 'var(--accent-cyan)';
                  if (c.status === 'completed') statusColor = 'var(--accent-emerald)';

                  return (
                    <div 
                      key={c.id} 
                      onClick={() => setSelectedCampaignContactId(c.id)}
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        padding: '8px', 
                        borderRadius: '6px', 
                        background: selectedCampaignContactId === c.id ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)',
                        border: selectedCampaignContactId === c.id ? '1px solid var(--accent-violet)' : '1px solid transparent',
                        cursor: 'pointer',
                        fontSize: '11px',
                        transition: 'all 0.2s'
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <span style={{ fontWeight: 600, color: 'white' }}>{c.name}</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>{c.phone}</span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ 
                          color: statusColor, 
                          fontWeight: 500, 
                          textTransform: 'capitalize',
                          fontSize: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}>
                          {c.status === 'connected' && (
                            <span style={{ width: '6px', height: '6px', background: 'var(--accent-cyan)', borderRadius: '50%', display: 'inline-block', animation: 'pulse-ring 1s infinite' }}></span>
                          )}
                          {c.status}
                        </span>

                        {c.sentiment !== '-' && (
                          <span style={{ 
                            background: 'rgba(255,255,255,0.05)', 
                            padding: '2px 6px', 
                            borderRadius: '4px',
                            fontSize: '9px',
                            color: c.sentiment === 'positive' ? 'var(--accent-emerald)' : c.sentiment === 'curious' ? 'var(--accent-cyan)' : 'var(--text-secondary)'
                          }}>
                            {c.sentiment}
                          </span>
                        )}

                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveContact(c.id);
                          }}
                          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                          disabled={campaignActive}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick add recipient */}
            <div style={{ display: 'flex', gap: '6px' }}>
              <input 
                type="text" 
                placeholder="Name" 
                className="input-text"
                style={{ fontSize: '11px', padding: '6px' }}
                value={newContactName}
                onChange={(e) => setNewContactName(e.target.value)}
                disabled={campaignActive}
              />
              <input 
                type="text" 
                placeholder="Phone" 
                className="input-text"
                style={{ fontSize: '11px', padding: '6px' }}
                value={newContactPhone}
                onChange={(e) => setNewContactPhone(e.target.value)}
                disabled={campaignActive}
              />
              <button 
                className="btn btn-secondary" 
                onClick={handleAddContact}
                style={{ padding: '6px 10px' }}
                disabled={campaignActive}
              >
                <Plus size={14} />
              </button>
            </div>

            <button 
              className="btn btn-primary" 
              onClick={launchCampaign}
              disabled={campaignActive}
              style={{ width: '100%', background: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '10px' }}
            >
              {campaignActive ? (
                <>
                  <PhoneCall size={16} className="animate-spin" style={{ animation: 'spin 2s linear infinite' }} /> Campaign Broadcasting...
                </>
              ) : (
                <>
                  <PhoneCall size={16} /> Start Dial Broadcast Campaign
                </>
              )}
            </button>
          </div>
        </div>

      </div>

      {/* Slide-in details overlay for live transcript monitoring */}
      {selectedCampaignContactId && (
        <div className="glass-panel" style={{ 
          marginTop: '10px', 
          padding: '16px', 
          border: '1px solid var(--accent-violet)', 
          background: 'rgba(10, 11, 16, 0.95)',
          boxShadow: 'var(--shadow-glow-violet)',
          animation: 'slide-in-up 0.25s ease'
        }}>
          <div className="flex-between" style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '8px', marginBottom: '10px' }}>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'white' }}>
                Outbound call logs for: {getSelectedContact()?.name}
              </h4>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                Phone: {getSelectedContact()?.phone} | Status: <span style={{ color: 'var(--accent-cyan)' }}>{getSelectedContact()?.status}</span>
              </p>
            </div>
            <button 
              className="btn btn-secondary" 
              onClick={() => setSelectedCampaignContactId(null)}
              style={{ padding: '4px 8px', fontSize: '11px' }}
            >
              Close Panel
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '20px' }}>
            {/* Transcript Area */}
            <div style={{ maxHeight: '180px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', paddingRight: '10px' }}>
              {getSelectedContact()?.status === 'pending' || getSelectedContact()?.status === 'dialing' ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '12px', fontStyle: 'italic', textAlign: 'center', padding: '20px' }}>
                  Call has not connected yet. Waiting to dial connection...
                </div>
              ) : (
                getSelectedContact()?.transcript.map((msg, index) => (
                  <div key={index} style={{ 
                    alignSelf: msg.sender === 'customer' ? 'flex-end' : 'flex-start',
                    background: msg.sender === 'customer' ? 'var(--accent-cyan-glow)' : 'rgba(255, 255, 255, 0.03)',
                    border: msg.sender === 'ai' ? '1px solid var(--glass-border)' : 'none',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    maxWidth: '85%',
                    fontSize: '11.5px'
                  }}>
                    <span style={{ display: 'block', fontSize: '8px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '3px' }}>
                      {msg.sender === 'ai' ? `${agentName} (AI Voice)` : `${getSelectedContact()?.name} (Speech)`}
                    </span>
                    <p style={{ color: 'white' }}>{msg.text}</p>
                  </div>
                ))
              )}
            </div>

            {/* Call Telemetry / Analytics */}
            <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', borderRadius: '6px', padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11px' }}>
              <span style={{ fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Active SIP Telemetry</span>
              
              <div className="flex-between">
                <span>Call Duration:</span>
                <span className="font-mono" style={{ color: 'white' }}>{getSelectedContact()?.duration} seconds</span>
              </div>
              <div className="flex-between">
                <span>Vocal Sentiment Analysis:</span>
                <span className="font-mono" style={{ 
                  color: getSelectedContact()?.sentiment === 'positive' ? 'var(--accent-emerald)' : getSelectedContact()?.sentiment === 'curious' ? 'var(--accent-cyan)' : 'var(--text-secondary)'
                }}>{getSelectedContact()?.sentiment?.toUpperCase()}</span>
              </div>
              <div className="flex-between">
                <span>Acoustic Audio Channel:</span>
                <span className="font-mono" style={{ color: 'white' }}>SIP 8kHz G.711u</span>
              </div>
              <div className="flex-between">
                <span>RTP Packet Latency:</span>
                <span className="font-mono" style={{ color: 'var(--accent-cyan)' }}>28 ms (Excellent)</span>
              </div>
              <div className="flex-between">
                <span>Voice Biometrics Score:</span>
                <span className="font-mono" style={{ color: 'var(--accent-emerald)' }}>98.2% Match</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
