"use client";

import { FormEvent, useState } from "react";

type Hook = {
  hook: string;
  score: number;
  reason: string;
  cta: string;
};

export default function Home() {
  const [topic, setTopic] = useState("AI automation");
  const [audience, setAudience] = useState("coaches");
  const [hooks, setHooks] = useState<Hook[]>([]);
  const [loading, setLoading] = useState(false);
  const [generationSource, setGenerationSource] = useState<string>("template-fallback");
  const [email, setEmail] = useState("");
  const [saved, setSaved] = useState(false);

  async function generate(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, audience }),
    });
    const data = await res.json();
    setHooks(data.hooks || []);
    setGenerationSource(data.source || "template-fallback");
    setLoading(false);
  }

  async function saveLead(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, niche: topic }),
    });
    if (res.ok) setSaved(true);
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_.8fr]">
          <section>
            <p className="mb-3 inline-block rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              HookLab — Creator Hook Engine
            </p>
            <h1 className="text-4xl font-bold leading-tight md:text-5xl">
              Generate scroll-stopping hooks that increase watch time.
            </h1>
            <p className="mt-4 max-w-2xl text-slate-300">
              Built for creators and automation operators. Enter your niche and audience, get 4 optimized opening hooks with score + CTA instantly.
            </p>

            <form onSubmit={generate} className="mt-8 grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <div>
                <label className="mb-1 block text-sm text-slate-300">Topic / niche</label>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 outline-none focus:border-emerald-400"
                  placeholder="e.g., Notion templates"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-300">Target audience</label>
                <input
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 outline-none focus:border-emerald-400"
                  placeholder="e.g., founders"
                />
              </div>
              <button
                className="rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-emerald-400"
                disabled={loading}
              >
                {loading ? "Generating..." : "Generate Free Hooks"}
              </button>
            </form>

            <div className="mt-6 grid gap-4">
              {hooks.length > 0 && (
                <p className="text-xs text-slate-400">Generation mode: {generationSource === "nvidia-nim" ? "NVIDIA NIM AI" : "Template fallback"}</p>
              )}
              {hooks.map((item, i) => (
                <article key={i} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-semibold text-emerald-300">Hook Score: {item.score}/100</span>
                    <span className="text-xs text-slate-400">Variation {i + 1}</span>
                  </div>
                  <p className="font-medium">{item.hook}</p>
                  <p className="mt-2 text-sm text-slate-300">{item.reason}</p>
                  <p className="mt-1 text-sm text-emerald-200">CTA: {item.cta}</p>
                </article>
              ))}
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="text-xl font-semibold">Pricing</h2>
              <div className="mt-4 space-y-3 text-sm">
                <div className="rounded-lg border border-slate-700 p-3">
                  <p className="font-semibold">Starter — $19/mo</p>
                  <p className="text-slate-300">100 hook generations + 3 niche packs</p>
                </div>
                <div className="rounded-lg border border-emerald-400/50 bg-emerald-400/10 p-3">
                  <p className="font-semibold">Pro — $49/mo</p>
                  <p className="text-slate-200">Unlimited generations + content calendar export</p>
                </div>
              </div>
              <button className="mt-4 w-full rounded-lg bg-white px-4 py-2 font-semibold text-slate-900">Get Early Access</button>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h3 className="font-semibold">Support this tool</h3>
              <p className="mt-2 text-sm text-slate-300">If HookLab saves you time, chip in to keep it free.</p>
              <a
                href="https://ko-fi.com/jerome"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 block w-full rounded-lg bg-red-500 px-4 py-2 text-center font-semibold text-white hover:bg-red-400"
              >
                Buy Me a Coffee
              </a>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h3 className="font-semibold">Join the waitlist</h3>
              <p className="mt-2 text-sm text-slate-300">Get new hook packs and launch discount.</p>
              <form onSubmit={saveLead} className="mt-4 space-y-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 outline-none focus:border-emerald-400"
                  placeholder="you@example.com"
                />
                <button className="w-full rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-slate-950">Join Waitlist</button>
                {saved && <p className="text-sm text-emerald-300">Saved. You'll get launch updates.</p>}
              </form>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

