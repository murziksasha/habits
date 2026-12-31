/**
 * Structured English voice/text role-play dialogue scenarios (CEFR A1–C1).
 * Works both with browser SpeechRecognition/speechSynthesis and typed text fallback.
 */

export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1";

export const CEFR_LEVELS: readonly CefrLevel[] = ["A1", "A2", "B1", "B2", "C1"] as const;

export type VoiceDialogueScenario = {
  id: string;
  cefr: CefrLevel;
  titleUk: string;
  titleEn: string;
  situationUk: string;
  situationEn: string;
  userRole: string;
  partnerRole: string;
  openingLine: string;
  targetPhrases: string[];
  fallbackReplies: string[];
};

export const VOICE_DIALOGUE_SCENARIOS: readonly VoiceDialogueScenario[] = [
  // A1 (3)
  {
    id: "cafe-order",
    cefr: "A1",
    titleUk: "Замовлення в кав'ярні",
    titleEn: "Ordering at a Café",
    situationUk: "Ти замовляєш каву та випічку в лондонській кав'ярні.",
    situationEn: "You are ordering coffee and a pastry at a café in London.",
    userRole: "Customer",
    partnerRole: "Barista",
    openingLine: "Good morning! What can I get for you today?",
    targetPhrases: ["I would like", "please", "to go", "how much"],
    fallbackReplies: [
      "Sure thing! Would you like that to have here or to go?",
      "Great choice! Anything else — perhaps a croissant or a muffin?",
      "That will be £4.50 altogether. You can tap your card right here!",
    ],
  },
  {
    id: "self-intro",
    cefr: "A1",
    titleUk: "Знайомство на курсах",
    titleEn: "Meeting a New Classmate",
    situationUk: "Перший день на курсах англійської: представся, скажи звідки ти і чим займаєшся.",
    situationEn: "First day of English class: introduce yourself, where you are from, and what you do.",
    userRole: "New Student",
    partnerRole: "Classmate",
    openingLine: "Hi! I'm Alex. Is this your first day in this class too?",
    targetPhrases: ["my name is", "I am from", "nice to meet you", "I work"],
    fallbackReplies: [
      "Nice to meet you! Where are you from?",
      "That sounds great! What do you do for work or study?",
      "Awesome, I hope we can practice English together this week!",
    ],
  },
  {
    id: "asking-directions",
    cefr: "A1",
    titleUk: "Як пройти до станції",
    titleEn: "Asking for Directions",
    situationUk: "Ти в новому місті та питаєш перехожого, як дійти до найближчої станції метро.",
    situationEn: "You are in a new city and ask a local how to get to the nearest metro station.",
    userRole: "Visitor",
    partnerRole: "Local Resident",
    openingLine: "Hello! You look a bit lost — can I help you find somewhere?",
    targetPhrases: ["excuse me", "where is", "how far", "thank you"],
    fallbackReplies: [
      "Go straight for two blocks, then turn left at the bookstore.",
      "It is about a five-minute walk — you will see the blue metro sign on the right.",
      "You're welcome! Have a great day in the city.",
    ],
  },

  // A2 (3)
  {
    id: "hotel-checkin",
    cefr: "A2",
    titleUk: "Заселення в готель",
    titleEn: "Hotel Check-In",
    situationUk: "Ти приїхав до готелю та уточнюєш час сніданку й пароль від Wi-Fi.",
    situationEn: "You arrive at a hotel and ask about breakfast hours and Wi-Fi.",
    userRole: "Guest",
    partnerRole: "Receptionist",
    openingLine: "Welcome to Harbor Hotel! Do you have a reservation with us?",
    targetPhrases: ["reservation under", "breakfast", "wi-fi", "check out"],
    fallbackReplies: [
      "Thank you! I found your booking for two nights. Here is your room key — room 304.",
      "Breakfast is served from 7 to 10 AM on the second floor, and the Wi-Fi password is on your keycard.",
      "Check-out is at 11 AM. Let us know if you need anything else!",
    ],
  },
  {
    id: "restaurant-table",
    cefr: "A2",
    titleUk: "Замовлення в ресторані",
    titleEn: "Ordering Dinner at a Restaurant",
    situationUk: "Ти просиш столик на двох, питаєш про вегетаріанські страви та просиш рахунок.",
    situationEn: "You ask for a table for two, check vegetarian options, and ask for the bill.",
    userRole: "Diner",
    partnerRole: "Waiter",
    openingLine: "Good evening! Welcome to Olive Bistro. Table for how many?",
    targetPhrases: ["table for", "recommend", "allergic", "the bill"],
    fallbackReplies: [
      "Right this way! Here are your menus. Would you like to start with something to drink?",
      "Our roasted vegetable pasta and grilled salmon are very popular tonight.",
      "Of course, I will bring the bill right away. Thank you for dining with us!",
    ],
  },
  {
    id: "doctor-visit",
    cefr: "A2",
    titleUk: "Візит до лікаря",
    titleEn: "At the Clinic",
    situationUk: "Ти прийшов до лікаря з болем у горлі та температурою й описуєш симптоми.",
    situationEn: "You visit a clinic with a sore throat and fever and describe your symptoms.",
    userRole: "Patient",
    partnerRole: "Doctor",
    openingLine: "Hello! Come in and have a seat. What brings you in today?",
    targetPhrases: ["sore throat", "since yesterday", "temperature", "medicine"],
    fallbackReplies: [
      "I see. How long have you had these symptoms, and do you have a fever?",
      "Let me check your throat. It looks mildly inflamed, so rest and fluids will help.",
      "Take this medicine twice a day after meals and come back if it doesn't improve in three days.",
    ],
  },

  // B1 (3)
  {
    id: "tech-standup",
    cefr: "B1",
    titleUk: "Щоденний стендап команди",
    titleEn: "Daily Engineering Standup",
    situationUk: "Коротко розкажи, що зробив учора, що плануєш сьогодні і чи є блокери.",
    situationEn: "Share yesterday's progress, today's plan, and any blockers.",
    userRole: "Developer",
    partnerRole: "Tech Lead",
    openingLine: "Morning! Ready to share your update for today's standup?",
    targetPhrases: ["yesterday", "today", "working on", "blocker"],
    fallbackReplies: [
      "Nice progress! Do you need a code review on that PR before noon?",
      "Got it — let's pair for ten minutes after standup to unblock that dependency.",
      "Sounds solid. Thanks for the clear update!",
    ],
  },
  {
    id: "reschedule-meeting",
    cefr: "B1",
    titleUk: "Перенесення дзвінка з клієнтом",
    titleEn: "Rescheduling a Client Call",
    situationUk: "Тобі потрібно перенести завтрашню зустріч на інший день і узгодити порядок денний.",
    situationEn: "You need to move tomorrow's call to another day and confirm the agenda.",
    userRole: "Account Engineer",
    partnerRole: "Client Manager",
    openingLine: "Hi! We still have our sync on the calendar for tomorrow at 10 AM — does that work?",
    targetPhrases: ["reschedule", "would Thursday work", "agenda", "send an invite"],
    fallbackReplies: [
      "No problem at all. What day and time would suit you better this week?",
      "Thursday afternoon works on my side. Should we focus on the release timeline?",
      "Perfect — send an updated calendar invite and we will talk then!",
    ],
  },
  {
    id: "travel-problem",
    cefr: "B1",
    titleUk: "Затримка рейсу в аеропорту",
    titleEn: "Delayed Flight at the Airport",
    situationUk: "Твій рейс затримується, і ти ризикуєш спізнитися на пересадку. Попроси інший рейс або ваучер.",
    situationEn: "Your flight is delayed and you may miss your connection. Ask for rebooking or a voucher.",
    userRole: "Passenger",
    partnerRole: "Airline Agent",
    openingLine: "Good afternoon. I see you're on flight EF204 — how can I assist you?",
    targetPhrases: ["connecting flight", "rebook", "boarding pass", "voucher"],
    fallbackReplies: [
      "I understand — let me check the next available seat to your final destination.",
      "I can rebook you on the 6:15 PM departure and print your new boarding pass now.",
      "Here is your meal voucher for the wait. Sorry for the inconvenience!",
    ],
  },

  // B2 (3)
  {
    id: "job-interview",
    cefr: "B2",
    titleUk: "Співбесіда: складний проєкт",
    titleEn: "Job Interview: Challenging Project",
    situationUk: "Інтерв'юер просить розповісти про складну технічну задачу та її результат.",
    situationEn: "An interviewer asks about a challenging technical problem you solved.",
    userRole: "Candidate",
    partnerRole: "Engineering Manager",
    openingLine: "Tell me about a technically challenging project you worked on and what impact it had.",
    targetPhrases: ["challenge", "approach", "trade-off", "result"],
    fallbackReplies: [
      "Interesting! What trade-offs did you consider before choosing that approach?",
      "How did you measure whether the change actually solved the bottleneck?",
      "That's a strong example of ownership. Thank you for walking me through it!",
    ],
  },
  {
    id: "pr-code-review",
    cefr: "B2",
    titleUk: "Обговорення Pull Request",
    titleEn: "Discussing a Pull Request",
    situationUk: "Колега залишив кілька зауважень щодо продуктивності та тестів у твоєму PR. Обговоріть компроміс.",
    situationEn: "A teammate left performance and testing comments on your PR. Discuss the best fix.",
    userRole: "PR Author",
    partnerRole: "Senior Reviewer",
    openingLine: "Thanks for opening this PR! I left a note about the extra database query inside the loop — what do you think?",
    targetPhrases: ["good catch", "edge case", "refactor", "follow-up"],
    fallbackReplies: [
      "Batching that query makes sense. Do we have a unit test covering the empty-list edge case?",
      "I agree we can keep the schema migration in a follow-up PR so this stays small.",
      "Looks clean once that test is in — happy to approve after CI turns green!",
    ],
  },
  {
    id: "product-feedback",
    cefr: "B2",
    titleUk: "Узгодження обсягу задачі з PM",
    titleEn: "Negotiating Scope with a PM",
    situationUk: "Продакт-менеджер хоче додати ще одну фічу до релізу в п'ятницю. Запропонуй поетапний план.",
    situationEn: "A PM wants to add one more feature before Friday's release. Propose a phased rollout.",
    userRole: "Tech Lead",
    partnerRole: "Product Manager",
    openingLine: "Hey! Sales just asked if we can squeeze CSV export into Friday's release. Is that doable?",
    targetPhrases: ["timeline", "risk", "phased", "priority"],
    fallbackReplies: [
      "If we cut the custom column picker for v1, would a basic export fit safely before Friday?",
      "Fair point about QA risk. What would we need to deprioritize to protect release quality?",
      "A phased rollout makes sense — let's ship the core workflow Friday and export next Tuesday.",
    ],
  },

  // C1 (3)
  {
    id: "architecture-review",
    cefr: "C1",
    titleUk: "Захист архітектурного рішення",
    titleEn: "Architecture Design Review",
    situationUk: "Обґрунтуй вибір ідемпотентності та черги синхронізації перед старшим архітектором.",
    situationEn: "Defend your choice of durable idempotency and offline sync before a principal engineer.",
    userRole: "Systems Engineer",
    partnerRole: "Principal Architect",
    openingLine: "Walk me through how your design prevents duplicate writes when clients reconnect after hours offline.",
    targetPhrases: ["idempotency", "trade-off", "failure mode", "consistency"],
    fallbackReplies: [
      "What happens if a client reuses the same idempotency key with a mutated payload?",
      "How does that affect write latency and storage retention at scale?",
      "Well reasoned — the consistency guarantees and rollback path are clear.",
    ],
  },
  {
    id: "incident-postmortem",
    cefr: "C1",
    titleUk: "Розбір інциденту (Postmortem)",
    titleEn: "Leading an Incident Postmortem",
    situationUk: "Проведи blameless postmortem після 20-хвилинного простою API: поясни першопричину та план запобігання.",
    situationEn: "Lead a blameless postmortem after a 20-minute API outage: explain root cause and prevention.",
    userRole: "Incident Commander",
    partnerRole: "VP of Engineering",
    openingLine: "Thanks for putting the timeline together. What was the contributing root cause, and why didn't our alerts catch it sooner?",
    targetPhrases: ["root cause", "mitigation", "blast radius", "action item"],
    fallbackReplies: [
      "That makes sense. How do we narrow the blast radius if a downstream dependency stalls again?",
      "Which action item has the highest leverage to prevent a recurrence this quarter?",
      "Strong blameless analysis — let's track those guardrails in next sprint's reliability goals.",
    ],
  },
  {
    id: "executive-pitch",
    cefr: "C1",
    titleUk: "Презентація плану міграції",
    titleEn: "Pitching a Migration Roadmap",
    situationUk: "Переконай керівництво інвестувати 6 тижнів у міграцію фреймворку, показавши ризики бездіяльності та ROI.",
    situationEn: "Convince leadership to invest 6 weeks in a framework migration by framing risks and ROI.",
    userRole: "Staff Engineer",
    partnerRole: "CTO",
    openingLine: "We have a tight product quarter ahead. Why should we allocate six engineering weeks to this migration right now?",
    targetPhrases: ["end of life", "incremental", "measurable", "downtime"],
    fallbackReplies: [
      "How can we execute this incrementally without freezing feature delivery for the rest of the team?",
      "What measurable milestones will tell us by week two that the migration is on track?",
      "That de-risks the quarter nicely. Write up the milestone checkpoints and we can greenlight phase one.",
    ],
  },
];

