---
name: full-auto-videos
description: "make episode/part X" means do the whole pipeline end to end without asking anything
metadata:
  type: feedback
---

When the user says "make episode NN" or "make a video" for a new voice, run the whole pipeline in one go without questions or check-ins: level + transcribe the voice, design the stations, write the code, render check stills, fix what's seen, full chunked render, dense check (frame every 0.7 s), fix and re-render the affected chunks, cover, CLAUDE.md entry, then one final report.

**Why:** the user asked (2026-12-01) "when i say make it then you just do it all together without asking anything", after being annoyed by permission prompts even in auto mode. The project's `.claude/settings.local.json` now uses `defaultMode: bypassPermissions`.

**How to apply:** don't stop to ask about style choices (comic for System design, house style for psychology, see [[system-design-series]]); pick sensible defaults and mention them in the final report. Keep the brand/content rules (no logos, tasteful gags) without asking.
