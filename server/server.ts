import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const DB_FILE = path.join(__dirname, 'db.json');

// Default initial data structure
const defaultData = {
  settings: {
    brandName: "Acme Auto Care",
    tone: "professional", // professional, friendly, casual, energetic
    businessHours: { start: "09:00", end: "18:00" },
    temperature: 0.7,
    autoResponseRules: [
      { id: "r1", trigger: "pricing", action: "Provide price guide" },
      { id: "r2", trigger: "location", action: "Send google maps link" }
    ],
    knowledgeBase: [
      { id: "k1", title: "Services List", content: "We offer oil change ($45), brake repair ($120), diagnostics ($80), and tire rotation ($30)." },
      { id: "k2", title: "Store Info", content: "Located at 123 Main St. Open Monday to Saturday. Sunday closed." }
    ]
  },
  workflows: [
    {
      id: "wf-1",
      name: "Auto-Appointment Lead Capture",
      enabled: true,
      nodes: [
        { id: "n1", type: "trigger", label: "Inbound Message Received", data: { channel: "WhatsApp" }, position: { x: 50, y: 150 } },
        { id: "n2", type: "condition", label: "Detect Intent: Booking", data: { intent: "appointment" }, position: { x: 300, y: 150 } },
        { id: "n3", type: "action", label: "Generate Smart Slot Options", data: { method: "AI Calendar Lookup" }, position: { x: 550, y: 80 } },
        { id: "n4", type: "action", label: "Send Text Reply + Link", data: { template: "Confirm Slot" }, position: { x: 800, y: 80 } },
        { id: "n5", type: "action", label: "Add to CRM", data: { tag: "Leads" }, position: { x: 550, y: 250 } }
      ],
      connections: [
        { from: "n1", to: "n2" },
        { from: "n2", to: "n3", label: "Yes" },
        { from: "n2", to: "n5", label: "No" },
        { from: "n3", to: "n4" }
      ]
    },
    {
      id: "wf-2",
      name: "Outbound Payment Reminder",
      enabled: false,
      nodes: [
        { id: "n10", type: "trigger", label: "Payment Due In 24h", data: { source: "CRM Invoice" }, position: { x: 50, y: 100 } },
        { id: "n11", type: "action", label: "Generate Payment Link", data: { gateway: "Stripe" }, position: { x: 300, y: 100 } },
        { id: "n12", type: "action", label: "Send Outbound SMS", data: { text: "Hi, invoice payment reminder..." }, position: { x: 550, y: 100 } }
      ],
      connections: [
        { from: "n10", to: "n11" },
        { from: "n11", to: "n12" }
      ]
    }
  ],
  conversations: [
    {
      id: "c-1",
      customerName: "Sarah Connor",
      channel: "WhatsApp",
      lastMessage: "I need to book an oil change for tomorrow.",
      timestamp: "2026-06-24T14:32:00Z",
      status: "AI Active",
      unread: false,
      messages: [
        { sender: "customer", text: "Hello, what are your services?", time: "14:30" },
        { sender: "ai", text: "Hi Sarah! We offer Oil Changes ($45), Brake Repairs ($120), Diagnostics ($80), and Tire Rotations ($30). How can I help you today?", time: "14:30" },
        { sender: "customer", text: "I need to book an oil change for tomorrow.", time: "14:32" }
      ]
    },
    {
      id: "c-2",
      customerName: "John Doe",
      channel: "Web Chat",
      lastMessage: "Do you offer warranty on brake repair?",
      timestamp: "2026-06-24T15:05:00Z",
      status: "AI Active",
      unread: false,
      messages: [
        { sender: "customer", text: "Do you offer warranty on brake repair?", time: "15:05" }
      ]
    },
    {
      id: "c-3",
      customerName: "Thomas Anderson",
      channel: "Voice Call",
      lastMessage: "Appointment booked for Monday at 10 AM",
      timestamp: "2026-06-24T12:15:00Z",
      status: "Completed",
      unread: false,
      messages: [
        { sender: "customer", text: "Hi, calling to schedule maintenance.", time: "12:13" },
        { sender: "ai", text: "Sure, I see open slots on Monday at 10:00 AM or Tuesday at 2:00 PM. Which works best?", time: "12:14" },
        { sender: "customer", text: "Monday at 10 AM please.", time: "12:14" },
        { sender: "ai", text: "Perfect, I have booked you in for Monday, June 29th at 10:00 AM. A confirmation text was sent.", time: "12:15" }
      ]
    }
  ],
  calendar: [
    { id: "cal-1", title: "Oil Change - Sarah Connor", name: "Sarah Connor", email: "sarah@connor.com", phone: "+1 (555) 902-3921", service: "Oil Change", date: "2026-06-25", time: "11:00", channel: "WhatsApp" },
    { id: "cal-2", title: "Brake Repair - Thomas Anderson", name: "Thomas Anderson", email: "neo@matrix.io", phone: "+1 (555) 000-0101", service: "Brake Repair", date: "2026-06-29", time: "10:00", channel: "Voice Call" }
  ],
  logs: [
    { id: "log-1", source: "WhatsApp Gateway", type: "webhook_received", detail: "Received webhook payload for Sarah Connor: message 'I need to book...'", timestamp: "2026-06-24T14:32:00Z" },
    { id: "log-2", source: "AI Logic Engine", type: "intent_detected", detail: "Intent detected: 'appointment_booking', Entities: {service: 'oil change'}", timestamp: "2026-06-24T14:32:01Z" },
    { id: "log-3", source: "Calendar Service", type: "slot_lookup", detail: "Checking availability for tomorrow (2026-06-25)", timestamp: "2026-06-24T14:32:01Z" },
    { id: "log-4", source: "WhatsApp Gateway", type: "message_sent", detail: "Dispatched automated response with slot options: 11:00 AM, 3:00 PM", timestamp: "2026-06-24T14:32:02Z" }
  ],
  analytics: {
    revenue: [
      { month: "Jan", sales: 2400 },
      { month: "Feb", sales: 3100 },
      { month: "Mar", sales: 4200 },
      { month: "Apr", sales: 5900 },
      { month: "May", sales: 7100 },
      { month: "Jun", sales: 9400 }
    ],
    csat: 4.8,
    accuracy: 94.5,
    channels: [
      { name: "WhatsApp", value: 45 },
      { name: "Web Chat", value: 30 },
      { name: "Voice Call", value: 15 },
      { name: "SMS / Email", value: 10 }
    ]
  }
};

