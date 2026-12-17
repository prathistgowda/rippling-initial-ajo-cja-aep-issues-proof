
// Rippling-era initial AJO/CJA/AEP operational-issues proof (synthetic only).
// Year-appropriate Jan 2021-Jul 2022: early AJO journeys/campaigns, AEP
// profiles/identity/segments, Web SDK events and CJA reporting. Diagnosis of
// why counts, entry, consent and proof disagreed in the initial days.
export function assessInitialIssues({journeys=[],events=[],profiles=[],reports=[]}={}){
 const findings=[];const add=(severity,code,subject,detail,fix)=>findings.push({severity,code,subject,detail,fix});
 if(!journeys.length)add("hold","empty-journey-inventory","inventory","No journey inventory; initial-days issues cannot be isolated","Inventory journeys, entry events, audiences, consent checks and CJA proof first");
 for(const j of journeys){const n=j.name||"unnamed-journey";
  if(j.entry==="event"&&!j.dedupeKey)add("hold","duplicate-entry",n,"Event journey has no dedupe key; retries/replays re-enter the same person","Add event idempotency/dedupe and prove duplicate replay enters once");
  if(j.entry==="audience"&&j.segmentTiming==="batch"&&j.expectedTiming==="streaming")add("hold","qualification-delay",n,"Batch segment is expected to qualify in streaming time; entry appears late or missing","Name evaluation timing honestly or rebuild on streamed events and reconcile entry lag");
  if(!j.consentRecheckAfterWait)add("hold","stale-consent-after-wait",n,"Consent is checked only at entry; a revoke during wait still receives the send","Recheck consent/suppression immediately before every message action");
  if(j.profileFreshnessMinutes>j.maxProfileAgeMinutes)add("conditional","stale-profile-branch",n,`Branch uses profile data ${j.profileFreshnessMinutes}m old against a ${j.maxProfileAgeMinutes}m limit`,"Gate branching on freshness or refresh/re-evaluate before the decision");
  if(j.testModeOnly)add("conditional","test-mode-not-production",n,"Proof exists only in test mode; production identity, consent and feedback paths are unproved","Run controlled production seed proof with consent, identity and feedback reconciliation");
 }
 const seen=new Map();for(const e of events){const k=e.dedupeKey||e.eventId;if(k)seen.set(k,(seen.get(k)||0)+1);
  if(!e.identityKey)add("hold","event-without-identity",e.eventId||"event","Streamed event has no identity key; it cannot attach to the AEP profile or journey","Send a stable identity key in the event and reject unattached events in QA");
  if(e.schemaVersion&&e.expectedSchemaVersion&&e.schemaVersion!==e.expectedSchemaVersion)add("conditional","schema-version-drift",e.eventId||"event",`Event schema ${e.schemaVersion} does not match journey expectation ${e.expectedSchemaVersion}`,"Version the schema, map old fields explicitly and test both versions before publish");
 }
 for(const [k,c] of seen)if(c>1)add("conditional","duplicate-event-replay",k,`Dedupe key replayed ${c} times; entry/count inflation is likely`,"Dedupe at ingestion/journey entry and report replay rate separately");
 const byEmail=new Map();for(const p of profiles){const e=String(p.email||"").toLowerCase();if(e)byEmail.set(e,[...(byEmail.get(e)||[]),p]);
  if(p.identities>1&&!p.primaryIdentity)add("conditional","identity-stitching-ambiguous",p.profileId||e,"Profile carries multiple identities with no primary key; journey and CJA person counts split","Declare primary identity and merge policy; reconcile profile vs person counts");
 }
 for(const [email,rows] of byEmail)if(rows.length>1)add("conditional","profile-split",email,`${rows.length} profiles share one email; audience and waterfall counts inflate`,"Resolve on CRM identity first; shared email is a warning, not a merge rule");
 for(const r of reports){const n=r.name||"report";
  if(r.qualified!==r.sent+r.suppressed+r.held)add("hold","waterfall-not-reconciled",n,`Qualified ${r.qualified} != sent ${r.sent} + suppressed ${r.suppressed} + held ${r.held}`,"Reconcile every qualified person to exactly one disposition with named denominators");
  if(r.delivered+r.bounced>r.sent)add("hold","feedback-exceeds-sent",n,"Delivered + bounced exceeds sent; feedback joins or duplicate events inflate proof","Dedupe feedback by message/person and join on journey/message keys");
  if(!r.denominator)add("conditional","unnamed-denominator",n,"CJA rate has no named denominator; AJO and CJA percentages cannot be compared","Publish denominator definition beside every rate (qualified, sent, delivered or entered)");
  if(r.feedbackLagHours>r.reportWindowHours)add("conditional","late-feedback-window",n,`Feedback lag ${r.feedbackLagHours}h exceeds report window ${r.reportWindowHours}h; early reports undercount`,"State attribution/feedback window and restate after lag closes");
 }
 const holds=findings.filter(f=>f.severity==="hold").length,conditionals=findings.filter(f=>f.severity==="conditional").length;
 return {verdict:holds?"HOLD":conditionals?"CONDITIONAL":"READY",score:Math.max(0,100-holds*20-conditionals*7),summary:{journeys:journeys.length,events:events.length,profiles:profiles.length,reports:reports.length,holds,conditionals,findings:findings.length},findings};
}
export const cleanFixture=()=>({journeys:[{name:"initial-onboarding-journey",entry:"event",dedupeKey:"person+event",segmentTiming:"streaming",expectedTiming:"streaming",consentRecheckAfterWait:true,profileFreshnessMinutes:5,maxProfileAgeMinutes:60,testModeOnly:false}],events:[{eventId:"evt-1",dedupeKey:"crm-1+signup",identityKey:"crm-1",schemaVersion:"v1",expectedSchemaVersion:"v1"}],profiles:[{profileId:"p-1",email:"maya@example.com",identities:1,primaryIdentity:"crm-1"}],reports:[{name:"cja-waterfall",qualified:100,sent:80,suppressed:15,held:5,delivered:76,bounced:4,denominator:"qualified persons",feedbackLagHours:6,reportWindowHours:72}]});
