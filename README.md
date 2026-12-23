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
| `scripts/build.mjs` | Checks all content and writes `sql/02_content.sql` |
| `sql/01_schema.sql` | Tables, import functions and access rules |
| `sql/02_content.sql` | Generated content. Do not edit it by hand |
| `sessions.md` | Checklist and rules for writing questions with Claude Code |
| `neon.ts`, `package.json` | Neon project settings |

`.env.local` (database credentials) and `.neon` (project link) stay on your computer and are not in git.

## Add or edit content

1. Edit the JSON files, or run the next session in `sessions.md`.
2. Run `node scripts/build.mjs` (Node 18+, no packages needed). It stops on errors.
3. Run the new `sql/02_content.sql` in the Neon SQL Editor. Rerunning is safe.
   It ends with a count per topic.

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

General Information questions, Filipino questions and all lessons stay hidden until `verified`.

Changing a question raises its version and resets its status to the one in the file.
Unchanged questions keep their status in Neon. Lessons always keep theirs.

Approve content in the Neon SQL Editor after reading it:

    update public.questions set status = 'verified' where slug in ('word-analogy-0001');
    update public.lessons set status = 'verified' where slug = 'assumptions-must-be-true';

## Connect an app

Read content through the `cse_reader` role. It sees only live content and cannot write.

`DATABASE_URL` signs in as the database owner, who can see drafts and change anything.
Keep it on the server, never in the browser, and switch roles before reading:

    begin;
    set local role cse_reader;
    select id, version, slug, stem from public.questions where topic_id = 'logic';
    commit;

To use the Neon Data API instead, enable it and run `grant cse_reader to authenticated;` once.

The app should:
- Shuffle options and never refer to them by letter.
- Treat `**text**` as bold and escape everything else.
- Save the question `id` and `version` with every attempt. `question_versions` holds the text
  of each version, for questions that are live now.
- Mark a component it does not know as unavailable and move on.

## Set up a new database

The current Neon database is already set up. For a new one, run `sql/01_schema.sql` once as the
database owner, then `sql/02_content.sql`.
