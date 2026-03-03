export type HookResult = {
  hook: string;
  score: number;
  reason: string;
  cta: string;
};

const templates = [
  "I tried [TOPIC] for [TIMEFRAME]—here's what nobody tells you.",
  "Steal my [TOPIC] workflow that saves [BENEFIT] every week.",
  "Most creators fail at [TOPIC]. Do this instead.",
  "I was doing [TOPIC] wrong until this 1 tweak fixed it.",
  "If you create [TOPIC], stop scrolling and read this.",
  "The [NUMBER]-step [TOPIC] system that doubled my [BENEFIT].",
  "Before you post another [TOPIC], check this first.",
  "This [TOPIC] mistake cost me [BENEFIT] for months.",
];

const ctaTemplates = [
  "Comment 'HOOK' and I'll send the full template stack.",
  "Save this and test it in your next post today.",
  "DM me 'SWIPE' for 20 more high-converting variations.",
  "Use this opening line in your next reel and tag me.",
];

function replaceSlots(template: string, topic: string, audience: string) {
  return template
    .replaceAll("[TOPIC]", `${topic} for ${audience}`)
    .replaceAll("[TIMEFRAME]", "30 days")
    .replaceAll("[BENEFIT]", "watch time")
    .replaceAll("[NUMBER]", String(Math.floor(Math.random() * 4) + 3));
}

function scoreHook(hook: string): { score: number; reason: string } {
  let score = 55;
  const lower = hook.toLowerCase();

  if (/\b(i|my|me)\b/.test(lower)) score += 10;
  if (/\b(stop|steal|mistake|wrong|fixed|doubled)\b/.test(lower)) score += 12;
  if (/\d/.test(lower)) score += 8;
  if (hook.length < 65) score += 8;
  if (hook.length > 110) score -= 10;

  score = Math.max(45, Math.min(98, score));

  const reason =
    score > 85
      ? "Strong curiosity + specificity + pattern break."
      : score > 72
        ? "Good attention trigger, could be tighter."
        : "Decent structure but needs stronger contrast or proof.";

  return { score, reason };
}

export function generateHooks(topic: string, audience: string): HookResult[] {
  const picks = [...templates].sort(() => 0.5 - Math.random()).slice(0, 4);

  return picks.map((t, i) => {
    const hook = replaceSlots(t, topic, audience);
    const { score, reason } = scoreHook(hook);
    const cta = ctaTemplates[i % ctaTemplates.length];
    return { hook, score, reason, cta };
  });
}

