
import test from "node:test";import assert from "node:assert/strict";import {assessInitialIssues,cleanFixture} from "../src/engine.mjs";
const run=m=>{const f=cleanFixture();m(f);return assessInitialIssues(f)};const has=(r,c)=>r.findings.some(f=>f.code===c);
test("clean READY",()=>assert.equal(run(()=>{}).verdict,"READY"));
test("duplicate entry hold",()=>assert.ok(has(run(f=>delete f.journeys[0].dedupeKey),"duplicate-entry")));
test("qualification delay",()=>assert.ok(has(run(f=>{f.journeys[0].entry="audience";f.journeys[0].segmentTiming="batch"}),"qualification-delay")));
test("stale consent",()=>assert.ok(has(run(f=>f.journeys[0].consentRecheckAfterWait=false),"stale-consent-after-wait")));
test("stale profile",()=>assert.ok(has(run(f=>f.journeys[0].profileFreshnessMinutes=500),"stale-profile-branch")));
test("test mode only",()=>assert.ok(has(run(f=>f.journeys[0].testModeOnly=true),"test-mode-not-production")));
test("event identity",()=>assert.ok(has(run(f=>delete f.events[0].identityKey),"event-without-identity")));
test("schema drift",()=>assert.ok(has(run(f=>f.events[0].schemaVersion="v2"),"schema-version-drift")));
test("replay",()=>assert.ok(has(run(f=>f.events.push({...f.events[0],eventId:"evt-2"})),"duplicate-event-replay")));
test("profile split",()=>assert.ok(has(run(f=>f.profiles.push({profileId:"p-2",email:"maya@example.com",identities:1,primaryIdentity:"crm-2"})),"profile-split")));
test("waterfall reconcile",()=>assert.ok(has(run(f=>f.reports[0].held=4),"waterfall-not-reconciled")));
test("feedback denominator lag",()=>{const r=run(f=>{f.reports[0].delivered=90;delete f.reports[0].denominator;f.reports[0].feedbackLagHours=100});assert.ok(has(r,"feedback-exceeds-sent")&&has(r,"unnamed-denominator")&&has(r,"late-feedback-window"))});
