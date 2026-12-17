# Rippling Initial AJO / CJA / AEP Issues Proof · Jan 2021–Jul 2022

![Tests](https://img.shields.io/badge/tests-12-brightgreen) ![Synthetic](https://img.shields.io/badge/data-synthetic%20only-orange)

**Live demo (after publish):** https://prathistgowda.github.io/rippling-initial-ajo-cja-aep-issues-proof/

## What this is

The second Rippling-era flagship: not the ACC migration itself, but the
initial-days operational issues after early AJO journeys, AEP profiles and
CJA reporting went live — duplicate entry, batch qualification expected as
streaming, consent revoked during a wait, stale-profile branching, events
without identity, schema drift, replay inflation, profile split, and CJA
waterfalls that do not reconcile to named denominators.

Year-appropriate to Jan 2021–Jul 2022. Rippling is employer context only;
synthetic data, no client data, no invented metrics, no later-era features.

## Expert decision brief

- **Decision:** READY / CONDITIONAL / HOLD before scaling an early AJO journey.
- **Failure seam:** Event identity, segment timing, consent freshness and CJA denominators each pass alone; composed, they double-enter, send late, mail revoked consent, or inflate proof.
- **Proof to demand:** Duplicate replay enters once; consent rechecked after wait; profile freshness gate; qualified = sent + suppressed + held; delivered + bounced ≤ sent; denominator and feedback window named.
- **Hold / rollback trigger:** Duplicate entry, stale consent, unattached events, or unreconciled waterfall. Pause volume, fix the seam, re-prove with seeds.

## Run

```bash
npm start
npm test # 12 tests
```

## Resume skill mapping

Adobe Campaign Developer era (Jan 2021–Jul 2022) moving into AJO/AEP/CJA:
initial AJO campaigns/journeys and issues, AEP identity/segments, Web SDK
events, CJA waterfall reports and dashboards — diagnosed synthetically.
