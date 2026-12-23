# CSE content

The question bank and lessons for a Philippine Civil Service Exam (CSE) reviewer.
Content is written as JSON in this folder and served to the app from a Neon Postgres database.

The goal is 40 questions in each of the 17 topics, then 100 in each. `sessions.md` tracks progress.

## What is here

| Path | What it is |
|---|---|
| `questions/` | Questions, one file per topic |
| `lessons/` | Lessons, one file each |
| `stimuli.json` | Tables, figures and passages that questions share |
| `taxonomy.json` | Subtests, topics and skills |
| `scripts/build.mjs` | Checks all content and prints the counts |
| `scripts/load.mjs` | Sends new and changed content to Neon |
| `scripts/blind.mjs` | Shows a topic's questions without the answers, and grades a second solve |
| `.claude/agents/question-reviewer.md` | Claude Code agent that reviews questions independently |
| `.claude/agents/question-resolver.md` | Claude Code agent that settles drafts and judgment calls |
| `.claude/agents/question-auditor.md` | Claude Code agent that tries to prove answers wrong before they go live |
| `.claude/agents/loop-decider.md` | Claude Code agent that decides what to do when the session loop is blocked |
| `sql/01_schema.sql` | Tables, import functions and access rules |
| `sessions.md` | Checklist and rules for writing questions with Claude Code |
| `neon.ts`, `package.json` | Neon project settings |

`.env.local` (database credentials) and `.neon` (project link) stay on your computer and are not in git.

## Add or edit content

1. Edit the JSON files, or run the next session in `sessions.md`.
2. Run `node scripts/build.mjs` (Node 18+, no packages needed). It stops on errors.
3. Run `node scripts/load.mjs --check` to see what would change. It saves nothing.
4. Run `node scripts/load.mjs` to load it. It saves everything or nothing, and rerunning is safe.

The loader compares the JSON with Neon and sends only what is new or changed, so uploads stay small as
the bank grows. It needs `.env.local`, and npm the first time, to put the `pg` driver in a temp folder.

| The loader says | What to do |
|---|---|
| `SAVED` | Nothing. Every question here is in Neon |
| `STOPPED` because existing questions would change | Check the `Updated` and `Status now` lists. If you meant to change them, add `--allow-updates` |
| `OWNER:` and a list of questions | They are `draft` in the JSON but `verified` in Neon, so still live. Set the right status in Neon |

Edit the JSON files, not the tables, so a later import does not overwrite your change.
Never reuse or rename a slug: learner progress will point to it. Deleting a question from
the JSON does not remove it from Neon. To retire one, set its status to `archived` in Neon.

## Status

| Status | Meaning | Learner sees it |
|---|---|---|
| `draft` | Not confirmed yet | No |
| `checked` | Answer confirmed by code or a separate solve | Yes, except as noted below |
| `verified` | Approved by a person | Yes |
| `archived` | Retired, but kept in the database | No |

Filipino questions and all lessons stay hidden until `verified`. General Information questions go live once they
are `checked`, which needs proof from an official source.

Changing a question raises its version and resets its status to the one in the file.
The loader also moves `draft` and `checked` in Neon to match the JSON, so change those two in the JSON.
It never changes the status of an unchanged question that is `verified` or `archived` in Neon.
Lessons always keep their status in Neon.

Drafts are settled by the `question-resolver` agent, not by a person. It keeps, fixes or replaces each one,
and `question-reviewer` checks whatever it rewrote. This happens in the sessions marked **S** in `sessions.md`.
`question-auditor` is the last check before loading. A question that fails goes back to `draft`.
Lessons still need your approval. To see every draft, run this in the Neon SQL Editor:

    select slug, stem from public.questions where status = 'draft' order by slug;

Approve content there after reading it:

    update public.questions set status = 'verified' where slug in ('word-analogy-0001');
    update public.lessons set status = 'verified' where slug = 'assumptions-must-be-true';

To hide a live question, set it to `draft` in the JSON and load it. If it is `verified`, set it to
`draft` in Neon too.

## Connect an app

Read content through the `cse_reader` role. It sees only live content and cannot write.

`DATABASE_URL` signs in as the database owner, who can see drafts and change anything.
Keep it on the server, never in the browser, and switch roles before reading:

    begin;
    set local role cse_reader;
    select id, version, slug, stem from public.questions where topic_id = 'logic';
    commit;

To use the Neon Data API instead, enable it and run `grant cse_reader to authenticated;` once.
Signed-in learners could then read the answers to every live question straight from the API.

The app should:
- Shuffle options and never refer to them by letter.
- Treat `**text**` as bold and escape everything else.
- Save the question `id` and `version` with every attempt. `question_versions` holds the text
  of each version, for questions that are live now.
- Keep `is_correct`, rationales, solutions and `question_versions` on the server until the learner
  answers. `cse_reader` can read them.
- Allow for topics with no live questions yet.
- Show both `title` and `paragraphs` of a passage, with the paragraphs in order. Some questions refer to
  one by position. `Notes` in `sessions.md` records other new formats.
- Mark a component or visual it does not know as unavailable and move on.

## Set up a new database

The current Neon database is already set up. For a new one, run `sql/01_schema.sql` once as the
database owner, put its connection string in `.env.local` as `DATABASE_URL_UNPOOLED`, then run
`node scripts/load.mjs`.
