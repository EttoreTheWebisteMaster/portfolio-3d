Task: Verified the perf work on perf/audit-fixes (npm run check exit 0; dev-server screenshots). Code is uncommitted, nothing pushed.
Branch: perf/audit-fixes
Done: Loader (#32), Navbar (#35), Home (#36, #39), Projects (#37), Case study (#41, #46), About (#42), Contact leave (#43), Page parallax (#44), Hydration fix (#47).
Next: Ettore's feel test (page-move stutter, loader length, phone), then /ship. After: production build and performance numbers; gallery at 375; back/forward; Contact + footer, Transitions, Sound, global pass.
Blocked: none (CI `gemini` job fails on its CLI run, not required).
Files: uncommitted perf work, unrelated edits made 2026-11-29 (Contact credit, Loader countdown, episode hover, Pausa swatches, About glint, Projects screen fix) and harness files.
Decisions: replaced media gets a new filename (30-day cache); ponytail plugin enabled globally, not in project settings; Contact headline fine at 1440 and 375; commit body lines ≤100 chars (commitlint); push needs `-c http.postBuffer=524288000`.
Rejected: `last_update` version variable for cache busting.
