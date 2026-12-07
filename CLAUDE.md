# Working in this repo

This is the Class 57 graduate journey for the KFUPM GradXThon: an Arabic web app with station
cards, a live 3D stadium and campus, cinematic chapters and a scripted helper. Several Claude
threads build it at the same time, one per workstream. Read `WORKSTREAMS.md` before you start:
it says which folders your stream owns and which contracts you build against.

## Rules for every stream

1. Write only inside the folders your stream owns (`WORKSTREAMS.md`). You may import from any
   folder, but never edit another stream's files.
2. Do not edit `package.json`, the lockfile, configs, `src/contracts`, `src/data`, `src/lib`,
   `src/state`, `src/registry`, `src/app/layout.tsx` or `src/app/page.tsx`. Ask the
   Integration thread for a new library or a contract change.
3. Work on your own branch from `main`, keep pull requests small, start the title with your
   stream number (`[S5] Seat view camera`) and list the feature numbers it delivers.
4. Before a pull request: `npm run check` and `npm run build` must pass. For screens, also run
   `CHROMIUM_PATH=/opt/pw-browsers/chromium npm run e2e` when that browser exists.
5. Values the organizers have not confirmed carry `"estimate": true` in the data. The
   screen shows no estimate or source notes.

## Code style (judges read the code)

1. One file, one job; keep files under about 200 lines.
2. Plain English names that say what a thing is (`todayStation`, `seatViewCamera`).
3. Nothing hardcoded: dates, colleges, gates, lots and texts come from `/data`.
4. Every file opens with a short comment: what it does, which requirement or feature it
   serves, and which stream owns it.
5. The engine (`src/engine`) has no React and no 3D code.
6. No unused or commented-out code. Stubs say "Stub" in their header until filled.
7. Screen text is Arabic; code, comments and commit messages are English.

## Next.js

This is Next.js 16 with the App Router. Read `AGENTS.md` and the guides in
`node_modules/next/dist/docs/` before using a Next.js API you have not checked.
