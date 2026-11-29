---
paths: ["src/**"]
---

Production polish pass. At the start of every polish session read `~/.claude/checklists/web-launch.md`, `webgl.md` and `ai-mistakes.md`, plus the Awwwards lens below. This project's polish protocol overrides the global "act, then report" default.

Awwwards 10/10 lens (Design 40, Usability 30, Creativity 20, Content 10): who/what clear in 5 s; no lag or dropped frames; loader that earns its time; obvious navigation; works on mobile and tablet; no console errors; keyboard and reduced-motion paths; fast LCP; consistent type scale and spacing; one memorable idea executed cleanly; real specific content; hover/focus states everywhere; scroll restoration; no layout shift; smooth resize.

- Current design and layout are final. Change only what Ettore asks. Do nothing unprompted.
- For each requested change: small plan first (what, why, files, responsive, a11y, perf, reduced motion, risks), explain choices, wait for OK.
- Per page: read-only audit first, findings table, Ettore picks, then fix.
- No mobile/tablet mockups: adapt what exists.
- Viewports: 375x812, 812x375, 820x1180, 1440x900, 1920x1080. `npm run shot -- /route --scroll=0,50,100` captures all of them. `--only=375,1440` narrows, `--motion` keeps animations on.
- Test back/forward, direct URL load, resize and orientation change. Done = `npm run check` + screenshots reviewed.
