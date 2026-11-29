Task: Perf work, copy and motion tweaks, and review fixes pushed to PR #48; not merged.
Branch: perf/audit-fixes
Done: Loader (#32), Navbar (#35), Home (#36, #39), Projects (#37), Case study (#41, #46), About (#42), Contact leave (#43), Page parallax (#44), Hydration fix (#47).
Next: Decide Contact background (exposure 0 past the cut: black now, one-line fix lights the room); feel test on desktop and phone; merge PR #48. After: GSAP NodeList warning (reduced motion, Pausa); production build and performance numbers; gallery at 375; back/forward; global pass.
Blocked: none (CI `gemini` job fails on its CLI run, not required).
Files: none uncommitted.
Decisions: replaced media gets a new filename (30-day cache); ponytail plugin enabled globally, not in project settings; Contact headline fine at 1440 and 375; commit body lines ≤100 chars (commitlint); push needs `-c http.postBuffer=524288000`.
Rejected: `last_update` version variable for cache busting.
