const QUICK_LINKS = {
  cabs: "/cabs",
  drivers: "/call-driver",
  buses: "/buses",
  tirupati: "/chennai/outstation/chennai-to-tirupati",
  tours: "/tour-packages",
  booking: "/cabs",
  testimonials: "/testimonials",
  locations: "/contact",
  cancellation: "/cancellation-policy"
};

function pick(text, patterns) {
  const t = String(text || "").toLowerCase();
  return patterns.some((p) => (typeof p === "string" ? t.includes(p) : p.test(t)));
}

function lastAssistantText(history) {
  const last = [...history].reverse().find((m) => m.role === "assistant");
  return String(last?.content || last?.reply || "");
}

/** Rule-based travel assistant replies (Cabzii scope). */
export function generateChatReply(message, { name = "there", history = [] } = {}) {
  const text = String(message || "").trim();
  if (!text) {
    return {
      reply: "Please type your question — I can help with cabs, fares, airport transfers, and bookings."
    };
  }

  const firstName = String(name || "there").split(/\s+/)[0];

  if (pick(text, ["hi", "hello", "hey", "good morning", "good evening", "namaste"])) {
    return {
      reply: `Hi ${firstName}! 👋 I'm Zii, your Cabzii travel assistant. Ask me about cab booking, airport taxis, outstation trips, acting drivers, or bus tickets.`,
      suggestions: ["Book a cab", "Airport taxi fare", "Outstation routes", "Talk to support"]
    };
  }

  if (pick(text, ["airport", "flight", "terminal", "maa", "chennai airport"])) {
    return {
      reply:
        "Cabzii airport taxi in Chennai — sedan, Innova and SUV. Share your terminal and landing time for a quote.",
      suggestions: ["Book airport cab", "Fare estimate", "Talk to support"]
    };
  }

  if (pick(text, ["outstation", "one way", "oneway", "intercity", "highway"])) {
    return {
      reply:
        "Outstation cabs include one-way and round-trip options with transparent per-km pricing. Popular routes: Chennai ↔ Bangalore, Pondicherry, Tirupati, Coimbatore.",
      suggestions: ["Chennai to Bangalore", "Book outstation cab", "Round trip fare"]
    };
  }

  if (pick(text, ["bangalore", "bengaluru", "blr"])) {
    return {
      reply: "Chennai to Bangalore is one of our most booked routes. Sedan and Innova options with upfront fares — no hidden charges.",
      suggestions: ["Book Chennai–Bangalore", "SUV fare", "One-way cab"]
    };
  }

  if (pick(text, ["pondicherry", "puducherry", "pondy"])) {
    return {
      reply: "Chennai to Pondicherry cabs are available daily. Enjoy a comfortable coastal drive with professional drivers.",
      suggestions: ["Book Pondicherry cab", "Day trip package"]
    };
  }

  if (pick(text, ["tirupati", "temple"])) {
    return {
      reply: "We arrange Chennai to Tirupati cabs for darshan trips — early morning pickups and flexible return options.",
      suggestions: ["Book Tirupati cab", "Round trip"]
    };
  }

  if (pick(text, ["driver", "acting", "chauffeur", "hire driver"])) {
    return {
      reply: `Need a professional driver for your own car? Book a Cabzii Call Driver service — local, outstation, airport, monthly, corporate or valet. We assign a driver after you book.\n\n👉 Book: ${QUICK_LINKS.drivers}`,
      suggestions: ["Call driver Chennai", "Outstation driver"]
    };
  }

  if (pick(text, ["bus", "sleeper", "seater"])) {
    return {
      reply: `Book intercity bus tickets on Cabzii — AC seater and sleeper from Chennai and South India. Pick seats and boarding, then confirm.\n\n👉 ${QUICK_LINKS.buses}`,
      suggestions: ["Book a bus", "Book a cab"]
    };
  }

  if (pick(text, ["holiday package", "holiday tour", "honeymoon", "tour package"])) {
    return {
      reply: `Cabzii books a cab and driver for round trips from Chennai — Ooty, Kodaikanal, Tirupati and more. Hotels and tickets are not included.\n\n👉 ${QUICK_LINKS.tours}`,
      suggestions: ["Chennai to Ooty cab", "Chennai to Tirupati"]
    };
  }

  if (pick(text, ["fare", "price", "cost", "charge", "how much", "rate", "₹", "rupee"])) {
    return {
      reply:
        "Fares depend on route, vehicle type (Sedan / Innova / SUV), and trip type (local, airport, outstation). Cabzii shows upfront pricing before you confirm — enter your route on the search page for an instant estimate.",
      suggestions: ["Get fare estimate", "Book a cab", "Sedan vs Innova"]
    };
  }

  if (pick(text, ["sedan", "innova", "suv", "ertiga", "vehicle", "car type"])) {
    return {
      reply:
        "Sedan — budget-friendly for 4 passengers.\nInnova / Ertiga — extra space for families.\nSUV — premium comfort for long outstation trips.\n\nTell me your route and passenger count for a recommendation."
    };
  }

  if (pick(text, ["otp", "secure", "verification", "login"])) {
    return {
      reply:
        "Every Cabzii booking is OTP-secured. You'll receive a one-time password on your mobile to confirm the trip — this keeps your booking safe and verified."
    };
  }

  if (pick(text, ["cancel", "refund", "cancellation"])) {
    return {
      reply: `Cancellation terms depend on how close you are to pickup time. See ${QUICK_LINKS.cancellation} or ask support for your specific booking.`,
      suggestions: ["Talk to support", "Book a cab"]
    };
  }

  if (pick(text, ["pay", "payment", "upi", "cash", "online"])) {
    return {
      reply:
        "Cabzii supports flexible payment options as shown at checkout — pay online or as agreed with your assigned vendor. Fares are shared upfront before confirmation."
    };
  }

  if (pick(text, ["support", "help", "call", "phone", "whatsapp", "contact", "human", "agent"])) {
    return {
      reply: `Use the Call or WhatsApp buttons on the site, or visit ${QUICK_LINKS.locations} for local contact details.`,
      suggestions: ["Book a cab", "Airport taxi"]
    };
  }

  if (pick(text, ["review", "rating", "trust", "verified"])) {
    return {
      reply: `Cabzii shows fares before you confirm and assigns a cab or acting driver after booking.\n\n👉 Read customer reviews: ${QUICK_LINKS.testimonials}`
    };
  }

  if (pick(text, ["thank", "thanks", "ok", "okay", "great"])) {
    return {
      reply: `Happy to help, ${firstName}! Anything else about cabs, routes, or bookings?`,
      suggestions: ["Book a cab", "Another route", "Talk to support"]
    };
  }

  if (pick(text, ["book", "booking", "reserve", "cab", "taxi", "ride"])) {
    return {
      reply: `You can book instantly on Cabzii — choose pickup, drop, date & vehicle type. Upfront fares with OTP-secure confirmation.\n\n👉 Start here: ${QUICK_LINKS.cabs}`,
      suggestions: ["Chennai to Bangalore", "Airport pickup", "Acting driver"]
    };
  }

  if (lastAssistantText(history).includes("route") && text.length > 3) {
    return {
      reply: `Got it — for "${text}", head to Cabzii search, enter pickup & drop, and you'll see live vehicle options with upfront fares.\n\n👉 ${QUICK_LINKS.cabs}`,
      suggestions: ["Airport taxi", "Talk to support"]
    };
  }

  return {
    reply: `I'm here to help with Cabzii bookings — cabs, airport transfers, outstation trips, acting drivers and bus tickets. Try asking about a route, fare, or how to book.\n\nOr start booking: ${QUICK_LINKS.cabs}`,
    suggestions: ["Book a cab", "Airport taxi", "Outstation fare", "Talk to support"]
  };
}
