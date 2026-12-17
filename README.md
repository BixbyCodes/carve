# carve

A 46-day tracker that runs from **18 December 2026** to **1 February 2027** — the day
the applications start going out. Three things every day, no more:

- **DSA** — named LeetCode problems, Java, with a syntax drill underneath.
- **Body** — one prescribed activity, building from a 30-minute walk to a 25-minute run.
- **MERN** — one topic to revise and one thing to build, drawn from the projects on the résumé.

A figure drawn on canvas stands beside it and grows stronger as the work is logged.

| Stat | Driven by |
| --- | --- |
| **Strength** | days marked *Moved* — lifetime count and the last 14 days |
| **Mind** | plan items ticked, with rust setting in after three idle days |
| **Vitality** | days marked *Ate clean* and *Slept 7h* |

## The three stints

1. **Shakedown** (laps 01–07) — reflexes, not revision. Five easy problems a day.
2. **The long stint** (laps 08–35) — pattern by pattern, the real revision.
3. **Final stint** (laps 36–46) — mocks and re-runs.

## Where progress is kept

Every tick is written to `localStorage` first, so the page is instant and works with no
signal. It is then pushed to `/api/state`, a serverless function that keeps one JSON
document in a Vercel Blob store. A device is paired by entering the sync code once, after
which the phone and the laptop show the same thing. Per day, the newest write wins.

The endpoint takes the code in an `x-carve-pin` header and answers nothing without it.
Both the code and the blob path live in the project's environment variables —
`CARVE_PIN`, `CARVE_PATH` and `BLOB_READ_WRITE_TOKEN` — and never appear in this repo.

## Running it

It is one HTML file plus one function. Serve the folder (`python3 -m http.server`) and the
page works on local storage alone; `vercel dev` adds the API.

Local keys: `readyByFeb1.v1` holds progress, `readyByFeb1.pin` holds the sync code.
