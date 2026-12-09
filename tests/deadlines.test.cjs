// Run: node tests/deadlines.test.cjs
const assert = require("assert");
const D = require("../js/deadlines.js");
function by(r, id) { return r.items.find(x => x.id === id); }
// Sample: expedited appeal filed Mon Nov 16, 2026, confirmed the same day, insured job-based plan.
const r = D.compute({ urgency: "urgent", kind: "preservice", planType: "group-insured", denialReceived: "2026-11-13", appealFiled: "2026-11-16", confirmationDate: "2026-11-16" });
assert.equal(by(r, "peer").due, "2026-11-17");          // 1 business day
assert.equal(by(r, "exp-ny").due, "2026-11-18");        // 2 business days
assert.equal(by(r, "exp-fed").due, "2026-11-19");       // 72 hours (time unknown -> end of day)
assert.equal(by(r, "conf").due, "2026-11-16");
assert.ok(!by(r, "file-ny"));                            // already filed
// With a filing time
const r2 = D.compute({ urgency: "urgent", planType: "group-insured", appealFiled: "2026-11-16", appealTime: "10:15" });
assert.equal(by(r2, "exp-fed").due, "2026-11-19"); assert.equal(by(r2, "exp-fed").dueTime, "10:15");
// Business days skip weekends and Thanksgiving
assert.equal(D.addBusinessDays("2026-11-25", 1), "2026-11-27");
assert.equal(D.addBusinessDays("2026-11-20", 2), "2026-11-24");
assert.ok(D.holidays(2026).includes("2026-11-26"));
// Standard
const s = D.compute({ urgency: "standard", kind: "postservice", planType: "group-insured", appealFiled: "2026-11-16" });
assert.equal(by(s, "ack").due, "2026-12-01"); assert.equal(by(s, "std-ny").due, "2026-12-16"); assert.equal(by(s, "std-fed").due, "2027-01-15");
// Filing windows and external appeal
const f = D.compute({ planType: "group-insured", denialReceived: "2026-11-13" });
assert.equal(by(f, "file-ny").due, "2026-12-28"); assert.equal(by(f, "file-fed").due, "2027-05-12");
const e = D.compute({ urgency: "standard", appealFiled: "2026-09-01", finalDecisionReceived: "2026-10-31" });
assert.equal(by(e, "ext-file").due, "2027-02-28");      // month-end clamp
console.log("deadline tests passed");
console.log(JSON.stringify(r.items.map(x => [x.id, x.due, x.rule]), null, 0));
