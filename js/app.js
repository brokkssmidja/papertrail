/* Paper Trail - app shell. All data stays in this browser (localStorage). */
(function () {
  "use strict";
  var KEY = "papertrail.v1";
  var D = window.PTDeadlines, LIB = window.PTTactics, TPL = window.PTTemplates;
  var state = load();
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) {} return { v: 1, intake: {}, step: 0, events: [] }; }
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
  function $(s, el) { return (el || document).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function todayStr() { var t = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; }; return t.getFullYear() + "-" + p(t.getMonth() + 1) + "-" + p(t.getDate()); }
  function nice(dstr) { if (!dstr) return ""; var p = dstr.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }); }
  function howto(html) { return '<details class="how"><summary>How this works</summary><div>' + html + "</div></details>"; }
  var CAVEAT = '<p class="caveat">Information, not legal advice. Check your plan papers and the linked source.</p>';

  // ---------------- intake ----------------
  var PLAN = { "group-insured": "Job-based plan insured by Oxford/UHC", "group-self": "Job-based plan, employer self-funded", individual: "Individual plan (NY State of Health or direct)", medicare: "Medicare plan", medicaid: "Medicaid plan", unsure: "Not sure" };
  var Q = [
    { k: "what", q: "What was denied?", type: "text", ph: "e.g. a scan, a surgery, a medicine" },
    { k: "kind", q: "Was it denied before or after you got the care?", type: "choice", opts: [["preservice", "Before (prior authorization)"], ["postservice", "After (a claim)"], ["unsure", "Not sure"]] },
    { k: "planType", q: "What kind of plan is it?", type: "choice", opts: Object.keys(PLAN).map(function (k) { return [k, PLAN[k]]; }), hint: "Plan papers may say \"self-funded\" or \"ASO\" if your employer pays claims." },
    { k: "insurer", q: "What is the insurer's name?", type: "text", ph: "e.g. Oxford Health Plans" },
    { k: "denialDate", q: "What date is on the denial?", type: "date" },
    { k: "denialReceived", q: "When did you receive the denial?", type: "date" },
    { k: "urgency", q: "Is it urgent?", type: "choice", opts: [["urgent", "Urgent: my doctor says waiting could seriously harm my health"], ["standard", "Standard"], ["unsure", "Not sure"]] },
    { k: "appealFiled", q: "When did you file your appeal?", type: "datetime", skip: "Not filed yet", hint: "Add the time if you know it." },
    { k: "appealChannel", q: "How did you file it?", type: "choice", opts: [["portal", "Online portal"], ["mail", "Mail"], ["fax", "Fax"], ["phone", "Phone"], ["email", "Email"]], when: function (i) { return !!i.appealFiled; } },
    { k: "confirmationDate", q: "When did the insurer confirm they got it?", type: "date", skip: "No confirmation", extra: { k: "confirmationRef", ph: "Confirmation or reference number (optional)" }, when: function (i) { return !!i.appealFiled; } },
    { k: "finalDecisionReceived", q: "Did you receive a final appeal decision? When?", type: "date", skip: "No decision yet", when: function (i) { return !!i.appealFiled; } },
    { k: "docs", q: "Which documents do you have?", type: "multi", opts: [["denial", "Denial letter"], ["confirmation", "Appeal confirmation"], ["decision", "Appeal decision letter"], ["eob", "Explanation of benefits"], ["criteria", "Clinical criteria used"], ["doctor", "Doctor's letter"]] },
    { k: "memberName", q: "Your name and member ID, for the drafts", type: "text", ph: "Your name", extra: { k: "memberId", ph: "Member ID" }, hint: "Stays on this device." },
    { k: "refNumber", q: "Denial or appeal reference number", type: "text", ph: "From your letter or portal", skip: "Skip" }
  ];
  function visibleQ() { return Q.filter(function (x) { return !x.when || x.when(state.intake); }); }

  function renderIntake(el) {
    var qs = visibleQ(); var i = Math.min(state.step || 0, qs.length);
    if (i >= qs.length) {
      el.innerHTML = '<h1>All set</h1><p class="lead">Your answers are saved on this device.</p>' + summary() +
        '<div class="row"><a class="btn primary" href="#deadlines">See deadlines</a><a class="btn" href="#drafts">Make drafts</a><button class="btn ghost" id="restart">Edit answers</button></div>';
      $("#restart").onclick = function () { state.step = 0; save(); render(); };
      return;
    }
    var q = qs[i], val = state.intake[q.k], h = "";
    h += '<div class="progress" aria-label="Question ' + (i + 1) + " of " + qs.length + '"><span style="width:' + Math.round(100 * i / qs.length) + '%"></span></div>';
    h += '<p class="muted small">Question ' + (i + 1) + " of " + qs.length + "</p>";
    h += '<h1 id="qtitle">' + esc(q.q) + "</h1>";
    if (q.hint) h += '<p class="lead">' + esc(q.hint) + "</p>";
    h += '<form id="qf" class="qf">';
    if (q.type === "text") h += '<input name="a" type="text" autocomplete="off" placeholder="' + esc(q.ph || "") + '" value="' + esc(val || "") + '">';
    if (q.type === "date") h += '<input name="a" type="date" value="' + esc(val || "") + '">';
    if (q.type === "datetime") h += '<input name="a" type="date" value="' + esc(val || "") + '"><input name="t" type="time" value="' + esc(state.intake.appealTime || "") + '" aria-label="Time (optional)">';
    if (q.type === "choice") q.opts.forEach(function (o) { h += '<label class="opt"><input type="radio" name="a" value="' + o[0] + '"' + (val === o[0] ? " checked" : "") + "><span>" + esc(o[1]) + "</span></label>"; });
    if (q.type === "multi") q.opts.forEach(function (o) { h += '<label class="opt"><input type="checkbox" name="a" value="' + o[0] + '"' + ((val || []).indexOf(o[0]) >= 0 ? " checked" : "") + "><span>" + esc(o[1]) + "</span></label>"; });
    if (q.extra) h += '<input name="x" type="text" autocomplete="off" placeholder="' + esc(q.extra.ph) + '" value="' + esc(state.intake[q.extra.k] || "") + '">';
    h += '<div class="row nav"><button type="button" class="btn ghost" id="back"' + (i === 0 ? " disabled" : "") + '>Back</button>';
    if (q.skip) h += '<button type="button" class="btn ghost" id="skip">' + esc(q.skip) + "</button>";
    h += '<button type="submit" class="btn primary" id="next">Next</button></div></form>';
    el.innerHTML = h;
    var f = $("#qf");
    f.onsubmit = function (e) {
      e.preventDefault();
      if (q.type === "multi") state.intake[q.k] = Array.prototype.map.call(f.querySelectorAll("input[name=a]:checked"), function (x) { return x.value; });
      else if (q.type === "choice") { var c = f.querySelector("input[name=a]:checked"); state.intake[q.k] = c ? c.value : ""; }
      else state.intake[q.k] = f.a.value;
      if (q.type === "datetime") state.intake.appealTime = f.t.value;
      if (q.extra) state.intake[q.extra.k] = f.x.value;
      state.step = i + 1; save(); render();
    };
    $("#back").onclick = function () { state.step = Math.max(0, i - 1); save(); render(); };
    if (q.skip) $("#skip").onclick = function () { state.intake[q.k] = ""; if (q.type === "datetime") state.intake.appealTime = ""; state.step = i + 1; save(); render(); };
    var first = f.querySelector("input"); if (first && q.type !== "choice" && q.type !== "multi") first.focus();
  }
  function summary() {
    var i = state.intake, rows = [["Denied", i.what], ["Plan", PLAN[i.planType]], ["Urgent", i.urgency], ["Denial dated", nice(i.denialDate)], ["Appeal filed", i.appealFiled ? nice(i.appealFiled) + (i.appealTime ? " " + i.appealTime : "") : "not yet"], ["Confirmed", nice(i.confirmationDate)], ["Final decision", nice(i.finalDecisionReceived)]];
    return '<dl class="sum">' + rows.filter(function (r) { return r[1]; }).map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("") + "</dl>";
  }

  // ---------------- deadlines ----------------
  function renderDeadlines(el) {
    var i = state.intake, today = todayStr();
    if (!i.denialReceived && !i.appealFiled) { el.innerHTML = "<h1>Deadlines</h1><p class=\"lead\">Answer the intake questions first.</p><a class=\"btn primary\" href=\"#intake\">Start intake</a>"; return; }
    var r = D.compute(i), h = "<h1>Deadlines</h1>" + CAVEAT;
    r.notes.forEach(function (n) { h += '<p class="note">' + esc(n) + "</p>"; });
    h += '<ol class="dl">';
    r.items.forEach(function (it) {
      var fixed = it.who === "record" || it.option, st = fixed ? "info" : D.status(it.due, today), cls = "dl-" + st, tag = "";
      if (it.due && !fixed) { var n = D.daysBetween(today, it.due); tag = st === "past" ? (-n) + " days ago" : st === "today" ? "today" : "in " + n + " days"; }
      h += '<li class="' + cls + '" data-id="' + it.id + '"><div class="dl-top"><span class="who who-' + it.who + '">' + esc(it.who === "record" ? "your record" : it.who) + "</span>" + (tag ? '<span class="tag">' + tag + "</span>" : "") + "</div>";
      h += "<h3>" + esc(it.title) + "</h3>";
      h += '<p class="due">' + (it.due ? esc(nice(it.due)) + (it.dueTime ? " at " + esc(it.dueTime) : "") : "") + "</p>";
      h += '<p class="small">' + esc(it.basis) + (it.url ? ' · <a href="' + it.url + '" target="_blank" rel="noopener">' + esc(it.rule) + "</a>" : "") + "</p>";
      if (st === "past" && it.who === "insurer" && it.decision && !i.finalDecisionReceived) h += '<p class="small fact">No decision is recorded in your intake as of today.</p>';
      if (it.note) h += '<p class="small muted">' + esc(it.note) + "</p>";
      h += "</li>";
    });
    h += "</ol>";
    h += howto("<p>Business days skip weekends and federal holidays. The law does not define \"business day\", so check the date if a state-only holiday falls in the window.</p><p>NY clocks start when the insurer has the \"necessary information\". We use your filing date for that.</p><p>Where NY and federal rules both apply, the earlier date is the one to watch.</p>");
    el.innerHTML = h;
  }

  // ---------------- drafts ----------------
  function renderDrafts(el) {
    var ctx = Object.assign({}, state.intake, { today: todayStr(), planLabel: PLAN[state.intake.planType] });
    var sel = location.hash.split("/")[1] || TPL[0].id, t = TPL.filter(function (x) { return x.id === sel; })[0] || TPL[0];
    var h = "<h1>Drafts</h1><p class=\"lead\">Templates filled from your answers. Edit, then send them yourself.</p>";
    h += '<div class="tabs" role="tablist">' + TPL.map(function (x) { return '<a role="tab" href="#drafts/' + x.id + '" class="' + (x.id === t.id ? "on" : "") + '">' + esc(x.name) + "</a>"; }).join("") + "</div>";
    h += '<p class="small muted">To: ' + esc(t.to) + (t.link ? ' · <a href="' + t.link + '" target="_blank" rel="noopener">open form</a>' : "") + "</p>";
    h += '<textarea id="draft" rows="16" spellcheck="true">' + esc(t.body(ctx)) + "</textarea>";
    h += '<div class="row"><button class="btn primary" id="copy">Copy</button><span id="copied" class="muted small" aria-live="polite"></span></div>' + CAVEAT;
    h += howto("<p>[Square brackets] mark things to fill in. Nothing is sent from this app.</p><p>Keep a copy of what you send and add it to your evidence log.</p>");
    el.innerHTML = h;
    $("#copy").onclick = function () {
      var ta = $("#draft"), done = function () { $("#copied").textContent = "Copied"; };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(ta.value).then(done, function () { ta.select(); document.execCommand("copy"); done(); });
      else { ta.select(); document.execCommand("copy"); done(); }
    };
  }

  // ---------------- evidence log ----------------
  function libName(id) { var t = LIB.filter(function (x) { return x.id === id; })[0]; return t ? t.name : id; }
  function countsByTag(events) {
    var m = {};
    events.forEach(function (e) { if (!e.tag) return; var c = m[e.tag] || (m[e.tag] = { n: 0, s: {} }); c.n++; c.s[e.session || (e.date + " " + e.channel)] = 1; });
    return Object.keys(m).map(function (k) { return { tag: k, n: m[k].n, sessions: Object.keys(m[k].s).length }; }).sort(function (a, b) { return b.n - a.n; });
  }
  function times(n) { return n + (n === 1 ? " time" : " times"); }
  function renderLog(el) {
    var ev = state.events.slice().sort(function (a, b) { return (b.date + (b.time || "")).localeCompare(a.date + (a.time || "")); });
    var h = "<h1>Evidence log</h1><p class=\"lead\">Record what was said, word for word, with where it came from.</p>";
    h += '<details class="card" id="addbox"' + (ev.length ? "" : " open") + '><summary class="btn primary">Add an event</summary><form id="evf" class="evf">';
    h += '<label>Date<input type="date" name="date" required value="' + todayStr() + '"></label>';
    h += '<label>Channel<select name="channel"><option>chat</option><option>phone</option><option>letter</option><option>portal</option><option>email</option><option>fax</option></select></label>';
    h += '<label>Chat or call reference<input name="session" placeholder="e.g. Chat 3, or call ref"></label>';
    h += '<label>Who said it<input name="who" placeholder="e.g. Rep A, Supervisor B"></label>';
    h += '<label class="full">Exact words<textarea name="quote" rows="3" required placeholder="Paste the exact words"></textarea></label>';
    h += '<label>Source type<select name="sourceType"><option>transcript</option><option>screenshot</option><option>letter</option><option>recording</option><option>email</option><option>portal page</option></select></label>';
    h += '<label>Source file or reference<input name="source" placeholder="e.g. chat-3.png"></label>';
    h += '<label class="full">Pattern (optional)<select name="tag"><option value="">None</option>' + LIB.map(function (t) { return '<option value="' + t.id + '">' + esc(t.name) + "</option>"; }).join("") + "</select></label>";
    h += '<button class="btn primary" type="submit">Save event</button></form></details>';
    var c = countsByTag(state.events);
    h += "<h2>Counts</h2>";
    h += c.length ? '<ul class="counts">' + c.map(function (x) { return '<li><b>' + esc(libName(x.tag)) + "</b>: " + times(x.n) + " across " + x.sessions + (x.sessions === 1 ? " chat/call" : " chats/calls") + "</li>"; }).join("") + "</ul>" : '<p class="muted">No tagged events yet.</p>';
    h += "<h2>Timeline</h2>";
    if (!ev.length) h += '<p class="muted">No events yet.</p>';
    var last = "";
    h += '<ol class="tl">';
    ev.forEach(function (e) {
      if (e.date !== last) { h += '<li class="tl-day">' + esc(nice(e.date)) + "</li>"; last = e.date; }
      h += '<li class="tl-ev"><div class="meta">' + esc([e.channel, e.session, e.who].filter(Boolean).join(" · ")) + '</div><blockquote>' + esc(e.quote) + "</blockquote>";
      h += '<div class="meta small">' + esc(e.sourceType) + (e.source ? ": " + esc(e.source) : "") + (e.tag ? ' · <span class="pill">' + esc(libName(e.tag)) + "</span>" : "") + ' <button class="link del" data-id="' + e.id + '">Delete</button></div></li>';
    });
    h += "</ol>";
    h += howto("<p>Copy the words exactly, typos included. Add the screenshot or file name so you can find the proof later.</p><p>Counts group events by the chat or call reference.</p>");
    el.innerHTML = h;
    $("#evf").onsubmit = function (e) {
      e.preventDefault(); var f = e.target, o = { id: "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) };
      ["date", "channel", "session", "who", "quote", "sourceType", "source", "tag"].forEach(function (k) { o[k] = f[k].value.trim(); });
      state.events.push(o); save(); render();
    };
    Array.prototype.forEach.call(el.querySelectorAll(".del"), function (b) { b.onclick = function () { if (confirm("Delete this event?")) { state.events = state.events.filter(function (x) { return x.id !== b.dataset.id; }); save(); render(); } }; });
  }

  // ---------------- library ----------------
  function renderLibrary(el) {
    var mine = {}; countsByTag(state.events).forEach(function (c) { mine[c.tag] = c; });
    var h = "<h1>Pattern library</h1><p class=\"lead\">Documented behaviors, each with its verbatim source.</p><ul class=\"lib\">";
    LIB.forEach(function (t) {
      var sess = {}; t.quotes.forEach(function (q) { sess[q.session] = 1; }); var ns = Object.keys(sess).length;
      h += '<li><details><summary><span class="lt">' + esc(t.name) + '</span><span class="lc">' + t.quotes.length + " quote" + (t.quotes.length === 1 ? "" : "s") + " · " + ns + " chat" + (ns === 1 ? "" : "s") + (mine[t.id] ? " · your log: " + mine[t.id].n : "") + "</span></summary>";
      h += '<p class="todo"><b>What you can do:</b> ' + esc(t.counter) + "</p>";
      if (t.facts) h += '<p class="small muted">' + esc(t.facts) + "</p>";
      h += '<ol class="quotes">' + t.quotes.map(function (q) { return '<li><blockquote>' + esc(q.text) + '</blockquote><div class="meta small">' + esc(nice(q.date)) + " · " + esc(q.channel) + " · " + esc(q.session) + " · " + esc(q.who) + " · " + esc(q.sourceType) + (q.outcome ? " · " + esc(q.outcome) : "") + "</div></li>"; }).join("") + "</ol></details></li>";
    });
    h += "</ul>" + howto("<p>Seed entries come from one member's saved chat records, with names replaced by labels like \"Rep A\". [Brackets] mark redactions.</p><p>Only verbatim, dated quotes are included. Tag your own log events to see your counts here.</p>");
    el.innerHTML = h;
  }

  // ---------------- home + data ----------------
  function renderHome(el) {
    var i = state.intake, r = (i.denialReceived || i.appealFiled) ? D.compute(i) : null, today = todayStr(), next = null;
    if (r) r.items.forEach(function (it) { if (it.due && it.due >= today && it.who !== "record" && !it.option && (!next || it.due < next.due)) next = it; });
    var h = "<h1>Paper Trail</h1><p class=\"lead\">Keep track of a health insurance denial, step by step.</p>";
    h += '<div class="cards">';
    h += card("#intake", "1", state.step ? "Your case" : "Start here", state.step ? (i.what ? esc(i.what) : "Continue intake") : "A few plain questions");
    h += card("#deadlines", "2", "Deadlines", next ? "Next: " + esc(nice(next.due)) : "NY appeal time limits");
    h += card("#drafts", "3", "Drafts", "Letters, emails, chat script, complaints");
    h += card("#log", "4", "Evidence log", state.events.length + " event" + (state.events.length === 1 ? "" : "s") + " recorded");
    h += card("#library", "5", "Pattern library", LIB.length + " documented patterns");
    h += "</div>";
    h += '<div class="row data"><button class="btn ghost" id="exp">Export</button><label class="btn ghost">Import<input type="file" id="imp" accept="application/json" hidden></label></div>';
    h += '<p class="small muted">Everything stays on this device. Nothing is sent anywhere.</p>';
    h += howto("<p>Your answers and log are saved in this browser only. Export makes a file you can keep or move to another device.</p><p>This is information, not legal advice.</p>");
    el.innerHTML = h;
    $("#exp").onclick = function () {
      var b = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }), a = document.createElement("a");
      a.href = URL.createObjectURL(b); a.download = "papertrail-" + todayStr() + ".json"; document.body.appendChild(a); a.click(); a.remove();
    };
    $("#imp").onchange = function (e) {
      var f = e.target.files[0]; if (!f) return; var rd = new FileReader();
      rd.onload = function () { try { var s = JSON.parse(rd.result); if (s.v !== 1 || !s.intake || !Array.isArray(s.events)) throw 0; if (confirm("Replace what is on this device with the imported file?")) { state = s; save(); render(); } } catch (x) { alert("That file is not a Paper Trail export."); } };
      rd.readAsText(f);
    };
  }
  function card(href, n, t, s) { return '<a class="card nav-card" href="' + href + '"><span class="num">' + n + "</span><span><b>" + t + "</b><br><span class=\"small muted\">" + s + "</span></span></a>"; }

  var R = { home: renderHome, intake: renderIntake, deadlines: renderDeadlines, drafts: renderDrafts, log: renderLog, library: renderLibrary };
  function render() {
    var route = (location.hash.slice(1).split("/")[0]) || "home"; if (!R[route]) route = "home";
    Array.prototype.forEach.call(document.querySelectorAll("nav a"), function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + route); });
    R[route]($("#main")); window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", render);
  render();
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("./sw.js").catch(function () {});
})();
