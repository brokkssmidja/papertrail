/* Paper Trail - NY deadline engine. Information, not legal advice.
   Pure functions; no network. Dates are "YYYY-MM-DD" strings, times "HH:MM" (24h). */
(function (root) {
  "use strict";

  var SRC = {
    i4903: "https://www.nysenate.gov/legislation/laws/ISC/4903",
    i4904: "https://www.nysenate.gov/legislation/laws/ISC/4904",
    i4910: "https://www.nysenate.gov/legislation/laws/ISC/4910",
    i4914: "https://www.nysenate.gov/legislation/laws/ISC/4914",
    dfsExt: "https://www.dfs.ny.gov/complaints/file_external_appeal",
    cfr503: "https://www.ecfr.gov/current/title-29/subtitle-B/chapter-XXV/subchapter-F/part-2560/section-2560.503-1",
    cfr136: "https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-B/part-147/section-147.136"
  };

  // ---------- date helpers (UTC-based to avoid DST drift for calendar math) ----------
  function parse(d) { if (!d) return null; var p = d.split("-").map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2])); }
  function fmt(dt) { return dt.toISOString().slice(0, 10); }
  function addDays(d, n) { var x = parse(d); x.setUTCDate(x.getUTCDate() + n); return fmt(x); }
  function addMonths(d, n) {
    var x = parse(d), day = x.getUTCDate();
    var t = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + n, 1));
    var last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
    t.setUTCDate(Math.min(day, last)); return fmt(t);
  }
  function nthWeekday(y, m, wd, n) { // n>0: nth; n=-1: last
    if (n > 0) { var d = new Date(Date.UTC(y, m, 1)); var off = (wd - d.getUTCDay() + 7) % 7; return fmt(new Date(Date.UTC(y, m, 1 + off + 7 * (n - 1)))); }
    var e = new Date(Date.UTC(y, m + 1, 0)); var back = (e.getUTCDay() - wd + 7) % 7; return fmt(new Date(Date.UTC(y, m, e.getUTCDate() - back)));
  }
  function observed(y, m, d) { var x = new Date(Date.UTC(y, m, d)); var w = x.getUTCDay(); if (w === 6) x.setUTCDate(d - 1); if (w === 0) x.setUTCDate(d + 1); return fmt(x); }
  var holidayCache = {};
  // Federal holidays (observed). The statute does not define "business day"; see caveat in app.
  function holidays(y) {
    if (holidayCache[y]) return holidayCache[y];
    var h = [observed(y, 0, 1), nthWeekday(y, 0, 1, 3), nthWeekday(y, 1, 1, 3), nthWeekday(y, 4, 1, -1), observed(y, 5, 19),
      observed(y, 6, 4), nthWeekday(y, 8, 1, 1), nthWeekday(y, 9, 1, 2), observed(y, 10, 11), nthWeekday(y, 10, 4, 4), observed(y, 11, 25)];
    var nextNY = observed(y + 1, 0, 1); if (nextNY.slice(0, 4) === String(y)) h.push(nextNY);
    holidayCache[y] = h; return h;
  }
  function isBusinessDay(d) { var x = parse(d), w = x.getUTCDay(); if (w === 0 || w === 6) return false; return holidays(x.getUTCFullYear()).indexOf(d) < 0; }
  // n business days AFTER day d (day d itself is not counted)
  function addBusinessDays(d, n) { var cur = d, c = 0; while (c < n) { cur = addDays(cur, 1); if (isBusinessDay(cur)) c++; } return cur; }
  function addHours(d, time, h) { // returns {date, time} in local wall-clock terms
    var p = d.split("-").map(Number), t = (time || "23:59").split(":").map(Number);
    var x = new Date(p[0], p[1] - 1, p[2], t[0], t[1]); x = new Date(x.getTime() + h * 3600000);
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    return { date: x.getFullYear() + "-" + pad(x.getMonth() + 1) + "-" + pad(x.getDate()), time: pad(x.getHours()) + ":" + pad(x.getMinutes()) };
  }
  function minDate(a, b) { if (!a) return b; if (!b) return a; return a < b ? a : b; }

  // ---------- rules ----------
  // input: { urgency: "urgent"|"standard"|"unsure", kind: "preservice"|"postservice"|"unsure",
  //          planType: "group-insured"|"group-self"|"individual"|"medicare"|"medicaid"|"unsure",
  //          denialReceived, appealFiled, appealTime, necessaryInfo, confirmationDate, finalDecisionReceived }
  function compute(i) {
    i = i || {};
    var out = [], notes = [];
    var urgent = i.urgency === "urgent";
    var nyApplies = ["group-insured", "individual", "unsure", undefined, ""].indexOf(i.planType) >= 0;
    var fedGroup = ["group-insured", "group-self", "unsure", undefined, ""].indexOf(i.planType) >= 0;
    if (i.planType === "group-self") notes.push("Self-funded job plans usually follow federal rules (ERISA), not NY Insurance Law. NY dates are shown for reference only.");
    if (i.planType === "medicare" || i.planType === "medicaid") notes.push("Medicare and Medicaid plans have their own appeal rules. These NY dates may not apply.");
    var info = i.necessaryInfo || i.appealFiled;
    if (i.appealFiled && !i.necessaryInfo) notes.push("NY clocks run from receipt of the \"necessary information\". The filing date is used as that date.");

    // Filing window for a standard internal appeal
    if (i.denialReceived && !i.appealFiled) {
      out.push({ id: "file-ny", title: "Last day to file an internal appeal (NY floor)", due: addDays(i.denialReceived, 45), basis: "at least 45 days after you receive the denial", unit: "calendar days",
        rule: "NY Ins. Law §4904(c)", url: SRC.i4904, who: "you", note: "Your denial letter may give you longer. Use the later date." });
      if (fedGroup) out.push({ id: "file-fed", title: "Last day to file (federal floor, job-based plans)", due: addDays(i.denialReceived, 180), basis: "at least 180 days after you receive the denial", unit: "calendar days",
        rule: "29 CFR 2560.503-1(h)(3)(i)", url: SRC.cfr503, who: "you" });
    }

    if (i.appealFiled) {
      if (urgent) {
        out.push({ id: "peer", title: "Insurer gives your doctor access to its clinical peer reviewer", due: addBusinessDays(i.appealFiled, 1), basis: "within 1 business day of notice of the expedited appeal", unit: "business days",
          rule: "NY Ins. Law §4904(b)", url: SRC.i4904, who: "insurer" });
        if (nyApplies || i.planType === "group-self") out.push({ id: "exp-ny", decision: true, title: "Expedited appeal decision (NY)", due: addBusinessDays(info, 2), basis: "within 2 business days of receipt of the necessary information", unit: "business days",
          rule: "NY Ins. Law §4904(b)", url: SRC.i4904, who: "insurer", deemed: true });
        if (fedGroup || i.planType === "individual") {
          var h = addHours(i.appealFiled, i.appealTime, 72);
          out.push({ id: "exp-fed", decision: true, title: "Expedited appeal decision (federal 72-hour rule)", due: h.date, dueTime: i.appealTime ? h.time : null, basis: "no later than 72 hours after the insurer receives the appeal" + (i.appealTime ? "" : " (filing time unknown: end of day used)"), unit: "hours",
            rule: i.planType === "individual" ? "45 CFR 147.136(b), applying 29 CFR 2560.503-1(i)(2)(i)" : "29 CFR 2560.503-1(i)(2)(i)", url: i.planType === "individual" ? SRC.cfr136 : SRC.cfr503, who: "insurer" });
        }
        out.push({ id: "ext-exp-file", title: "You may file an expedited external appeal now", due: i.appealFiled, basis: "can be requested at the same time as an expedited internal appeal", unit: "",
          rule: "NY DFS external appeal page", url: SRC.dfsExt, who: "you", option: true, note: "Needs your doctor's attestation that delay would seriously harm your health." });
      } else {
        out.push({ id: "ack", title: "Written acknowledgment of your appeal", due: addDays(i.appealFiled, 15), basis: "within 15 days of filing", unit: "calendar days", rule: "NY Ins. Law §4904(c)", url: SRC.i4904, who: "insurer" });
        out.push({ id: "std-ny", decision: true, title: "Standard appeal decision (NY)", due: addDays(info, 30), basis: "within 30 days of receipt of the necessary information", unit: "calendar days", rule: "NY Ins. Law §4904(c)", url: SRC.i4904, who: "insurer", deemed: true });
        if (fedGroup) {
          var post = i.kind === "postservice";
          out.push({ id: "std-fed", decision: true, title: "Standard appeal decision (federal, " + (post ? "claim already paid for/received" : "care not yet received") + ")", due: addDays(i.appealFiled, post ? 60 : 30), basis: (post ? "60" : "30") + " days after the insurer receives the appeal (one-level review)", unit: "calendar days",
            rule: "29 CFR 2560.503-1(i)(2)(ii)-(iii)", url: SRC.cfr503, who: "insurer" });
        }
      }
      if (i.confirmationDate) {
        out.push({ id: "conf", title: "Insurer confirmed receipt", due: i.confirmationDate, basis: "date on the confirmation you received", unit: "", rule: "Your document", url: "", who: "record" });
      }
    }

    if (i.finalDecisionReceived) {
      out.push({ id: "ext-file", title: "Last day to file an external appeal with NY DFS", due: addMonths(i.finalDecisionReceived, 4), basis: "4 months after you receive the final adverse determination", unit: "months",
        rule: "NY Ins. Law §4914(b)(1)", url: SRC.i4914, who: "you" });
      out.push({ id: "ext-exp-dec", title: "Expedited external appeal decision", due: null, basis: "within 72 hours of the request, if your doctor attests delay is a serious threat", unit: "hours", rule: "NY Ins. Law §4914(b)(3)", url: SRC.i4914, who: "reviewer" });
      out.push({ id: "ext-std-dec", title: "Standard external appeal decision", due: null, basis: "within 30 days of receiving the request (up to 5 more business days if more information is requested)", unit: "days", rule: "NY Ins. Law §4914(b)(2)", url: SRC.i4914, who: "reviewer" });
    }

    out.forEach(function (d) { if (d.deemed) d.note = (d.note ? d.note + " " : "") + "If no decision is made in time, NY law deems the denial reversed (§4904(e))."; });
    return { items: out, notes: notes };
  }

  function status(due, today, dueTime) {
    if (!due) return "info";
    if (due < today) return "past";
    if (due === today) return "today";
    return "upcoming";
  }
  function daysBetween(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }

  var api = { compute: compute, addDays: addDays, addMonths: addMonths, addBusinessDays: addBusinessDays, addHours: addHours, isBusinessDay: isBusinessDay, holidays: holidays, status: status, daysBetween: daysBetween, SRC: SRC, minDate: minDate };
  root.PTDeadlines = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
