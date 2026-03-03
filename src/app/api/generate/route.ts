import { NextRequest, NextResponse } from "next/server";
import { generateHooks } from "@/lib/hookEngine";
import { generateHooksWithNvidia } from "@/lib/aiHookEngine";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const topic = (body.topic || "").toString().trim();
  const audience = (body.audience || "").toString().trim();

  if (!topic || !audience) {
    return NextResponse.json({ error: "Topic and audience are required." }, { status: 400 });
  }

  const aiHooks = await generateHooksWithNvidia(topic, audience);
  const hooks = aiHooks ?? generateHooks(topic, audience);

  return NextResponse.json({
    hooks,
    source: aiHooks ? "nvidia-nim" : "template-fallback",
  });
}

