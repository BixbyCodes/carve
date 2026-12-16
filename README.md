# carve

A 46-day training tracker, built around a single idea: **you start as an uncarved block of
marble, and the work carves you out.**

Live: https://bixbycodes.github.io/carve/

## What it does

Three inputs drive one figure, drawn procedurally on a `<canvas>`:

| Input | Stat | What it changes |
|---|---|---|
| Training logged | **Strength** | Shoulder width, limb mass, posture, muscle definition |
| Plan items ticked | **Mind** | The constellation above the head, facial definition |
| Clean eating logged | **Vitality** | Stone colour — cold grey and cracked, to warm polished ivory |

Overall progress (`0.5·mind + 0.25·strength + 0.25·vitality`) controls how far the figure has
emerged from the raw block. At zero it is a block of stone with a ghost of a figure etched
inside it. At one hundred it is a finished statue on a plinth.

Strength and vitality are weighted toward the **last 14 days**, so they decay if you stop.
Mind is cumulative, but rusts after three idle days. That is deliberate.

## The plan it tracks

18 Dec 2026 → 1 Feb 2027, in three phases:

1. **Hands steady** (18–24 Dec) — a syntax-reflex week, five easy problems a day in Java.
2. **Full DSA revision** (25 Dec – 24 Jan) — one pattern a day, mock OAs every Thursday.
3. **Interview shape** (25 Jan – 1 Feb) — project grills, mock interviews, applications.

157 named LeetCode problems, each linked. Every day also carries a MERN or project-revision
task tied to real codebases rather than a generic syllabus.

## Running it

It is one HTML file with no build step and no dependencies beyond two Google Fonts.

```sh
open index.html          # or serve the folder however you like
```

Progress is stored in `localStorage` under the key `readyByFeb1.v1`, so it stays on the device.
The same file also runs as a Claude artifact, where it picks up a synced key-value store if one
is available and falls back to `localStorage` if not.

## Stack

Vanilla HTML, CSS and JavaScript. Canvas 2D for the figure. No framework, no bundler.
