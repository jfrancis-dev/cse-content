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
- [x] A1. Audit every `checked` question from before this session, one topic at a time. Note finished topics here: `word-meaning`, `sentence-completion`, `error-recognition`, `sentence-structure`, `paragraph-organization`, `reading-comprehension`, `basic-operations`, `number-sequence`, `logic`, `word-analogy` (all draft), `assumptions` (all draft), `data-interpretation`
- [x] 9. `word-problems`: 0 → 40 (write 40), add skills first
- [x] 10. `word-analogy`: 8 → 40 (write 32)
- [x] 11. `logic`: 8 → 40 (write 32)
- [x] 12. `assumptions`: 7 → 40 (write 33)
- [x] 13. `data-interpretation`: 7 → 40 (write 33)
- [x] S1. Settle all drafts outside General Information
- [x] 14. `constitution`: 0 → 40 (write 40), add skills first, sources required
- [x] S2. Settle `constitution` drafts
- [x] 15. `ra-6713`: 0 → 40 (write 40), add skills first, sources required
- [x] S3. Settle `ra-6713` drafts
- [x] 16. `human-rights`: 0 → 40 (write 40), add skills first, sources required
- [x] S4. Settle `human-rights` drafts
- [x] 17. `environment`: 0 → 40 (write 40), add skills first, sources required
- [x] S5. Settle `environment` drafts

## Phase 2: every topic to 100

Start only when Phase 1 is fully ticked.

- [x] 18. `word-meaning`: 40 → 70 (write 30)
- [x] 19. `word-meaning`: 70 → 100 (write 30)
- [x] 20. `sentence-completion`: 40 → 70 (write 30)
- [x] 21. `sentence-completion`: 70 → 100 (write 30)
- [x] 22. `error-recognition`: 40 → 70 (write 30)
- [x] 23. `error-recognition`: 70 → 100 (write 30)
- [x] 24. `sentence-structure`: 40 → 70 (write 30)
- [x] 25. `sentence-structure`: 70 → 100 (write 30)
- [x] 26. `paragraph-organization`: 40 → 70 (write 30)
- [x] 27. `paragraph-organization`: 70 → 100 (write 30)
- [x] 28. `reading-comprehension`: 40 → 70 (write 30)
- [x] 29. `reading-comprehension`: 70 → 100 (write 30)
- [x] 30. `basic-operations`: 40 → 70 (write 30)
- [x] 31. `basic-operations`: 70 → 100 (write 30)
- [x] 32. `number-sequence`: 40 → 70 (write 30)
- [x] 33. `number-sequence`: 70 → 100 (write 30)
- [x] 34. `word-problems`: 40 → 70 (write 30)
- [x] 35. `word-problems`: 70 → 100 (write 30)
- [x] 36. `word-analogy`: 40 → 70 (write 30)
- [x] 37. `word-analogy`: 70 → 100 (write 30)
- [x] 38. `logic`: 40 → 70 (write 30)
- [x] 39. `logic`: 70 → 100 (write 30)
- [x] 40. `assumptions`: 40 → 70 (write 30)
- [x] 41. `assumptions`: 70 → 100 (write 30)
- [x] 42. `data-interpretation`: 40 → 70 (write 30)
- [x] 43. `data-interpretation`: 70 → 100 (write 30)
- [x] S6. Settle all drafts outside General Information
- [x] 44. `constitution`: 40 → 70 (write 30), sources required
- [x] 45. `constitution`: 70 → 100 (write 30), sources required
- [x] S7. Settle `constitution` drafts
- [x] 46. `ra-6713`: 40 → 70 (write 30), sources required
- [x] 47. `ra-6713`: 70 → 100 (write 30), sources required
- [x] S8. Settle `ra-6713` drafts
- [x] 48. `human-rights`: 40 → 70 (write 30), sources required
- [x] 49. `human-rights`: 70 → 100 (write 30), sources required
- [x] S9. Settle `human-rights` drafts
- [x] 50. `environment`: 40 → 70 (write 30), sources required
- [x] 51. `environment`: 70 → 100 (write 30), sources required
- [x] S10. Settle `environment` drafts

## Notes

Keep this short. Delete lines that are no longer needed.