export function findVoiceScenario(id: string): VoiceDialogueScenario | undefined {
  return VOICE_DIALOGUE_SCENARIOS.find((s) => s.id === id);
}

export function getVoiceScenariosByCefr(cefr: CefrLevel): VoiceDialogueScenario[] {
  return VOICE_DIALOGUE_SCENARIOS.filter((s) => s.cefr === cefr);
}

const ENGLISH_UNIT_CEFR: Record<string, CefrLevel> = {
  // Base english.ts units
  "basics-1": "A1",
  "basics-2": "A1",
  travel: "A2",
  "work-life": "A2",
  conversation: "B1",
  "meetings-phone": "B1",
  "dialogues-daily": "B1",
  "work-collaboration": "B2",
  "engineering-collaboration-en": "B2",
  // Expansion english-exp.ts units
  "articles-determiners": "A2",
  conditionals: "B1",
  "phrasal-work": "B1",
  "reported-speech": "B1",
  "prepositions-place-time": "A2",
  "relative-clauses": "B1",
  "modal-verbs": "B1",
  "tech-english": "B2",
  // Deep english-deep.ts units
  "en-deep-perfect": "B1",
  "en-deep-perfect-plus": "B2",
  "en-deep-past-story": "B1",
  "en-deep-future": "B1",
  "en-deep-passive": "B1",
  "en-deep-gerunds": "B2",
  "en-deep-comparison": "A2",
  "en-deep-modals-plus": "B2",
  "en-deep-wish": "B2",
  "en-deep-questions-plus": "B1",
  "en-deep-linking": "B2",
  "en-deep-c1-style": "C1",
  "en-deep-ipa-vowels": "A2",
  "en-deep-consonants": "A2",
  "en-deep-stress-intonation": "B1",
  "en-deep-collocations": "B2",
  "en-deep-word-formation": "B2",
  "en-deep-phrasals": "B2",
  "en-deep-idioms": "B2",
  "en-deep-themes-a": "B1",
  "en-deep-themes-b": "B2",
  "en-deep-reading": "B2",
  "en-deep-writing-email": "B1",
  "en-deep-writing-essay": "C1",
  "en-deep-speaking": "B2",
  "en-deep-business-it": "C1",
  "en-deep-exam-prep": "C1",
};

