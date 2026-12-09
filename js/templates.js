/* Paper Trail - draft templates. Templates and information only; the member edits and sends them. */
(function (root) {
  "use strict";
  function v(x, ph) { return (x && String(x).trim()) ? String(x).trim() : "[" + ph + "]"; }
  function d(x, ph) { if (!x) return "[" + ph + "]"; var p = x.split("-"); var m = ["January","February","March","April","May","June","July","August","September","October","November","December"]; return m[+p[1] - 1] + " " + (+p[2]) + ", " + p[0]; }
  function urgentLine(i) { return i.urgency === "urgent" ? "This is an EXPEDITED (urgent) appeal. My doctor has said that waiting could seriously harm my health." : "This is a standard appeal."; }
  var T = [
    { id: "appeal", name: "Appeal letter", to: "Insurer appeals unit (address on your denial letter)", body: function (i) { return [
      "To: " + v(i.insurer, "Insurer") + " Appeals",
      "Re: Appeal of denial dated " + d(i.denialDate, "denial date"),
      "Member: " + v(i.memberName, "your name") + ", Member ID " + v(i.memberId, "member ID"),
      "Reference: " + v(i.refNumber, "denial or authorization number"),
      "",
      "I am appealing the denial of " + v(i.what, "service") + ".",
      urgentLine(i),
      "",
      "1. Please decide this appeal within the time required by NY Insurance Law §4904" + (i.urgency === "urgent" ? " (expedited: §4904(b))" : " (§4904(c))") + ".",
      "2. Please send me, in writing, the clinical review criteria used for the denial (NY Ins. Law §4903(e)).",
      "3. Please send written acknowledgment that you received this appeal, with the date received.",
      "4. Please send all notices to me in writing at the address or portal on file.",
      "",
      "Enclosed: " + v(i.enclosures, "denial letter, doctor's letter, records"),
      "",
      "Sincerely,", v(i.memberName, "your name"), d(i.today, "date") ].join("\n"); } },
    { id: "followup", name: "Follow-up email", to: "Insurer appeals contact or portal message", body: function (i) { return [
      "Subject: Status of appeal " + v(i.refNumber, "appeal number") + " filed " + d(i.appealFiled, "filing date"),
      "",
      "I filed " + (i.urgency === "urgent" ? "an expedited" : "an") + " appeal on " + d(i.appealFiled, "filing date") + (i.confirmationDate ? ", and you confirmed receipt on " + d(i.confirmationDate, "") + (i.confirmationRef ? " (confirmation " + i.confirmationRef + ")" : "") : "") + ".",
      "",
      "Please answer in writing:",
      "1. What is the current status of this appeal?",
      "2. If a decision was made, on what date, and where can I read the decision letter?",
      "3. If no decision was made, on what date do you expect to decide it?",
      "",
      "Please reply in writing. I am keeping a record of this request.",
      "",
      v(i.memberName, "your name") + ", Member ID " + v(i.memberId, "member ID") ].join("\n"); } },
    { id: "chat", name: "Chat script", to: "Insurer member chat", body: function (i) { return [
      "Hello. I have " + (i.appealFiled ? "an appeal filed " + d(i.appealFiled, "") : "a denial dated " + d(i.denialDate, "denial date")) + ", reference " + v(i.refNumber, "number") + ". Please answer each question below in writing in this chat.",
      "1. What is the status of the appeal?",
      "2. What is the decision date, or the expected decision date?",
      "3. Where in my account can I read the decision letter?",
      "4. What clinical criteria were used for the denial?",
      "5. Please confirm the date you received my appeal" + (i.confirmationRef ? " (my confirmation: " + i.confirmationRef + ")" : "") + ".",
      "Please answer by number. I prefer written answers here, not a phone call." ].join("\n"); } },
    { id: "dfs", name: "DFS complaint", to: "NY Department of Financial Services", link: "https://www.dfs.ny.gov/complaint", body: function (i) { return [
      "Insurer: " + v(i.insurer, "Insurer"),
      "Plan type: " + v(i.planLabel, "plan type"),
      "Member: " + v(i.memberName, "your name") + ", Member ID " + v(i.memberId, "member ID"),
      "",
      "What happened (dated facts):",
      "- " + d(i.denialDate, "denial date") + ": " + v(i.what, "service") + " was denied.",
      i.appealFiled ? "- " + d(i.appealFiled, "") + ": I filed " + (i.urgency === "urgent" ? "an expedited" : "a standard") + " internal appeal." : "- [date]: [appeal filed?]",
      i.confirmationDate ? "- " + d(i.confirmationDate, "") + ": the insurer confirmed receipt" + (i.confirmationRef ? " (" + i.confirmationRef + ")" : "") + "." : "",
      "- [Add dated events from your evidence log]",
      "",
      "Deadline: [paste the decision deadline from the Deadlines screen, with its rule].",
      "",
      "What I am asking DFS to do: review whether the insurer met NY Insurance Law §4904 time limits, and whether the denial is deemed reversed under §4904(e).",
      "Attached: denial, appeal, confirmation, evidence log." ].filter(function (x) { return x !== ""; }).join("\n"); } },
    { id: "ag", name: "NY AG Health Care Bureau complaint", to: "NY Attorney General, Health Care Bureau", link: "https://formsnym.ag.ny.gov/OAGOnlineSubmissionForm/faces/OAGHCBHome", body: function (i) { return [
      "Complaint against: " + v(i.insurer, "Insurer"),
      "Service denied: " + v(i.what, "service"),
      "",
      "Dated facts:",
      "- " + d(i.denialDate, "denial date") + ": denial.",
      i.appealFiled ? "- " + d(i.appealFiled, "") + ": appeal filed" + (i.urgency === "urgent" ? " (expedited)" : "") + "." : "- [date]: [appeal]",
      i.confirmationDate ? "- " + d(i.confirmationDate, "") + ": insurer confirmed receipt." : "",
      "- [Counts from your evidence log, e.g. \"'appeal not visible' stated 4 times in 3 chats\"]",
      "",
      "Help requested: a written decision on my appeal and the documents I asked for.",
      "Attached: copies of the documents listed above." ].filter(function (x) { return x !== ""; }).join("\n"); } }
  ];
  root.PTTemplates = T;
  if (typeof module !== "undefined" && module.exports) module.exports = T;
})(typeof window !== "undefined" ? window : globalThis);
