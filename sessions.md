# Question bank sessions

Goal: 40 questions in every topic, then 100 in every topic, for a Philippine Civil Service Exam reviewer.
Each session does **one** unchecked item from the checklist, in order, then stops.

## Start a session

Open a new session in this folder and paste:

> Read sessions.md and do only the next unchecked session, then stop. When the build passes, load the content into the Neon production branch as described there.

## Steps

1. Read this file, `taxonomy.json`, and the first question in `questions/logic.json` (about 45 lines) for the format.
   Don't open other question files in full, or files for other topics.
2. If the topic already has questions, list only what exists, to avoid repeats and find the next slug number:
   `grep -oE '"(slug|skill|stem)": ?"([^"\\]|\\.)*"' questions/<topic>.json`
3. If the topic has no skills in `taxonomy.json`, add 4 to 8.
4. Write the questions in batches of about 20 to `questions/<topic>.json`. Append with a small script in a temp folder
   instead of rewriting the file. Don't print finished questions in the chat.
5. After each batch, run `node scripts/build.mjs`. Fix every error. If two questions look alike, rewrite one.
   It also prints the count per topic.
6. Audit the new questions (see Audit), then load into Neon (see below). Leave doubtful questions as `draft` and go on: a later settle session handles them.
7. Tick the session here. Add a line under Notes only if a later session needs it.
8. Report in a few lines: new total, checked and draft counts, and any `OWNER:` line. Then stop.

Sessions marked **S** are settle sessions. They write no new questions: follow Settle drafts instead of steps 1 to 5.
The session marked **A** only audits questions that went live before the audit existed.

If you can't finish, leave the build passing, keep the box unticked, and write the current count beside it.

## Question rules

- Original only. Never copy real exams or published reviewers.
- 4 options, exactly 1 defensible answer, believable wrong options, and a rationale for every option.
- Spread questions across the topic's skills and mix difficulty 1 to 5. Don't just swap names or numbers.
- Never refer to options by letter or position: the app shuffles them. Don't let length give the answer away.
- Simple English, with Philippine settings where natural. `**bold**` only, no HTML.
- Slugs continue the numbering, such as `logic-0009`. Never rename, reuse or delete a slug or ID.
- Don't change existing questions unless one is wrong. If so, report it.
- Shared passages, tables and charts go in `stimuli.json`. Allowed kinds: `passage`, `table`, `chart`, `figure_series`.
  Reuse data formats already there. Record any new format under Notes, because the app must support it.

## Status

- `checked`: the answer was confirmed by code, or by solving it again without looking at the key.
  Use code for numerical, data and letter-pattern questions.
- `draft`: anything unconfirmed or debatable, and every General Information question until a settle session confirms it.
- `verified`: only the owner sets this.
- General Information (`constitution`, `ra-6713`, `human-rights`, `environment`): look up an official or primary source
  for every question and fill in `source` as {title, url, locator}. Never write facts from memory.

## Settle drafts

No person reviews drafts. The `question-resolver` agent settles them in the **S** sessions, about 20 at a time.
Everything it confirms goes live, including General Information, if it is relevant to the Civil Service Exam.

1. Give `question-resolver` the draft slugs of the topics that the session names. It keeps, fixes or replaces each one.
2. Give the slugs under `NEEDS REVIEW` to a new `question-reviewer`.
3. Give that review to a new `question-resolver`. It sets the clean ones to `checked` and replaces the others.
   Repeat from 2 until none are left, at most 3 reviews. After that, leave the rest as `draft`, which learners don't see.

## Audit

Every question must pass `question-auditor` before it goes live, because no person reads it first.

- After the review and fixes, or after Settle drafts, give a new `question-auditor` the topic and question numbers.
  Don't tell it what earlier reviews said. Give it about 20 questions at a time.
- It sets failed questions to `draft` and gives the reason under Notes. Don't set them back to `checked` in the same
  session. The next **S** session settles them, and then they are audited again.
- If a question changes after its audit, audit it again before loading.
- Skip questions that are still `draft`.
- If a question is still `draft` after the last **S** session, leave it. Learners don't see it.

## When the loop is blocked

The owner is away, so don't stop to ask. Give `loop-decider` the session, what happened, the exact output and the choices.

- `CONTINUE`: follow its steps.
- `PARK`: leave the box unticked, write "parked:" and the reason beside it, and go on to the next session.
  Try parked sessions once more at the end of the phase. One that is still parked doesn't block Phase 2.
- `STOP`: stop and tell the owner why.
- Put its `NOTE FOR OWNER` under Notes, if there is one.
- More than a quarter of a batch failing the audit counts as blocked only when the batch has 8 or more questions.

## Load into Neon

- `node scripts/load.mjs --check` rehearses the load and saves nothing. Read which questions would be added or updated.
- `node scripts/load.mjs` loads into the production branch (the one in `.env.local`). It runs the build, sends only new
  and changed content, and saves all of it or none. `SAVED` means every question here is in Neon.
- It also moves `draft` and `checked` in Neon to match the JSON. It never touches `verified` or `archived`.
- It stops if an existing question would change. If every question under "Updated" and "Status now" was changed on purpose,
  run it again with `--allow-updates`.
- Report any `OWNER:` line to the owner. Don't fix it in the database.
- Don't write your own load script, and never print credentials.
- Don't create branches, run `sql/01_schema.sql`, or change the schema, access rules or statuses in the database yourself.

## Phase 1: every topic to 40