/** Maps an English unit slug (or fallback lesson difficulty 1..5) to a CEFR level. */
export function mapEnglishUnitToCefr(
  unitSlug: string | null | undefined,
  difficulty?: number | null,
): CefrLevel {
  if (unitSlug && unitSlug in ENGLISH_UNIT_CEFR) {
    return ENGLISH_UNIT_CEFR[unitSlug]!;
  }
  const d = typeof difficulty === "number" && Number.isFinite(difficulty) ? Math.round(difficulty) : 1;
  if (d <= 1) return "A1";
  if (d === 2) return "A2";
  if (d === 3) return "B1";
  if (d === 4) return "B2";
  return "C1";
}

/** Picks the best starter voice scenario for an English unit/difficulty. */
export function findRecommendedVoiceScenario(
  unitSlug: string | null | undefined,
  difficulty?: number | null,
): VoiceDialogueScenario {
  const cefr = mapEnglishUnitToCefr(unitSlug, difficulty);
  const byUnit: Record<string, string> = {
    "basics-1": "self-intro",
    "basics-2": "asking-directions",
    travel: "hotel-checkin",
    "work-life": "restaurant-table",
    conversation: "travel-problem",
    "meetings-phone": "reschedule-meeting",
    "dialogues-daily": "tech-standup",
    "work-collaboration": "product-feedback",
    "engineering-collaboration-en": "pr-code-review",
    "en-deep-business-it": "architecture-review",
    "en-deep-c1-style": "executive-pitch",
    "en-deep-exam-prep": "incident-postmortem",
  };
  if (unitSlug && byUnit[unitSlug]) {
    const found = findVoiceScenario(byUnit[unitSlug]!);
    if (found) return found;
  }
  return getVoiceScenariosByCefr(cefr)[0] ?? VOICE_DIALOGUE_SCENARIOS[0]!;
}

export function scoreTargetPhrases(
  userText: string,
  targetPhrases: readonly string[],
): { matched: string[]; missing: string[] } {
  const norm = userText.toLowerCase();
  const matched: string[] = [];
  const missing: string[] = [];
  for (const phrase of targetPhrases) {
    if (norm.includes(phrase.toLowerCase())) matched.push(phrase);
    else missing.push(phrase);
  }
  return { matched, missing };
}
