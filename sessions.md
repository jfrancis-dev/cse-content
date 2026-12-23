# Question bank sessions

Goal: 40 questions in every topic, then 100 in every topic, for a Philippine Civil Service Exam reviewer.
Each session does **one** unchecked item from the checklist, in order, then stops.

## Start a session

Open a new session in this folder and paste:

> Read sessions.md and do only the next unchecked session, then stop. When the build passes, load the content into the Neon production branch as described there.

## Steps

1. Read this file, `taxonomy.json`, and the first question in `questions/logic.json` (about 45 lines) for the format.
   Don't open other question files in full, `sql/02_content.sql`, or files for other topics.
2. If the topic already has questions, list only what exists, to avoid repeats and find the next slug number:
   `grep -oE '"(slug|skill|stem)": ?"([^"\\]|\\.)*"' questions/<topic>.json`
3. If the topic has no skills in `taxonomy.json`, add 4 to 8.
4. Write the questions in batches of about 20 to `questions/<topic>.json`. Append with a small script in a temp folder
   instead of rewriting the file. Don't print finished questions in the chat.
5. After each batch, run `node scripts/build.mjs`. Fix every error. If two questions look alike, rewrite one.
   It also prints the count per topic.
6. Load into Neon (see below).
7. Tick the session here. Add a line under Notes only if a later session needs it.
8. Report in a few lines: new total, checked and draft counts, and anything the owner must review. Then stop.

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
- `draft`: anything unconfirmed or debatable, and **all** General Information questions.
- `verified`: only the owner sets this.
- General Information (`constitution`, `ra-6713`, `human-rights`, `environment`): look up an official or primary source
  for every question and fill in `source` as {title, url, locator}. Never write facts from memory.

## Load into Neon

- Run all of `sql/02_content.sql` on the production branch, using `DATABASE_URL_UNPOOLED` from `.env.local`
  and the `pg` driver installed in a temp folder, not in this project. Never print credentials.
- Then check that `public.topic_counts` matches the build's counts.
- Don't create branches, run `sql/01_schema.sql`, or change the schema, access rules or statuses in the database.

## Phase 1: every topic to 40

- [x] 1. `word-meaning`: 0 → 40 (write 40), add skills first
- [x] 2. `sentence-completion`: 0 → 40 (write 40), add skills first
- [ ] 3. `error-recognition`: 0 → 40 (write 40), add skills first
- [ ] 4. `sentence-structure`: 0 → 40 (write 40), add skills first
- [ ] 5. `paragraph-organization`: 0 → 40 (write 40), add skills first
- [ ] 6. `reading-comprehension`: 0 → 40 (write 40), add skills first
- [ ] 7. `basic-operations`: 0 → 40 (write 40), add skills first
- [ ] 8. `number-sequence`: 0 → 40 (write 40), add skills first
- [ ] 9. `word-problems`: 0 → 40 (write 40), add skills first
- [ ] 10. `word-analogy`: 8 → 40 (write 32)
- [ ] 11. `logic`: 8 → 40 (write 32)
- [ ] 12. `assumptions`: 7 → 40 (write 33)
- [ ] 13. `data-interpretation`: 7 → 40 (write 33)
- [ ] 14. `constitution`: 0 → 40 (write 40), add skills first, sources required
- [ ] 15. `ra-6713`: 0 → 40 (write 40), add skills first, sources required
- [ ] 16. `human-rights`: 0 → 40 (write 40), add skills first, sources required
- [ ] 17. `environment`: 0 → 40 (write 40), add skills first, sources required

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
- [ ] 44. `constitution`: 40 → 70 (write 30), sources required
- [ ] 45. `constitution`: 70 → 100 (write 30), sources required
- [ ] 46. `ra-6713`: 40 → 70 (write 30), sources required
- [ ] 47. `ra-6713`: 70 → 100 (write 30), sources required
- [ ] 48. `human-rights`: 40 → 70 (write 30), sources required
- [ ] 49. `human-rights`: 70 → 100 (write 30), sources required
- [ ] 50. `environment`: 40 → 70 (write 30), sources required
- [ ] 51. `environment`: 70 → 100 (write 30), sources required

## Notes

Keep this short. Delete lines that are no longer needed.
