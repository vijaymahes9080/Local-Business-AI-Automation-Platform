// Initial fallback database for client offline use

export const mockInitialData = {
  settings: {
    brandName: "Acme Auto Care",
    tone: "professional",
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
    { id: "cal-1", title: "Oil Change - Sarah Connor", name: "Sarah Connor", email: "sarah@connor.com", phone: "+1 (555) 902-3921", service: "Oil Change", date: "2026-06-25", time: "11:00 AM", channel: "WhatsApp" },
    { id: "cal-2", title: "Brake Repair - Thomas Anderson", name: "Thomas Anderson", email: "neo@matrix.io", phone: "+1 (555) 000-0101", service: "Brake Repair", date: "2026-06-29", time: "10:00 AM", channel: "Voice Call" }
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
