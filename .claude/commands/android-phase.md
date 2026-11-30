---
description: Build one phase of the Android tablet plan on the 2.5.0-b1 branch
argument-hint: <phase number>
---

Build phase $ARGUMENTS of `docs/plan-android.md`.

1. Read `docs/plan-android.md` (the phase, its workflow and the open questions).
2. Work on branch `2.5.0-b1` (create it from `main` if it doesn't exist). Phases run in order: 1 proof of concept,
   2 tablet UI, 3 player screen, 4 release CI last.
3. Implement only this phase. Run `npm test` and the typecheck.
4. Make **one commit** for the phase, message `Android phase N: <title>`. Do not push and do not open a pull request:
   the user tests on the tablet first (see `/android-run`).
5. Report what changed, what to test on the tablet, and anything left for a later phase.
