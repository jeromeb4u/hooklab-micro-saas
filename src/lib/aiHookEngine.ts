import type { HookResult } from "./hookEngine";

const NVIDIA_BASE = "https://integrate.api.nvidia.com/v1/chat/completions";
const DEFAULT_MODEL = "meta/llama-3.1-8b-instruct";
const DEFAULT_RPM = 20;

const requestTimestamps: number[] = [];

function now() {
  return Date.now();
}

function withinLastMinute(ts: number) {
  return now() - ts < 60_000;
}

function consumeBudget(rpm: number): boolean {
  while (requestTimestamps.length > 0 && !withinLastMinute(requestTimestamps[0])) {
    requestTimestamps.shift();
  }

  if (requestTimestamps.length >= rpm) return false;
  requestTimestamps.push(now());
  return true;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractJson(text: string): string | null {
  const trimmed = text.trim();
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) return trimmed;

  const firstBracket = trimmed.indexOf("[");
  const lastBracket = trimmed.lastIndexOf("]");
  if (firstBracket >= 0 && lastBracket > firstBracket) {
    return trimmed.slice(firstBracket, lastBracket + 1);
  }

  return null;
}

function sanitizeHooks(input: unknown): HookResult[] {
  if (!Array.isArray(input)) return [];

  return input
    .map((item) => {
      const obj = (item ?? {}) as Record<string, unknown>;
      const hook = (obj.hook ?? "").toString().trim();
      const scoreRaw = Number(obj.score ?? 0);
      const score = Number.isFinite(scoreRaw) ? Math.max(45, Math.min(98, Math.round(scoreRaw))) : 65;
      const reason = (obj.reason ?? "Solid hook structure with room to tighten.").toString().trim();
      const cta = (obj.cta ?? "Comment 'HOOK' for more variations.").toString().trim();

      if (!hook) return null;
      return { hook, score, reason, cta } satisfies HookResult;
    })
    .filter((v): v is HookResult => Boolean(v))
    .slice(0, 4);
}

export async function generateHooksWithNvidia(
  topic: string,
  audience: string,
): Promise<HookResult[] | null> {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) return null;

  const model = process.env.NVIDIA_MODEL || DEFAULT_MODEL;
  const rpm = Number(process.env.NVIDIA_RPM_LIMIT || DEFAULT_RPM);

  if (!consumeBudget(Number.isFinite(rpm) && rpm > 0 ? rpm : DEFAULT_RPM)) {
    return null;
  }

  const prompt = `You are a viral short-form content hook generator.
Generate exactly 4 hooks for this niche and audience.
Niche: ${topic}
Audience: ${audience}

Return ONLY valid JSON array (no markdown, no prose).
Each object must follow:
{
  "hook": string,
  "score": number (45-98),
  "reason": string,
  "cta": string
}

Rules:
- Hook max 110 chars.
- Strong pattern interrupt and specificity.
- Avoid repetitive phrasing across 4 hooks.
- CTA should drive comment/save/DM action.`;

  const payload = {
    model,
    temperature: 0.8,
    top_p: 0.9,
    max_tokens: 500,
    messages: [
      { role: "system", content: "You generate high-converting social media hooks." },
      { role: "user", content: prompt },
    ],
  };

  for (let attempt = 0; attempt < 3; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch(NVIDIA_BASE, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!res.ok) {
        if (res.status === 429 || res.status >= 500) {
          const retryAfterRaw = res.headers.get("retry-after");
          const retryAfterMs = retryAfterRaw ? Number(retryAfterRaw) * 1000 : 0;
          const backoffMs = Math.max(retryAfterMs, 500 * (attempt + 1));
          if (attempt < 2) {
            await sleep(backoffMs);
            continue;
          }
        }
        return null;
      }

      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };

      const text = data.choices?.[0]?.message?.content ?? "";
      const jsonText = extractJson(text);
      if (!jsonText) return null;

      const parsed = JSON.parse(jsonText);
      const hooks = sanitizeHooks(parsed);
      return hooks.length === 4 ? hooks : null;
    } catch {
      if (attempt < 2) {
        await sleep(500 * (attempt + 1));
        continue;
      }
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  return null;
}
