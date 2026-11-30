---
description: Run the whole Android tablet plan start to finish, resuming where it left off
argument-hint: [optional: phase to start from, or notes]
---

You are taking DaybreakBuilder's Android tablet plan (`docs/plan-android.md`) from where it stands to done.
Arguments: `$ARGUMENTS` (a phase to start from, or notes from the user; notes take priority over this file).

## Resume

1. Read `docs/plan-android.md` (table, *Findings*, *Open questions*) and `.claude/commands/android-phase.md`.
2. Check `git status`, the current branch, and open PRs (`gh pr list`).
3. Work out the next phase: the first row in the table that isn't `done`, unless the arguments name one. If a phase
   branch exists with unmerged work, continue that phase instead of starting a new one.
4. Tell the user in three lines: what's done, which phase is next, and what you need from them for it.

## Loop

For each remaining phase, in table order (phase 5 is not planned: stop before it):

1. Run the phase exactly as `.claude/commands/android-phase.md` describes: load context, plan, **wait for approval**,
   build on the phase's branch, check on the tablet, update the plan.
2. Before you leave the phase, write a handoff in *Findings*: what was done, what is left, what the user still has to
   check, decisions taken. Write it as if the next session knows nothing else, because it might not.
3. Commit. Ask whether to push and open the PR. Each phase gets its own PR.
4. Don't start the next phase until the user says the PR is merged (or tells you to stack the next branch on this
   one), then update `main` and continue.

## Stop and wait for the user at these points (and only these)

- Your plan for each phase is ready.
- A decision in *Open questions* is needed, or anything the ground rules say to ask about (dependencies, renames,
  identifier, file formats, signing).
- A device check you can't do from screenshots or logs.
- Pushing, opening a PR, or anything touching GitHub secrets or the signing key.
- The same failure twice.

Between those points, keep going without asking.

## Keep the session lean

- Use a subagent (Explore) for broad searches through the code; keep only its conclusions.
- Don't paste long build logs into the conversation: filter them (`| tail -40`, `rg error`).
- If the context is getting full or the session may end (usage limit), finish the current step, write the handoff,
  commit, and tell the user to run `/android-run` again in a new session.

## Done

When phase 4 is merged: update the table, write a final summary in *Findings* (what shipped, known limits, what phase
5 would need), and tell the user.
