Task: real projects done (six); next is the feel test, then the global pass.
Branch: main (clean).
Done: #32–#57 merged; Projects ↔ case study transitions seamless, true-colour TV picture, 3s trailer hold, 5s before thumbnail; case studies for INFN Data Cloud, Pausa, Feeling, The Roaster, Mr Fruitman, External Zone; X after Next project fixed; reduced-motion video tiles show a still; Contact footer contrast measured (min 5.09:1); GSAP and shader-compile console warnings silenced (#57).
Next: feel test desktop + phone.
Later: global pass, then repo cleanup (design/ out of git, CI trim); plan first.
TODO: discuss the OG image (+ apple-touch and PNG icons); on deploy set NEXT_PUBLIC_SITE_URL=https://ettoreserra.it; enforce the CSP; write the README.
Blocked: none (CI `gemini` job fails on its CLI run, not required).
Files: caseStudies.ts (over 400 lines, split per project later), projects.ts, globals.css.
Decisions: replaced media gets a new filename (30-day cache); videos H.264 CRF 30; ponytail plugin enabled globally; commit body lines ≤100 chars; push needs `-c http.postBuffer=524288000`.
Rejected: `last_update` version variable for cache busting.
