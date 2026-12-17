const ALLOWED = ["https://nsmutzrealestate.github.io"];
const NO = "No estimate is available for that address.";

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED.includes(origin) ? origin : ALLOWED[0],
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Vary": "Origin",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (!ALLOWED.includes(origin)) return json({ error: "Not allowed" }, 403, cors);

    const q = new URL(request.url).searchParams;
    const address = (q.get("address") || "").trim();
    if (address.length < 8) return json({ error: "Please enter a full address." }, 400, cors);

    const api = new URL("https://api.rentcast.io/v1/avm/value");
    api.searchParams.set("address", address);
    api.searchParams.set("compCount", "25");
    api.searchParams.set("daysOld", "180");
    for (const k of ["bedrooms", "bathrooms", "squareFootage"]) {
      const v = q.get(k);
      if (v && !isNaN(Number(v)) && Number(v) > 0) api.searchParams.set(k, v);
    }

    if (!env.RENTCAST_KEY) return json({ error: NO, code: "no-key" }, 502, cors);
    const r = await fetch(api, { headers: { "X-Api-Key": env.RENTCAST_KEY, Accept: "application/json" } });
    if (!r.ok) {
      let why = "";
      try { const e = await r.json(); why = String(e.message || e.error || "").slice(0, 160); } catch (_) {}
      return json({ error: NO, code: "rentcast-" + r.status, why }, 502, cors);
    }
    const d = await r.json();

    // Same town only, seen on the market in the last 6 months.
    const norm = s => String(s || "").toLowerCase().replace(/\b(borough|township|twp|city)\b/g, "").replace(/[^a-z]/g, "");
    const subj = d.subjectProperty || {};
    const town = subj.city || (address.split(",")[1] || "").trim();
    const comps = (d.comparables || []).filter(c =>
      norm(c.city) === norm(town) && c.price > 0 && (c.daysOld == null || c.daysOld <= 180));

    if (comps.length < 3) return json({ error: NO, code: "few-comps", town, count: comps.length }, 502, cors);

    const sqft = Number(q.get("squareFootage")) || subj.squareFootage || 0;
    const pct = (arr, p) => { const a = [...arr].sort((x, y) => x - y); const i = (a.length - 1) * p; const lo = Math.floor(i); return a[lo] + (a[Math.ceil(i)] - a[lo]) * (i - lo); };
    const ppsf = comps.filter(c => c.squareFootage > 0).map(c => c.price / c.squareFootage);
    let low, high;
    if (sqft > 0 && ppsf.length >= 3) { low = sqft * pct(ppsf, 0.25); high = sqft * pct(ppsf, 0.75); }
    else { const p = comps.map(c => c.price); low = pct(p, 0.25); high = pct(p, 0.75); }
    const round = n => Math.round(n / 1000) * 1000;
    const mid = (low + high) / 2;
    if (high - low < mid * 0.1) { low = mid * 0.95; high = mid * 1.05; }

    return json({
      low: round(low), high: round(high), town, count: comps.length,
      comps: comps.slice(0, 3).map(c => ({ address: c.formattedAddress, price: c.price, status: c.status })),
    }, 200, cors);
  },
};

function json(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status, headers: { ...headers, "Content-Type": "application/json" },
  });
}