- Format: a `passage` in `stimuli.json` has `data` as {title, paragraphs: [text, …]}. The app must show both. Some questions refer to a paragraph by position ("the third paragraph").
- Format: a `figure_series` in `stimuli.json` can now have 3, 4 or 5 figures (`logic-0040` has 5). The app must show them all.
- Format: a `chart` in `stimuli.json` has `data` as {type: "bar", "line" or "pie", caption, xLabel, yLabel, unit, labels, series: [{name, values}], alt}. Each series has one value per label. The app must print the value on every bar, point and slice, show a legend when there are 2 series, and draw negative bars below zero (`coop-members-change-bars`).
- Constitution sources: government copy of the 1987 Constitution: https://nlrc.dole.gov.ph/uploads/contents/eLibrary/1987-Constitution.pdf (download with curl, read with `pdftotext -layout`). Second government copy (DBM): https://www.dbm.gov.ph/wp-content/uploads/SPIB-ICIA/6.%201987%20Philippine%20Constitution.pdf. The Official Gazette returns 403.
- Constitution: on 9 December 2026 the Supreme Court (9-5) left the count of “all the Members of the Senate” for an impeachment conviction to the Senate; motions to reconsider were reported pending on 23 December 2026. If the ruling changes, recheck `constitution-0017`, `0024`, `0036` and `0098`.
- RA 6713 sources: law, Ombudsman copy: https://www.ombudsman.gov.ph/docs/republicacts/Republic_Act_No_6713.pdf; second copy (GPPB): https://www.gppb.gov.ph/wp-content/uploads/2023/06/Republic-Act-No.-6713.pdf; Implementing Rules (NCDA copy, a web page): https://ncda.gov.ph/rules-implementing-the-code-of-conduct-and-ethical-standards-for-public-officials-and-employees-republic-act-no-6713/ (all 23 questions on the Rules cite it since 2026-12-24, because the DSWD copy, https://fo1.dswd.gov.ph/wp-content/uploads/2013/07/irr-RA-No-6713.pdf, did not open in five tries that day; the NCDA text was compared with a PDF of the Rules saved on 2026-12-23, which seems to be the DSWD copy, and has the same wording and numbering, so don’t switch back); 2025 SALN rules (CSC MC 14, s. 2025, UP Manila copy): https://hrdo.upm.edu.ph/sites/default/files/2026-01/2025%20SALN%20Guidelines-MC%20and%20Resolution.pdf; its Annex D, list of SALN filing offices (PNU North Luzon copy): https://pnunl.edu.ph/wp-content/uploads/2026/05/SALN-Annexes-2025.pdf; CSC MC 13, s. 2022, on gifts: https://csc.gov.ph/phocadownload/userupload/irmo/mc/2022/MC%20No.%2013%20s.%202022.pdf. Download with curl, read with `pdftotext -layout`.
- RA 6713: Ombudsman Memorandum Circular No. 3, s. 2025 (official scan read in December 2026: https://www.ombudsman.gov.ph/wp-content/uploads/2025/11/Memorandum-Circular-No-3-Series-of-2025.pdf) covers only SALNs filed with the Ombudsman. Section 3(c): existing SALNs on file there “shall not be destroyed”; Section 3(d): copies not earlier than 10 working days after the agencies’ submission deadline. `ra-6713-0060` is not affected, because its SALN is on file with the Civil Service Commission; `0003`, `0032`, `0033` and `0037` were checked and still hold, because they ask about the text of the law.
- Human rights sources: UDHR: https://www.un.org/en/about-us/universal-declaration-of-human-rights; UN Charter: https://www.un.org/en/about-us/un-charter/full-text; ICCPR: https://treaties.un.org/doc/publication/unts/volume%20999/volume-999-i-14668-english.pdf; ICESCR: https://treaties.un.org/doc/Treaties/1976/01/19760103%2009-57%20PM/Ch_IV_03.pdf; CRC: https://treaties.un.org/doc/Treaties/1990/09/19900902%2003-14%20AM/Ch_IV_11p.pdf; CEDAW: https://www.un.org/womenwatch/daw/cedaw/text/econvention.htm; House of Representatives copies of RA 9745, 10353, 9851, 9710, 11188 and 8371: https://docs.congress.hrep.online/legisdocs/ra_14/RA09745.pdf, ra_15/RA10353.pdf, ra_14/RA09851.pdf, ra_14/RA09710.pdf, ra_17/RA11188.pdf, ra_10/RA08371.pdf (same base; all but RA 8371 are scans with no text layer, so search the text on lawphil.net and confirm it against the scan). Constitution, Article XIII, Sections 17 to 19: see Constitution sources. OHCHR and Senate sites return 403.
- Human rights: www.un.org returned 403 to automated checks on 2026-12-24, so `human-rights-0041` to `0044` and `0047` now cite the UN edition of the UDHR on the UN in India site (https://india.un.org/sites/default/files/2023-11/UDHR%202017%20text%20English_print%20%281%29.pdf), and `0059` cites CEDAW in the UN Treaty Series (https://treaties.un.org/doc/publication/unts/volume%201249/volume-1249-i-20378-english.pdf).
- Human rights: tie any question on free and prior informed consent to Section 3(g) of RA 8371, as `human-rights-0025` does, not to the NCIP guidelines (reported revised in 2026; no official copy found). No law amending RA 9745, 10353, 9851, 9710, 11188 or 8371 was found as of December 2026, but no official list of amendments was found to confirm it, so check again.
- Human rights: `human-rights-0087` must keep “He was not deceived” in the stem. The implementing rules of RA 8371 (NCIP Administrative Order No. 1, s. 1998, “Right to Redemption”; WIPO Lex copy: https://www.wipo.int/wipolex/en/text/225827) count the 15 years from the discovery in cases of fraud, but from the transfer in other cases.
- OWNER: a Commission on Human Rights Charter bill (House Bill 11523) passed the House in the 19th Congress and went to the Senate on 11 June 2025. It was filed again in the 20th Congress (House Bills 1798, 3041, 3934 and 6164, which keep the Commission’s “Gender and Child Ombud roles”), and no sign was found on 2026-12-24 that any of them is law. It would not change `human-rights-0061`, `0062` or `0089` to `0091`, which ask only about the Constitution's text. If it becomes law, recheck `0063`, because it could affect the Commission's role under RA 9710, and `0092`, because Article XIII, Section 19 lets the Congress add cases to the Commission's authority.
- Environment sources: House of Representatives copies: https://docs.congress.hrep.online/legisdocs/ra_11/RA09003.pdf, ra_18/RA11898.pdf, ra_11/RA08749.pdf, ra_12/RA09275.pdf, ra_11/RA09147.pdf, ra_17/RA11038.pdf, ra_14/RA09729.pdf, ra_15/RA10174.pdf, ra_14/RA09512.pdf, ra_11/RA09072.pdf (caves), ra_12/RA09175.pdf (chain saws) (same base; RA 9003, 9275 (some pages), 9147, 9072 and 9175 have a text layer, the others are scans, so search the text on lawphil.net and confirm it against the scan; the provisions used in `environment-0008` to `0011` (RA 8749) `0026` (RA 11038) and `0041` to `0070` were compared with the scans); DENR copies: https://apidb.denr.gov.ph/infores/uploads/policy/basicpol/envcode/ra6969.pdf, pd1586.pdf and pd1151.pdf (same base); concepts: https://oceanservice.noaa.gov/facts/eutrophication.html, coral_bleach.html, bluecarbon.html, microplastics.html, watershed.html, acidification.html and invasive.html (same base), https://www.epa.gov/ozone-layer-protection/basic-ozone-layer-science, https://www.epa.gov/acidrain/what-acid-rain, https://www.epa.gov/ground-level-ozone-pollution/ground-level-ozone-basics, https://www.epa.gov/heatislands/learn-about-heat-islands, https://www.epa.gov/smm/sustainable-materials-management-non-hazardous-materials-and-waste-management-hierarchy. Implementing rules of RA 7586 as amended (DAO 2019-05, FAOLEX copy): https://faolex.fao.org/docs/pdf/phi190721.pdf. Other implementing rules, used only to check answers: RA 9003 (DAO 2001-34) phi68080.pdf, RA 9147 (Joint DAO 2004-01) phi157501.pdf and RA 9275 (DAO 2005-10) phi229344.pdf (same FAOLEX base); RA 8749 (DAO 2000-81): https://apidb.denr.gov.ph/infores/uploads/policy/2000/ENV_DAO_2000-81.pdf; RA 6969 (DAO 1992-29): https://www.env.go.jp/en/recycle/asian_net/Country_Information/Law_N_Regulation/Philippines/DAO%201992-29.pdf. The Official Gazette, EMB, BMB and Senate sites return 403. No law amending these after RA 11898 was found as of December 2026, but there is no official list to confirm it, and changes to RA 9003 (waste-to-energy) have been proposed, so check again.
- OWNER: House Bill 9157 (waste-to-energy) passed the House on 20 May 2026. No sign of Senate approval or signing was found on 2026-12-24. If it or a similar bill becomes law, recheck `environment-0010` first, then `0001` to `0007`, `0041` to `0045` and `0072` to `0075`, which rest on RA 9003. Bills to replace RA 9147 are pending too (`0021` to `0025`, `0060`).
- OWNER: Bills in the 20th Congress would create a Department of Water Resources and could move the sewerage and septage program away from the DPWH. No sign was found on 2026-12-24 that any is law. If one passes, recheck `environment-0083`.
- OWNER: A bill to replace PD 1586 (Philippine Environmental Assessment System Act, House Bill 11093) passed the House on 17 December 2024 in the 19th Congress. No sign was found on 2026-12-24 that it became law, or whether it was filed again in the 20th Congress. If such a bill passes, recheck `environment-0066` and `0097` (PD 1586, Section 9), and also `0065` and `0096` (PD 1151, Section 4) if it touches PD 1151.
- Environment: tie any question on removing stalactites or stalagmites to Section 5(c) of RA 9072, as `environment-0057` does, and don’t use “the cave is not significant” as a wrong option. Section 14 of the implementing rules (DAO 2003-29) can be read as barring the permit only when a significant cave would be harmed.
- Environment: avoid Section 33 of RA 8749 (radioactive emissions, PNRI): RA 12305 (18 September 2025) set up a new nuclear safety regulator.
