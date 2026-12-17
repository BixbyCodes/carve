# carve

A 46-day training logbook. Lap 01 is **17 December 2026**, the day he actually
started; the last lap is **31 January 2027**, and the applications go out on
**1 February**. Set like a printed log: warm paper,
ruled lines, black ink, one red.

## What a day asks for

- **DSA** — named LeetCode problems in Java, marked in three states, with a syntax drill.
- **Body** — one prescribed activity, from a 30-minute walk up to a 25-minute run.
- **MERN** — one topic to revise, one thing to build, drawn from the projects on the résumé.
- **Applications** — from lap 25, two a week. A real OA is the only honest mock.

### The floor

A lap counts as **held** if one problem is solved and the movement is done. That is
the whole lap on a bad day, and the streak survives it. A 46-link chain that snaps
on the first missed evening is how people quit in week two.

### Three states, not a checkbox

A problem is *not done*, *solved clean*, or *solved with a hint*. Only a clean solve
counts toward the score; a hinted one counts half and puts itself back on the re-run
list. A tick you were generous with is worse than no tick.

### The clock

Every lap has a timer. On mock-OA days it becomes a 90-minute countdown that hides the
pattern hint, the syntax drill and the evening work — the link to the problem stays,
because the point is to rehearse the conditions, not to make it impossible.

### Forty questions

Ten per project, under **Projects**. Nobody will ask him to revise Second Brain; they
will ask why vector search and not keyword, and how the 70% was measured. Tick one only
when it can be answered out loud, without notes.

## The three stints

1. **Shakedown** (laps 01–07) — reflexes, not revision. Five easy problems a day.
2. **The long stint** (laps 08–35) — pattern by pattern, with a mock OA each Wednesday.
3. **Final stint** (laps 36–46) — mocks, re-runs, and the applications already moving.

## Stats

| Stat | Driven by |
| --- | --- |
| **Strength** | days marked *Moved* — lifetime, weighted to the last 14 |
| **Mind** | clean solves and plan items; a hinted solve is worth half; rust after 3 idle days |
| **Vitality** | days marked *Ate clean*, and the hour the phone went down |

## Where progress is kept

Every mark is written to `localStorage` first, so it is instant and works with no
signal, then pushed to `/api/state` — a serverless function keeping one JSON document
in a Vercel Blob store. A device is paired by entering the sync code once. Per day,
the newest write wins.

Each save writes a new `state-<millis>-<rand>.json` rather than overwriting one path:
the blob CDN serves a cached copy of a stable URL for tens of seconds even with
`s-maxage=0`, which made a read straight after a write return the previous state.

The endpoint takes the code in an `x-carve-pin` header and answers nothing without it.
The code and the blob's secret path segment live in the project's environment —
`CARVE_PIN`, `CARVE_PATH`, `BLOB_READ_WRITE_TOKEN` — and never appear in this repo.

## Running it

One HTML file plus one function. `python3 -m http.server` serves the page on local
storage alone; `vercel dev` adds the API.

Local keys: `readyByFeb1.v1` progress, `readyByFeb1.q` the forty questions,
`readyByFeb1.pin` the sync code.