// Database Read/Write Utility
const loadData = () => {
  try {
    if (fs.existsSync(DB_FILE)) {
      const dataStr = fs.readFileSync(DB_FILE, 'utf8');
      return JSON.parse(dataStr);
    }
  } catch (err) {
    console.error("Error reading db file, falling back to default.", err);
  }
  // Initialize file with defaults
  writeData(defaultData);
  return defaultData;
};

const writeData = (data: any) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error("Error writing db file.", err);
  }
};

// Read Entire DB
app.get('/api/db', (req, res) => {
  res.json(loadData());
});

// Update Entire DB or specific parts
app.post('/api/db/save', (req, res) => {
  const currentData = loadData();
  const updatedData = { ...currentData, ...req.body };
  writeData(updatedData);
  res.json({ success: true, db: updatedData });
});

// Post webhook simulation events
app.post('/api/webhook/simulate', (req, res) => {
  const { source, type, detail } = req.body;
  const currentData = loadData();
  
  const newLog = {
    id: `log-${Date.now()}`,
    source: source || "External API Simulator",
    type: type || "webhook_received",
    detail: detail || "Simulated API Triggered",
    timestamp: new Date().toISOString()
  };

  currentData.logs.unshift(newLog);
  if (currentData.logs.length > 100) currentData.logs.pop(); // limit log list size
  
  writeData(currentData);
  res.json({ success: true, log: newLog });
});

