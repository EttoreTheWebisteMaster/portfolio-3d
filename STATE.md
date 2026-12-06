Task: site live on ettoreserra.it; CSP enforced, repo cleanup, user's final feel test.
Branch: main (clean).
Done: #32–#57 merged; Projects ↔ case study transitions seamless, true-colour TV picture, 3s trailer hold, 5s before thumbnail; case studies for INFN Data Cloud, Pausa, Feeling, The Roaster, Mr Fruitman, External Zone; X after Next project fixed; reduced-motion video tiles show a still; Contact footer contrast measured (min 5.09:1); GSAP and shader-compile console warnings silenced (#57).
Next: user reports feel-test findings; fix them. Then split caseStudies.ts per project.
Later: untrack design/ from git (needs the user: guard hook blocks it); global pass.
TODO: none (OG image, SITE_URL, README done by user).
Blocked: none (CI gemini workflow removed).
Files: caseStudies.ts (over 400 lines, split per project later), projects.ts, globals.css.
Decisions: replaced media gets a new filename (30-day cache); videos H.264 CRF 30; ponytail plugin enabled globally; commit body lines ≤100 chars; push needs `-c http.postBuffer=524288000`.
Rejected: `last_update` version variable for cache busting.
