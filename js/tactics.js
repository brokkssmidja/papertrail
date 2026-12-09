/* Paper Trail - tactic library seed.
   Each quote is verbatim from a member's saved chat record (typos kept). Names of insurer staff are replaced
   with neutral labels; [square brackets] mark redactions. Dates are day-level. */
(function (root) {
  "use strict";
  function q(date, session, who, channel, sourceType, text, outcome) { var o = { date: date, session: session, who: who, channel: channel, sourceType: sourceType, text: text }; if (outcome) o.outcome = outcome; return o; }
  var C = "chat", ST = "saved chat transcript + screenshot", TX = "saved chat transcript", PT = "page text (no screenshot)";
  var L = [
    { id: "return-no-reply", name: "Rep says they'll return or connect a supervisor; no further message before chat ends",
      quotes: [
        q("2026-12-02", "Chat 2", "Rep A", C, ST, "I am connecting your chat with supervisor.", "Rep A left; no supervisor joined; conversation ended"),
        q("2026-12-04", "Chat 6", "Rep E", C, ST, "I'm sorry for the delay on my part. I am pulling up your account details. Please allow me another minute. I'll be back with you right away.", "no agent message for 32 minutes; Rep E never returned"),
        q("2026-12-07", "Chat 10", "Rep L", C, ST, "Please allow me few minutes to review the details for you.", "no agent message for about 18 minutes; Rep L did not return; 0 of 6 questions answered")
      ],
      counter: "Note the time. Ask the question again in writing in the same chat, and save a screenshot before the chat closes." },
    { id: "review-no-estimate", name: "Says a record review is needed first; declines to give a time estimate",
      quotes: [
        q("2026-12-07", "Chat 8", "Supervisor H", C, ST, "I cannot answer questions 1-6 until I complete the review of the appeal, authorization, and document records."),
        q("2026-12-07", "Chat 8", "Supervisor H", C, ST, "As for how long the review will take, I cannot provide a specific number of minutes."),
        q("2026-12-07", "Chat 8", "Supervisor H", C, ST, "However, I cannot provide written answers to Questions 1-6 until I complete the record review."),
        q("2026-12-07", "Chat 8", "Supervisor H", C, ST, "I am reviewing and it will take some more time.")
      ],
      counter: "Ask for the review result in writing by a stated date, and note the statutory decision deadline in the same message." },
    { id: "not-visible", name: "Says appeal is \"not visible\" or \"not received\" despite the insurer's written confirmation",
      quotes: [
        q("2026-12-04", "Chat 5", "Rep D", C, ST, "I do not see any appeal associated with it."),
        q("2026-12-07", "Chat 8", "Supervisor H", C, ST, "I checked the records currently available to me and, at this time, I do not see an appeal showing as received or on file for appeal number [appeal no.]."),
        q("2026-12-07", "Chat 8", "Supervisor H", C, ST, "However, I cannot verify the appeal from the records available to me today."),
        q("2026-12-07", "Chat 9", "Rep J", C, ST, "At this time, I am unable to locate an appeal on file under appeal number [appeal no.]."),
        q("2026-12-07", "Chat 9", "Supervisor K", C, ST, "under your plan there is no appeal visible for [service]"),
        q("2026-12-07", "Chat 11", "Rep M", C, ST, "I am sorry to inform you that we have not received your appeal."),
        q("2026-12-07", "Chat 11", "Rep M", C, ST, "as we are unable to locate it from Submission ID")
      ],
      facts: "In this case the insurer had sent a written submission confirmation on the day the appeal was filed.",
      counter: "Quote the confirmation's date and submission ID, attach a copy, and ask in writing which record is wrong." },
    { id: "prove-receipt", name: "Asks member to prove receipt of an appeal the insurer confirmed",
      quotes: [
        q("2026-12-07", "Chat 9", "Supervisor K", C, TX, "As you are stating that you have submitted an appeal can you please confirm if you have revied a letter of confirmation for this appeal as generally for all receive appeal a confirmation letter is sent out once the request is received?"),
        q("2026-12-07", "Chat 11", "Rep M", C, ST, "As you are stating that you have submitted an appeal can you please confirm if you have revied a letter of confirmation for this appeal as generally for all receive appeal a confirmation letter is sent out once the request is received?"),
        q("2026-12-07", "Chat 11", "Rep M", C, ST, "If you have received a confirmation letter or reference number for the appeal submission, I would request that you please attach it here in the chat, as we are currently unable to locate the appeal in our system.")
      ],
      facts: "The same question appeared word for word from two different agents in two chats on the same day.",
      counter: "Reply with the confirmation date and ID once, in writing, and ask for the appeal status in writing." },
    { id: "no-docs-no-appeal", name: "Says no documents exist because no appeal is on file",
      quotes: [ q("2026-12-07", "Chat 9", "Supervisor K", C, TX, "As for the appeal I do see your are requesting denial documents But as there is no appeal showing on file ther is no documents available for this.") ],
      counter: "Ask in writing for the decision letter or a written statement that none was issued, with the date." },
    { id: "phone-referral", name: "Refers member to a phone line after a request for written answers",
      quotes: [
        q("2026-12-07", "Chat 9", "Rep J", C, ST, "In this case I will suggest you ask your doctor office to contact our team at provider service line [UHC provider line] and once check with them in regard to your athorization ."),
        q("2026-12-07", "Chat 9", "Supervisor K", C, TX, "hence I will suggest you ask your doctor office to contact our provider service team at [UHC provider line] and once check."),
        q("2026-12-07", "Chat 11", "Rep M", C, PT, "Please help me with your contact number, email address , mailing address and permission to leave voicemail? As I am placing a manual request to process and expdeite the appeal on urgent basis.")
      ],
      facts: "The member had written \"Please answer them in writing here. I do not want a phone call.\" on Dec 4, and asked for explanations in writing in Chats 10 and 11.",
      counter: "State that you want written answers. The insurer must give written notice of decisions (NY Ins. Law §4903(b), §4904(c))." },
    { id: "new-appeal-pointer", name: "Points to a provider peer-to-peer or a new first-level appeal while an appeal is already pending",
      quotes: [
        q("2026-12-07", "Chat 8", "Supervisor H", C, ST, "Your provider may request a peer-to-peer review by calling [UHC peer-to-peer line]. If the denial remains in place, you also have the right to file a first-level appeal within 180 days of the determination.")
      ],
      counter: "Cite the pending appeal's filing date and confirmation, and ask for its status in writing." },
    { id: "delay-on-member", name: "Attributes the delay to the member's repeated questions",
      quotes: [ q("2026-12-07", "Chat 8", "Supervisor H", C, ST, "I am not refusing to answer your questions. However, you need to allow me time to research the records, which I have not been able to do while repeatedly responding to the same request for immediate answers.") ],
      counter: "Log the times of each question and each reply. Counts speak for themselves." },
    { id: "closing-script", name: "Chat closed with \"How else can I help you today?\" after no question was answered",
      quotes: [ q("2026-12-04", "Chat 7", "Rep F", C, ST, "How else can I help you today?", "in the saved record this followed \"[Rep F] has left the conversation\"; none of the six questions was answered") ],
      counter: "Before it closes, post: \"None of questions 1-6 were answered in this chat.\" and save a screenshot." },
    { id: "agent-swap", name: "New agent joins with no notice that the previous agent left, then asks for time to read the prior conversation",
      quotes: [
        q("2026-12-04", "Chat 7", "system", C, ST, "[Rep F] has joined the conversation.", "no notice that the previous rep left"),
        q("2026-12-04", "Chat 7", "Rep F", C, ST, "Please allow me few minutes to read your previous conversation."),
        q("2026-12-07", "Chat 8", "system", C, ST, "[Supervisor H] has joined the conversation.", "no notice that the previous rep left")
      ],
      counter: "Ask each new agent to confirm in writing that they can see the earlier questions." },
    { id: "found-then-ended", name: "Says documentation was found; chat ends before it is described",
      quotes: [ q("2026-12-07", "Chat 11", "Rep M", C, ST, "I have found some documentation on the chat in regards you your appeal please allow me 2-3 minutes to check more on this.", "conversation ended on the insurer's side right after; the documentation was never described") ],
      counter: "Ask in writing what the documentation is, its date, and where you can see it." }
  ];
  root.PTTactics = L;
  if (typeof module !== "undefined" && module.exports) module.exports = L;
})(typeof window !== "undefined" ? window : globalThis);