// Run AI Chat Orchestration
app.post('/api/chat', (req, res) => {
  const { customerName, message, channel, conversationId } = req.body;
  const currentData = loadData();
  
  // Find or create conversation
  let convId = conversationId;
  let conv = currentData.conversations.find((c: any) => c.id === convId);
  
  if (!conv) {
    convId = `c-${Date.now()}`;
    conv = {
      id: convId,
      customerName: customerName || "Anonymous Customer",
      channel: channel || "Web Chat",
      lastMessage: message,
      timestamp: new Date().toISOString(),
      status: "AI Active",
      unread: false,
      messages: []
    };
    currentData.conversations.unshift(conv);
  }

  // Record user message
  const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  conv.messages.push({ sender: "customer", text: message, time: nowStr });
  conv.lastMessage = message;
  conv.timestamp = new Date().toISOString();

  // Create Log Event for Receiving message
  currentData.logs.unshift({
    id: `log-${Date.now()}-in`,
    source: `${channel} Gateway`,
    type: "webhook_received",
    detail: `Incoming message from ${conv.customerName}: "${message}"`,
    timestamp: new Date().toISOString()
  });

  // Basic Intent Detection & AI response simulation
  const textLower = message.toLowerCase();
  let aiReply = "";
  let intentDetected = "general_inquiry";
  let logDetails = "";

  if (textLower.includes("book") || textLower.includes("appointment") || textLower.includes("schedule") || textLower.includes("slot")) {
    intentDetected = "appointment_booking";
    aiReply = `I can help you book an appointment! I have open slots for tomorrow: 11:00 AM, 1:00 PM, or 3:00 PM. Please tell me which slot works best, along with your email and phone number.`;
    logDetails = "Intent: booking_request. Entity extraction: None. Slot options offered.";
  } else if (textLower.includes("price") || textLower.includes("cost") || textLower.includes("fee") || textLower.includes("pricing")) {
    intentDetected = "pricing_inquiry";
    aiReply = `For standard services, we charge: Oil Change ($45), Brake Repair ($120), Diagnostics ($80), and Tire Rotation ($30). Feel free to ask if you need details on specific repairs!`;
    logDetails = "Intent: service_pricing_lookup. Retreived services menu.";
  } else if (textLower.includes("where") || textLower.includes("address") || textLower.includes("location") || textLower.includes("open")) {
    intentDetected = "location_hours";
    aiReply = `We are located at 123 Main St. We are open Monday to Saturday from 9:00 AM to 6:00 PM. Sunday we are closed!`;
    logDetails = "Intent: location_hours_lookup. Brand constants injected.";
  } else if (textLower.includes("warranty") || textLower.includes("guarantee")) {
    intentDetected = "faq_warranty";
    aiReply = `Yes, all our services come with a 12-month / 12,000-mile parts and labor warranty, whichever comes first. Your peace of mind is our priority!`;
    logDetails = "Intent: warranty_guarantee_faq. Query answered.";
  } else if (textLower.match(/\b(11:00|1:00|3:00)\b/i) && (textLower.includes("tomorrow") || textLower.includes("confirm") || textLower.includes("@") || textLower.includes("email") || textLower.includes("+1") || textLower.includes("phone"))) {
    // Treat as confirming appointment booking
    intentDetected = "appointment_confirm";
    const slot = textLower.includes("11:00") ? "11:00" : textLower.includes("1:00") ? "13:00" : "15:00";
    
    // Parse simulated details or use defaults
    const newCalEvent = {
      id: `cal-${Date.now()}`,
      title: `Service - ${conv.customerName}`,
      name: conv.customerName,
      email: conv.customerName.toLowerCase().replace(" ", "") + "@example.com",
      phone: "+1 (555) 555-0122",
      service: "General Maintenance",
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
      time: slot,
      channel: channel
    };

    currentData.calendar.push(newCalEvent);
    aiReply = `Great! I've booked your appointment for tomorrow at ${slot === "13:00" ? "1:00 PM" : slot === "15:00" ? "3:00 PM" : "11:00 AM"}. A confirmation notification has been sent via ${channel}. See you then!`;
    logDetails = `Intent: booking_confirm. Created new calendar event [${newCalEvent.id}] for tomorrow at ${slot}`;
  } else {
    aiReply = `Thanks for reaching out! Let me check that for you. Our agent is analyzing your message: "${message}". If you'd like to schedule, just ask to book a slot.`;
    logDetails = "Intent: unstructured_inquiry. Generic assistant reply generated.";
  }

  // Record AI message
  conv.messages.push({ sender: "ai", text: aiReply, time: nowStr });
  conv.lastMessage = aiReply;

  // Log intent
  currentData.logs.unshift({
    id: `log-${Date.now()}-intent`,
    source: "AI Logic Engine",
    type: "intent_detected",
    detail: `Intent: ${intentDetected}. Details: ${logDetails}`,
    timestamp: new Date().toISOString()
  });

  // Log reply dispatch
  currentData.logs.unshift({
    id: `log-${Date.now()}-out`,
    source: `${channel} Gateway`,
    type: "message_sent",
    detail: `Auto-dispatched reply on ${channel} to ${conv.customerName}`,
    timestamp: new Date().toISOString()
  });

  // Trigger automation workflow simulation
  currentData.logs.unshift({
    id: `log-${Date.now()}-workflow`,
    source: "Automation Engine",
    type: "workflow_triggered",
    detail: `Executing workflow 'Auto-Appointment Lead Capture' | Trigger: Msg Received -> Condition: Intent(${intentDetected}) -> Result: Dispatched response.`,
    timestamp: new Date().toISOString()
  });

  writeData(currentData);
  res.json({ success: true, conversation: conv, reply: aiReply, db: currentData });
});

app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
