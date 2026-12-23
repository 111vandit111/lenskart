# Feature ledger

## F-001 Prescription checker
- Date: 2026-12-23
- Status: done
- Why: "validates prescription inputs - left and right eye SPH, CYL, and Axis - against plausible ranges and returns clear, specific errors"
- Decisions: frontend only, no API; errors block and unusual values only warn; off-step values get the nearest value and a "check with your doctor" toast; Axis 0 is an error that suggests 180
- Update 2026-12-23: warnings highlight their inputs in yellow; CYL warning lowered from 4 to 3; result popup (celebrate, double-check, sad); inputs accept only digits, a point, + and -
- Files: src/lib/prescription/*, src/components/prescription/*, src/components/ui/{alert,dialog,field,label,separator,toast}.tsx, src/app/{page,layout}.tsx, package.json, tsconfig.json
- Evidence: `npm run build`, `npx tsc --noEmit`, `npm run lint` pass; `npm test` pass (13 tests); verifier: PASS after one fix round; browser checked in Chrome at 1200px and 320px
- Commit: pending
