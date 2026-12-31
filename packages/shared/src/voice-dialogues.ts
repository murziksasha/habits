/**
 * Structured English voice/text role-play dialogue scenarios (CEFR A1–C1).
 * Works both with browser SpeechRecognition/speechSynthesis and typed text fallback.
 */

export type VoiceDialogueScenario = {
  id: string;
  cefr: "A1" | "A2" | "B1" | "B2" | "C1";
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
];

export function findVoiceScenario(id: string): VoiceDialogueScenario | undefined {
  return VOICE_DIALOGUE_SCENARIOS.find((s) => s.id === id);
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
