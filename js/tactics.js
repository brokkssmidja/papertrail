/* Paper Trail - tactic library seed.
   Each quote is verbatim from a member's saved chat record (typos kept). Names of insurer staff are replaced
   with neutral labels; [square brackets] mark redactions. Dates are day-level. */
(function (root) {
  "use strict";
  function q(date, session, who, channel, sourceType, text) { return { date: date, session: session, who: who, channel: channel, sourceType: sourceType, text: text }; }
  var C = "chat", ST = "saved chat transcript + screenshot", TX = "saved chat transcript", PT = "page text (no screenshot)";
  var L = [
    { id: "return-no-reply", name: "Rep says they'll return or connect a supervisor; no further message before chat ends",
      quotes: [
        q("2026-12-02", "Chat 2", "Rep A", C, ST, "I am connecting your chat with supervisor."),
        q("2026-12-04", "Chat 5", "Rep D", C, ST, "Please allow me a moment."),
        q("2026-12-04", "Chat 6", "Rep E", C, ST, "I'm sorry for the delay on my part. I am pulling up your account details. Please allow me another minute. I'll be back with you right away.")
      ],
      counter: "Note the time. Ask the question again in writing in the same chat, and save a screenshot before the chat closes." },
    { id: "minutes-request", name: "Asks for a set number of minutes before answering",
      quotes: [
        q("2026-12-02", "Chat 3", "Rep B", C, ST, "2 to 4 minutes"),
        q("2026-12-04", "Chat 7", "Rep F", C, ST, "Please allow me few minutes to read your previous conversation."),
        q("2026-12-07", "Chat 8", "Rep G", C, ST, "Kindly allow me 2-3 minutes to check the details for you."),
        q("2026-12-07", "Chat 9", "Rep I", C, ST, "I am still checking on it. please allow me 3-4 minutes to help me with accurate information."),
        q("2026-12-07", "Chat 9", "Supervisor K", C, ST, "I will check your prior conversation to help you on chat. Please allow me 2-3 minutes."),
        q("2026-12-07", "Chat 10", "Rep L", C, ST, "Please allow me few minutes to review the details for you."),
        q("2026-12-07", "Chat 11", "Rep M", C, ST, "Please allow me few minutes to review your question."),
        q("2026-12-07", "Chat 11", "Rep M", C, ST, "I completely understand your concern, I am really sorry for the inconvenience caused. Please allow 3-4 minutes to review your account and help you.")
      ],
      facts: "Chat 10: no agent message for about 18 minutes after the request. Chat 6: no agent message for 32 minutes after \"another minute\".",
      counter: "Write down when the minutes run out, then post: \"It has been [X] minutes. Please answer question [N] in writing.\"" },
    { id: "check-no-estimate", name: "Says \"let me check\" or \"I am checking\" with no time estimate",
      quotes: [
        q("2026-12-07", "Chat 9", "Rep J", C, ST, "I understand that you are chatting with us in regard to your authorization for [service] and an appeal for this let me check."),
        q("2026-12-07", "Chat 10", "Rep L", C, ST, "Sure, let me check on it."),
        q("2026-12-07", "Chat 11", "Rep M", C, ST, "I am checking"),
        q("2026-12-07", "Chat 11", "Rep M", C, PT, "I am still checking on it."),
        q("2026-12-07", "Chat 11", "Rep M", C, PT, "I am still checking on it.")
      ],
      counter: "Ask: \"By what time will you answer in writing?\" Log the reply, or that none came." },
    { id: "review-no-estimate", name: "Says a record review is needed first; declines to give a time estimate",
      quotes: [
        q("2026-12-07", "Chat 8", "Supervisor H", C, ST, "That review takes some time, and I don't want to provide incomplete or incorrect information."),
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
        q("2026-12-07", "Chat 8", "Supervisor H", C, ST, "Your provider may request a peer-to-peer review by calling [UHC peer-to-peer line]."),
        q("2026-12-07", "Chat 9", "Rep J", C, ST, "In this case I will suggest you ask your doctor office to contact our team at provider service line [UHC provider line] and once check with them in regard to your athorization ."),
        q("2026-12-07", "Chat 9", "Supervisor K", C, TX, "hence I will suggest you ask your doctor office to contact our provider service team at [UHC provider line] and once check.")
      ],
      counter: "State that you want written answers. The insurer must give written notice of decisions (NY Ins. Law §4903(b), §4904(c))." },
    { id: "new-appeal-pointer", name: "Points to filing a new first-level appeal while an appeal is already pending",
      quotes: [ q("2026-12-07", "Chat 8", "Supervisor H", C, ST, "If the denial remains in place, you also have the right to file a first-level appeal within 180 days of the determination.") ],
      counter: "Cite the pending appeal's filing date and confirmation, and ask for its status in writing." },
    { id: "contact-voicemail", name: "Asks for contact details and voicemail permission after member asked for written answers",
      quotes: [ q("2026-12-07", "Chat 11", "Rep M", C, PT, "Please help me with your contact number, email address , mailing address and permission to leave voicemail? As I am placing a manual request to process and expdeite the appeal on urgent basis.") ],
      counter: "Reply that contact details are on file and you want the answer in writing in the chat or portal." },
    { id: "reframe-dispute", name: "Restates the member's written questions as a dispute about \"handling\"; questions not answered",
      quotes: [ q("2026-12-07", "Chat 8", "Supervisor H", C, ST, "I understand you've referenced a 72-hour deadline and are disputing the handling of the appeal.") ],
      counter: "Repeat the numbered questions unchanged and ask for an answer to each in writing." },
    { id: "delay-on-member", name: "Attributes the delay to the member's repeated questions",
      quotes: [ q("2026-12-07", "Chat 8", "Supervisor H", C, ST, "I am not refusing to answer your questions. However, you need to allow me time to research the records, which I have not been able to do while repeatedly responding to the same request for immediate answers.") ],
      counter: "Log the times of each question and each reply. Counts speak for themselves." },
    { id: "question-for-question", name: "Answers a status question with a question about how the appeal was filed",
      quotes: [ q("2026-12-07", "Chat 9", "Rep J", C, ST, "Could you please confirm how the appeal was submitted (for example, online, mail, fax, or phone) so I can better understand the reference you were provided and direct you appropriately?") ],
      counter: "Answer once with the channel, date and confirmation ID, then repeat the status question." },
    { id: "provider-letter", name: "Mentions a letter sent to the provider; no copy or date given",
      quotes: [ q("2026-12-07", "Chat 9", "Supervisor K", C, TX, "we sent a letter to the provider requiting more information for this service and dis not receive any") ],
      counter: "Ask in writing for the letter's date, recipient and a copy." },
    { id: "pleasantry", name: "Pleasantry message; question not answered in the same message",
      quotes: [
        q("2026-12-07", "Chat 8", "Rep G", C, ST, "Sure! I will try my best to make your day better."),
        q("2026-12-07", "Chat 8", "Supervisor H", C, ST, "Thanks"),
        q("2026-12-07", "Chat 10", "Rep L", C, ST, "Hi [member]! Good afternoon! I hope you had a great day so far!thank you for contacting UnitedHealthcare! My name is [Rep L], and I will be glad to assist you today! How may I assist you today?")
      ],
      counter: "Reply with question 1 only, numbered, and ask for the answer in writing." },
    { id: "closing-script", name: "Chat closed with \"How else can I help you today?\" after no question was answered",
      quotes: [ q("2026-12-04", "Chat 7", "Rep F", C, ST, "How else can I help you today?") ],
      counter: "Before it closes, post: \"None of questions 1-6 were answered in this chat.\" and save a screenshot." },
    { id: "agent-swap", name: "New agent joins with no notice that the previous agent left",
      quotes: [
        q("2026-12-04", "Chat 7", "system", C, ST, "[Rep F] has joined the conversation."),
        q("2026-12-07", "Chat 8", "system", C, ST, "[Supervisor H] has joined the conversation."),
        q("2026-12-07", "Chat 9", "Rep I", C, ST, "let me connect your chat with subject matter expert, I would request you to please stay active in this chat."),
        q("2026-12-07", "Chat 9", "Rep J", C, ST, "In this case let me connect this chat to the supervisor for you.")
      ],
      facts: "Chat 9 had three agents in one session (Rep I, Rep J, Supervisor K).",
      counter: "Ask each new agent to confirm in writing that they can see the earlier questions." },
    { id: "found-then-ended", name: "Says documentation was found; chat ends before it is described",
      quotes: [ q("2026-12-07", "Chat 11", "Rep M", C, ST, "I have found some documentation on the chat in regards you your appeal please allow me 2-3 minutes to check more on this.") ],
      counter: "Ask in writing what the documentation is, its date, and where you can see it." },
    { id: "bot-no-advocate", name: "Bot replies instead of a live advocate during posted live-advocate hours",
      quotes: [
        q("2026-12-07", "Chat 12", "chat bot", C, ST, "For support on this topic, you can connect with a live advocate here Monday–Friday, 7 a.m.–5 p.m. CST."),
        q("2026-12-07", "Chat 12", "chat bot", C, ST, "Just another moment…")
      ],
      facts: "Three requests for a live advocate were made within the posted hours; none connected.",
      counter: "Screenshot the posted hours and the time of your request; send the same questions by portal message or mail." },
    { id: "member-msg-missing", name: "Member's sent message is missing from the insurer's saved chat record",
      quotes: [ q("2026-12-04", "Chat 7", "member", C, "screenshot", "[Rep F], you have had my six questions since 4:55 PM and nothing has been answered. That is not an answer. Questions 1-6 are still unanswered. Please answer them in writing here. I do not want a phone call.") ],
      counter: "Screenshot your own messages as you send them, and compare with the saved record later." }
  ];
  root.PTTactics = L;
  if (typeof module !== "undefined" && module.exports) module.exports = L;
})(typeof window !== "undefined" ? window : globalThis);
