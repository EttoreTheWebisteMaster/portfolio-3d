Task: Contact lighting, media compression, leftover checks (2026-11-30); Feeling project being added in parallel.
Branch: fix/contact-light-compression (PRs up to #49 merged; Feeling work still uncommitted in the main folder).
Done: Pages and perf work merged (#32–#48); Contact room lit past the cut; Pausa videos and robot model compressed (new -v2 names, meshopt); back/forward, 375 gallery, prod build checked; Contact robot outline and vanishing bodies fixed, room darkened.
Next: Finish adding projects; then feel test desktop + phone; compress Feeling media; fix GSAP empty-target warning (PageMotion.tsx reduced motion); decide reduced-motion blank video tiles and Contact footer contrast; /ship.
Later: global pass, then repo cleanup (design/ out of git, CI trim); plan first.
TODO: discuss the OG image (+ apple-touch and PNG icons); on deploy set NEXT_PUBLIC_SITE_URL=https://ettoreserra.it; enforce the CSP.
Blocked: none (CI `gemini` job fails on its CLI run, not required).
Files: this branch holds Contact lighting and compression only; Feeling files and the new Pausa thumbnail are uncommitted parallel work.
Decisions: replaced media gets a new filename (30-day cache); videos H.264 CRF 30; ponytail plugin enabled globally; commit body lines ≤100 chars; push needs `-c http.postBuffer=524288000`.
Rejected: `last_update` version variable for cache busting.
