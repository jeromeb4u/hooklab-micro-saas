import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "data", "leads.json");

type Lead = {
  email: string;
  niche: string;
  createdAt: string;
};

async function readLeads(): Promise<Lead[]> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as Lead[];
  } catch {
    return [];
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const email = (body.email || "").toString().trim().toLowerCase();
  const niche = (body.niche || "").toString().trim();

  if (!email.includes("@")) {
    return NextResponse.json({ error: "Valid email required." }, { status: 400 });
  }

  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const leads = await readLeads();

  if (!leads.find((l) => l.email === email)) {
    leads.push({ email, niche, createdAt: new Date().toISOString() });
    try {
      await fs.writeFile(filePath, JSON.stringify(leads, null, 2), "utf-8");
    } catch {
      // Vercel production filesystem is read-only for runtime writes.
      // Don't fail user signup UX if persistence backend is not configured yet.
      return NextResponse.json({ ok: true, persisted: false });
    }
  }

  return NextResponse.json({ ok: true, persisted: true });
}