- [x] 1. `word-meaning`: 0 → 40 (write 40), add skills first
- [x] 2. `sentence-completion`: 0 → 40 (write 40), add skills first
- [x] 3. `error-recognition`: 0 → 40 (write 40), add skills first
- [x] 4. `sentence-structure`: 0 → 40 (write 40), add skills first
- [x] 5. `paragraph-organization`: 0 → 40 (write 40), add skills first
- [x] 6. `reading-comprehension`: 0 → 40 (write 40), add skills first
- [x] 7. `basic-operations`: 0 → 40 (write 40), add skills first
- [x] 8. `number-sequence`: 0 → 40 (write 40), add skills first
- [ ] A1. Audit every `checked` question from before this session, one topic at a time. Note finished topics here: `word-meaning`, `sentence-completion`, `error-recognition`, `sentence-structure`, `paragraph-organization`, `reading-comprehension`, `basic-operations`, `number-sequence`, `logic`, `word-analogy` (all draft)
- [ ] 9. `word-problems`: 0 → 40 (write 40), add skills first
- [ ] 10. `word-analogy`: 8 → 40 (write 32)
- [ ] 11. `logic`: 8 → 40 (write 32)
- [ ] 12. `assumptions`: 7 → 40 (write 33)
- [ ] 13. `data-interpretation`: 7 → 40 (write 33)
- [ ] S1. Settle all drafts outside General Information
- [ ] 14. `constitution`: 0 → 40 (write 40), add skills first, sources required
- [ ] S2. Settle `constitution` drafts
- [ ] 15. `ra-6713`: 0 → 40 (write 40), add skills first, sources required
- [ ] S3. Settle `ra-6713` drafts
- [ ] 16. `human-rights`: 0 → 40 (write 40), add skills first, sources required
- [ ] S4. Settle `human-rights` drafts
- [ ] 17. `environment`: 0 → 40 (write 40), add skills first, sources required
- [ ] S5. Settle `environment` drafts

## Phase 2: every topic to 100

Start only when Phase 1 is fully ticked.

- [ ] 18. `word-meaning`: 40 → 70 (write 30)
- [ ] 19. `word-meaning`: 70 → 100 (write 30)
- [ ] 20. `sentence-completion`: 40 → 70 (write 30)
- [ ] 21. `sentence-completion`: 70 → 100 (write 30)
- [ ] 22. `error-recognition`: 40 → 70 (write 30)
- [ ] 23. `error-recognition`: 70 → 100 (write 30)
- [ ] 24. `sentence-structure`: 40 → 70 (write 30)
- [ ] 25. `sentence-structure`: 70 → 100 (write 30)
- [ ] 26. `paragraph-organization`: 40 → 70 (write 30)
- [ ] 27. `paragraph-organization`: 70 → 100 (write 30)
- [ ] 28. `reading-comprehension`: 40 → 70 (write 30)
- [ ] 29. `reading-comprehension`: 70 → 100 (write 30)
- [ ] 30. `basic-operations`: 40 → 70 (write 30)
- [ ] 31. `basic-operations`: 70 → 100 (write 30)
- [ ] 32. `number-sequence`: 40 → 70 (write 30)
- [ ] 33. `number-sequence`: 70 → 100 (write 30)
- [ ] 34. `word-problems`: 40 → 70 (write 30)
- [ ] 35. `word-problems`: 70 → 100 (write 30)
- [ ] 36. `word-analogy`: 40 → 70 (write 30)
- [ ] 37. `word-analogy`: 70 → 100 (write 30)
- [ ] 38. `logic`: 40 → 70 (write 30)
- [ ] 39. `logic`: 70 → 100 (write 30)
- [ ] 40. `assumptions`: 40 → 70 (write 30)
- [ ] 41. `assumptions`: 70 → 100 (write 30)
- [ ] 42. `data-interpretation`: 40 → 70 (write 30)
- [ ] 43. `data-interpretation`: 70 → 100 (write 30)
- [ ] S6. Settle all drafts outside General Information
- [ ] 44. `constitution`: 40 → 70 (write 30), sources required
- [ ] 45. `constitution`: 70 → 100 (write 30), sources required
- [ ] S7. Settle `constitution` drafts
- [ ] 46. `ra-6713`: 40 → 70 (write 30), sources required
- [ ] 47. `ra-6713`: 70 → 100 (write 30), sources required
- [ ] S8. Settle `ra-6713` drafts
- [ ] 48. `human-rights`: 40 → 70 (write 30), sources required
- [ ] 49. `human-rights`: 70 → 100 (write 30), sources required
- [ ] S9. Settle `human-rights` drafts
- [ ] 50. `environment`: 40 → 70 (write 30), sources required
- [ ] 51. `environment`: 70 → 100 (write 30), sources required
- [ ] S10. Settle `environment` drafts

## Notes

Keep this short. Delete lines that are no longer needed.

- `error-recognition-0020`: draft. Replaced with a new "as ... as" question, which passed its review. S1 can set it to `checked`, then audit it.
- Format: a `passage` in `stimuli.json` has `data` as {title, paragraphs: [text, …]}. The app must show both. Some questions refer to a paragraph by position ("the third paragraph").
- word-meaning-0038 failed audit: the rationale says distaste is a mild dislike; Oxford Pocket says mild, but Merriam-Webster Learner's calls it a strong feeling. Key (Loathing) not in question. Set to draft.
- sentence-completion-0030: failed audit. The rationale for "complaint" says people do not "take" a complaint to something, which is false ("take your complaint to the ombudsman" is standard). Key is fine; fix the rationale.
- error-recognition-0017 failed audit: "prints quiet" is debatable, since Merriam-Webster lists "quiet" as an adverb ("an engine that runs quiet"), so "No error" can be defended.
- logic-0004 failed audit: "Only employees with an ID may enter" is a permission rule, not a fact that nobody else got in, so "It cannot be determined" is also defensible.
- assumptions-0004 failed audit: the rationale for "All applicants who passed the written test were hired" says "Only some of them passed the interview". The stem says "some", which does not mean "only some". Key is correct.
