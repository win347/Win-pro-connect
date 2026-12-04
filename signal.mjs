import { getStore } from "@netlify/blobs";
const store = getStore("winbot-signals");
const headers = { "Cache-Control": "no-store" };
const json = (data, status = 200) => Response.json(data, { status, headers });
export default async (request) => {
  if (request.method === "GET") {
    const url = new URL(request.url);
    const signal = await store.get("latest", { type: "json", consistency: "strong" });
    if (url.searchParams.get("history") === "signals") {
      const signals = await store.get("signals", { type: "json", consistency: "strong" });
      return json({ signal: signal ?? null, signals: Array.isArray(signals) ? signals : [] });
    }
    return json(signal ?? { value: null });
  }
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, POST" } });
  let body;
  try { body = await request.json(); } catch { return new Response("Invalid JSON", { status: 400 }); }
  if (body?.type !== "signal") return new Response("Unknown action", { status: 400 });
  const value = String(body?.value ?? "");
  if (!/^\d{1,2}\.\d{2}x$/.test(value)) return new Response("Invalid signal", { status: 400 });
  // Une seule publication par fenêtre de 15 secondes : les clics simultanés
  // reçoivent le signal commun déjà publié, au lieu de l'écraser.
  const now = Date.now();
  const slot = Math.floor(now / 15000);
  const lock = await store.set(`generation-lock:${slot}`, JSON.stringify({ createdAt: now }), { onlyIfNew: true });
  if (!lock.modified) {
    const current = await store.get("latest", { type: "json", consistency: "strong" });
    return json({ ok: false, conflict: true, signal: current ?? { value: null } }, 409);
  }
  const signal = { value, updatedAt: new Date(now).toISOString(), source: "WIN PRO", generationSlot: slot };
  await store.setJSON("latest", signal);
  const old = await store.get("signals", { type: "json", consistency: "strong" }) || [];
  const signals = [signal, ...old].slice(0, 30);
  await store.setJSON("signals", signals);
  return json({ ok: true, signal, lockWindowSeconds: 15 });
};
