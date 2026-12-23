# CSE content

The question bank and lessons for the CSE reviewer. Any app can read them from Supabase.

## Set up
1. In the Supabase SQL Editor, run `sql/01_schema.sql` once.
2. Run `sql/02_content.sql`. It ends with a count per topic.

## Add or edit content
1. Edit the files in `questions/`, `lessons/`, `stimuli.json` or `taxonomy.json`.
2. Run `node scripts/build.mjs` (Node 18+, no packages needed). It stops on errors.
3. Run the new `sql/02_content.sql` in Supabase. Rerunning is safe.

Edit the JSON files, not the tables, so a later import does not overwrite your change.
Never reuse or rename a slug: progress will point to it. To retire a question, set its
status to `archived` in Supabase.

## Status
- `draft`: hidden from the learner
- `checked`: the answer was confirmed by code or a separate solve
- `verified`: approved by a person
- `archived`: retired, history kept

General Information and Filipino questions stay hidden until `verified`. Lessons too.
Changing a question raises its version and resets its status to the one in the file.

Approve questions after reading them:

    update public.questions set status = 'verified' where slug in ('word-analogy-0001');

## App rules
- Shuffle options and never refer to them by letter.
- `**text**` means bold. Escape everything else.
- Save the question `id` and `version` with every attempt.
- Mark a component it does not know as unavailable and move on.
