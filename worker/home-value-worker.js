// Home value lookup for nsmutzrealestate.github.io
// Runs on Cloudflare Workers. Needs one secret named RENTCAST_KEY.
const ALLOWED = ["https://nsmutzrealestate.github.io"];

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
    api.searchParams.set("compCount", "10");
    for (const k of ["bedrooms", "bathrooms", "squareFootage"]) {
      const v = q.get(k);
      if (v && !isNaN(Number(v)) && Number(v) > 0) api.searchParams.set(k, v);
    }

    if (!env.RENTCAST_KEY) return json({ error: "No estimate is available for that address.", code: "no-key" }, 502, cors);
    const r = await fetch(api, { headers: { "X-Api-Key": env.RENTCAST_KEY, Accept: "application/json" } });
    if (!r.ok) {
      let why = "";
      try { const e = await r.json(); why = String(e.message || e.error || "").slice(0, 160); } catch (_) {}
      return json({ error: "No estimate is available for that address.", code: "rentcast-" + r.status, why }, 502, cors);
    }
    const d = await r.json();
    const comps = (d.comparables || []).slice(0, 3).map(c => ({
      address: c.formattedAddress, price: c.price, status: c.status, distance: c.distance,
    }));
    if (!d.priceRangeLow || !d.priceRangeHigh) return json({ error: "No estimate is available for that address.", code: "no-range" }, 502, cors);
    return json({ price: d.price, low: d.priceRangeLow, high: d.priceRangeHigh, comps }, 200, cors);
  },
};

function json(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status, headers: { ...headers, "Content-Type": "application/json" },
  });
}
