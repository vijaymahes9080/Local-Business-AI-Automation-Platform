// AI Intelligence Simulation Engine

export interface IntentDetails {
  intent: string;
  confidence: number;
  entities: Record<string, string>;
}

// Simple rule-based sentiment analyzer
export const analyzeSentiment = (text: string): { score: number; label: 'positive' | 'neutral' | 'negative' } => {
  const lowerText = text.toLowerCase();
  
  const positiveWords = ['great', 'awesome', 'excellent', 'thanks', 'thank you', 'good', 'happy', 'perfect', 'love', 'yes', 'amazing'];
  const negativeWords = ['bad', 'poor', 'terrible', 'angry', 'slow', 'expensive', 'useless', 'broken', 'wrong', 'no', 'refund', 'complaint'];
  
  let score = 0;
  
  positiveWords.forEach(w => {
    if (lowerText.includes(w)) score += 0.25;
  });
  
  negativeWords.forEach(w => {
    if (lowerText.includes(w)) score -= 0.25;
  });
  
  // Bound score
  score = Math.max(-1, Math.min(1, score));
  
  let label: 'positive' | 'neutral' | 'negative' = 'neutral';
  if (score > 0.1) label = 'positive';
  else if (score < -0.1) label = 'negative';
  
  return { score, label };
};

// NLP Intent Detection simulator
export const detectIntent = (text: string): IntentDetails => {
  const lowerText = text.toLowerCase();
  
  if (lowerText.includes('book') || lowerText.includes('appointment') || lowerText.includes('schedule') || lowerText.includes('slot')) {
    let service = 'general';
    if (lowerText.includes('oil')) service = 'oil_change';
    else if (lowerText.includes('brake') || lowerText.includes('breaks')) service = 'brake_repair';
    else if (lowerText.includes('diagnose') || lowerText.includes('diagnostics')) service = 'diagnostics';
    else if (lowerText.includes('tire')) service = 'tire_rotation';
    
    return {
      intent: 'appointment_booking',
      confidence: 0.95,
      entities: { service }
    };
  }
  
  if (lowerText.includes('price') || lowerText.includes('cost') || lowerText.includes('fee') || lowerText.includes('pricing') || lowerText.includes('how much')) {
    return {
      intent: 'pricing_inquiry',
      confidence: 0.92,
      entities: {}
    };
  }
  
  if (lowerText.includes('where') || lowerText.includes('address') || lowerText.includes('location') || lowerText.includes('map') || lowerText.includes('hours') || lowerText.includes('open')) {
    return {
      intent: 'location_hours',
      confidence: 0.88,
      entities: {}
    };
  }

  if (lowerText.includes('warranty') || lowerText.includes('guarantee')) {
    return {
      intent: 'faq_warranty',
      confidence: 0.90,
      entities: {}
    };
  }

  if (lowerText.match(/\b(11:00|1:00|3:00)\b/i) && (lowerText.includes('confirm') || lowerText.includes('tomorrow') || lowerText.includes('@') || lowerText.includes('+1'))) {
    const slot = lowerText.includes('11:00') ? '11:00 AM' : lowerText.includes('1:00') ? '1:00 PM' : '3:00 PM';
    return {
      intent: 'appointment_confirm',
      confidence: 0.98,
      entities: { slot }
    };
  }

  return {
    intent: 'general_inquiry',
    confidence: 0.65,
    entities: {}
  };
};

// Offline conversational response bank
export const generateAIResponse = (text: string, brandName: string = "Acme Auto Care", tone: string = "professional"): string => {
  const intentInfo = detectIntent(text);
  
  const prefix = tone === 'friendly' ? "Hi there! 😊 " : 
                 tone === 'casual' ? "Hey! " : 
                 tone === 'energetic' ? "Hi! Awesome to hear from you! " : 
                 "Hello. ";

  switch (intentInfo.intent) {
    case 'appointment_booking':
      return `${prefix}I can certainly help you schedule that at ${brandName}. We have open slots for tomorrow at 11:00 AM, 1:00 PM, or 3:00 PM. Which time works best for you?`;
      
    case 'pricing_inquiry':
      return `${prefix}Here is a breakdown of our rates: Oil Change starts at $45, Brake Service is $120, Diagnostics is $80, and Tire Rotation is $30. Let me know if you would like to book one of these!`;
      
    case 'location_hours':
      return `${prefix}Our store is located at 123 Main St. We are open Monday through Saturday from 9:00 AM to 6:00 PM. We are closed on Sundays.`;
      
    case 'faq_warranty':
      return `${prefix}We provide a full 12-month / 12,000-mile parts and labor warranty on all mechanical service. We guarantee high-quality craftsmanship!`;
      
    case 'appointment_confirm':
      return `${prefix}Perfect! Your appointment for tomorrow at ${intentInfo.entities.slot || 'selected time'} is confirmed. We have logged this into our system. See you then!`;
      
    default:
      return `${prefix}Thanks for your message! An agent has been alerted, but in the meantime: If you need to make a booking, feel free to ask about our slots (11:00 AM, 1:00 PM, or 3:00 PM tomorrow).`;
  }
};

// Voice AI Dialogue flows
export const VOICE_DIALOGUE_TREE = {
  welcome: "Hello, thank you for calling Acme Auto Care. I am your AI receptionist. How can I help you today?",
  intents: {
    booking: {
      match: ["book", "appointment", "schedule", "oil change", "maintenance"],
      response: "Sure, I can book that for you. I have openings for tomorrow at 11 AM, 1 PM, or 3 PM. Which hour works best?",
      next: "booking_hour"
    },
    hours: {
      match: ["hours", "open", "time", "close", "days"],
      response: "We are open Monday through Saturday, from 9:00 AM to 6:00 PM. We are closed on Sunday. Can I help you book a service?",
      next: "welcome"
    },
    location: {
      match: ["where", "address", "location", "located", "street"],
      response: "We are located at 123 Main Street. Would you like me to text you a google maps link?",
      next: "location_link"
    },
    fallback: {
      response: "I'm sorry, I didn't quite catch that. Would you like to schedule an appointment or hear our hours?",
      next: "welcome"
    }
  }
};
