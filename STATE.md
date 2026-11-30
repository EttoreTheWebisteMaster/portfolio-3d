Task: add real projects one at a time; Feeling and The Roaster done (2026-11-30).
Branch: feat/feeling-roaster-case-studies (#50 merged).
Done: #32–#50 merged; Feeling and The Roaster case studies; X after Next project fixed; reduced-motion video tiles show a still; Contact footer contrast measured (min 5.09:1).
Next: add mr-fruitman (raw assets untracked in public/projects); then feel test desktop + phone; fix GSAP empty-target warning (PageMotion.tsx reduced motion).
Later: global pass, then repo cleanup (design/ out of git, CI trim); plan first.
TODO: discuss the OG image (+ apple-touch and PNG icons); on deploy set NEXT_PUBLIC_SITE_URL=https://ettoreserra.it; enforce the CSP.
Blocked: none (CI `gemini` job fails on its CLI run, not required).
Files: caseStudies.ts (over 400 lines, split per project later), projects.ts, globals.css.
Decisions: replaced media gets a new filename (30-day cache); videos H.264 CRF 30; ponytail plugin enabled globally; commit body lines ≤100 chars; push needs `-c http.postBuffer=524288000`.
Rejected: `last_update` version variable for cache busting.
