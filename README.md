# رحلة الخريج: Class 57 graduate journey

An Arabic web app that replaces long ceremony messages with a guided journey of 11 stations.
It opens on today's station (Riyadh time) and shows each graduate what to do now, when,
where, and one clear action, with a live 3D stadium and campus, cinematic chapters and a
scripted helper. Built for the KFUPM GradXThon, December 2026.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run check      # lint, type check and unit tests
```

Node 22 or newer. `npm run build && npm run start` serves the production build, and
`npm run e2e` runs the browser tests on phone, tablet and desktop sizes (set
`CHROMIUM_PATH` to use a browser that is already installed).

## How it is built

```text
data/*.json  ->  src/data (checks and normalizes)  ->  src/engine (journey logic)  ->  screens and 3D
```

- `data/`: every date, college, gate, lot and text. Change the JSON and the site follows.
- `src/contracts/`: the shapes all parts agree on.
- `src/data/`: the adapter. The only file to swap when the real portal is connected.
- `src/engine/`: plain TypeScript, no React, tested on all 151 sample graduates.
- `src/components/` and `src/three/`: station cards and the 3D world.

`WORKSTREAMS.md` explains who owns which folder; `CLAUDE.md` holds the repo rules.

## Grading map

Filled in as features land: each criterion points to where to see it in the app and in the code.

| Criterion             | Weight | In the app | In the code                               |
| --------------------- | ------ | ---------- | ----------------------------------------- |
| User experience       | 30%    |            |                                           |
| UI and motion         | 20%    |            |                                           |
| Works on every device | 15%    |            |                                           |
| Creativity            | 15%    |            |                                           |
| System design         | 10%    |            | `src/contracts`, `src/data`, `src/engine` |
| Code quality          | 10%    |            | `tests/`, `CLAUDE.md`                     |
