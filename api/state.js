import { put, head, list, del } from "@vercel/blob";

/* The state lives in one JSON blob under a directory whose name carries a secret
   segment from the environment, so the public blob URL is not guessable from this
   source file.

   Each save writes a NEW file rather than overwriting one. The blob CDN keeps
   serving a cached copy of a stable URL for a while even with s-maxage=0, which
   made a read right after a write hand back the previous state; a URL that has
   never been requested cannot be stale. The newest file wins and the ones it
   replaces are deleted. */
const DIR = () => "carve/" + (process.env.CARVE_PATH || "default") + "/";
const SNAP = /^state-(\d+)-[a-z0-9]+\.json$/;
const LEGACY = () => DIR() + "state.json";

const MAX_DAYS  = 400;
const MAX_KEYS  = 60;
const MAX_NOTE  = 4000;

function clean(obj){
  const out = {};
  if(!obj || typeof obj !== "object") return out;
  let n = 0;
  for(const k of Object.keys(obj)){
    if(n++ >= MAX_KEYS) break;
    if(obj[k]) out[String(k).slice(0,64)] = true;
  }
  return out;
}

function mergeInto(days, incoming){
  let changed = 0;
  if(!incoming || typeof incoming !== "object") return 0;
  for(const id of Object.keys(incoming)){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(id)) continue;
    const inc = incoming[id];
    if(!inc || typeof inc !== "object") continue;
    const t = Number(inc.t) || 0;
    if(!t) continue;
    const cur = days[id];
    if(cur && (Number(cur.t) || 0) >= t) continue;
    days[id] = {
      done: clean(inc.done),
      star: clean(inc.star),
      hint: clean(inc.hint),
      body: clean(inc.body),
      note: typeof inc.note === "string" ? inc.note.slice(0, MAX_NOTE) : "",
      phone: /^\d{1,2}:\d{2}$/.test(String(inc.phone || "")) ? String(inc.phone) : "",
      t
    };
    changed++;
  }
  /* Keep the document bounded no matter what a client sends. */
  const ids = Object.keys(days);
  if(ids.length > MAX_DAYS){
    ids.sort();
    for(const id of ids.slice(0, ids.length - MAX_DAYS)) delete days[id];
  }
  return changed;
}

/* Newest first. The number in the name is the millisecond it was written, so the
   order does not depend on the store's own timestamps. */
async function snapshots(){
  const { blobs } = await list({ prefix: DIR(), limit: 1000 });
  return blobs
    .map(b => {
      const m = String(b.pathname).split("/").pop().match(SNAP);
      return m ? { url: b.url, download: b.downloadUrl || b.url, n: Number(m[1]) } : null;
    })
    .filter(Boolean)
    .sort((a, z) => z.n - a.n);
}

async function fetchDays(url){
  const r = await fetch(url, { cache: "no-store" });
  if(!r.ok) return {};
  try{
    const j = await r.json();
    return (j && typeof j === "object" && j.days && typeof j.days === "object") ? j.days : {};
  }catch(e){ return {}; }
}

async function readDays(){
  const snaps = await snapshots();
  if(snaps.length) return fetchDays(snaps[0].download);
  /* nothing saved in the new shape yet: fall back to the single file it replaced */
  try{
    const meta = await head(LEGACY());
    if(meta) return fetchDays(meta.downloadUrl || meta.url);
  }catch(e){}
  return {};
}

async function writeDays(days){
  const before = await snapshots();
  const name = DIR() + "state-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".json";
  await put(name, JSON.stringify({ days, u: Date.now() }), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0
  });
  const stale = before.map(s => s.url);
  if(stale.length){ try{ await del(stale); }catch(e){} }
}

export default async function handler(req, res){
  res.setHeader("Cache-Control", "no-store");
  /* The same store backs the Vercel site, the GitHub Pages copy and the
     Claude artifact, so the endpoint answers cross-origin calls too. */
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "content-type, x-carve-pin");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Max-Age", "86400");
  if(req.method === "OPTIONS"){ res.status(204).end(); return; }

  const pin = process.env.CARVE_PIN || "";
  const sent = String(req.headers["x-carve-pin"] || "");
  if(!pin || sent !== pin){
    res.status(401).json({ ok: false, error: "pin" });
    return;
  }

  try{
    if(req.method === "GET"){
      const days = await readDays();
      res.status(200).json({ ok: true, days });
      return;
    }

    if(req.method === "POST"){
      let body = req.body;
      if(typeof body === "string"){ try{ body = JSON.parse(body); }catch(e){ body = null; } }
      const days = await readDays();
      const changed = mergeInto(days, body && body.days);
      if(changed) await writeDays(days);
      res.status(200).json({ ok: true, days, changed });
      return;
    }

    res.setHeader("Allow", "GET, POST");
    res.status(405).json({ ok: false, error: "method" });
  }catch(e){
    res.status(500).json({ ok: false, error: String((e && e.message) || e) });
  }
}
