---
name: recording-decisions
description: Use before asking the user to choose between options, in every project, when the user makes or changes a decision, when the user mentions the Bloody Opinions app or their decision tree, or when an `opinions` command answers "refused".
---

# Recording decisions

Bloody Opinions is a Mac app that shows the user, per project, what they were asked, what they said yes and no to, and what followed from it. Many Claude and Codex sessions write to it at once. The tree belongs to all of them: read it before you ask, and leave one entry per decision.

Write only through the `opinions` command. The example at the end shows the JSON. Run `opinions help` only when a command says your JSON doesn't fit.

## Each time you need a choice from the user

1. **Look.** `opinions projects`, then `opinions tree PROJECT`. Use the name that is listed, also from a worktree. For a new project use the repository's name.
2. **Compare by meaning.** Another session may have used other words for the same decision.
   - Already answered: follow the answer and don't ask again.
   - Below an `after` line that says "no longer the user's answer": it was agreed under an answer the user has since changed. Don't follow it. If you need it settled, ask it as a new question after the new answer.
   - Waiting, and yours: record the user's answer under its key.
   - Waiting, and another session's (`asked by` names it): the user already has it in front of them there. Don't ask it again. Go on with what doesn't depend on it, and if your work does, tell the user which question is waiting and in which session. If they answer it to you, record it under its key.
   - Not there: go to 3.
3. **Record the question** with `opinions ask`, before or as you put it to the user. `after` is the decision and option that made this question come up, copied exactly from the tree. `seen` is the number the last command on this project printed. When a reply lists what was written meanwhile, compare your next question with that list first. `author` is you and your task, such as `"claude, sync work"`.
4. **Record the answer** with `opinions answer` as soon as the user gives it. `quote` is their exact words. An answer outside the options goes in `other`, also when they want none of them: `"yes":[],"other":"None of these"`.

Run these one after another and read each result before the next. Sent together, the write goes out before you have read the look.

One entry holds one choice. If the user answers only part of what you asked, record that part and leave the rest waiting.

## What belongs there

Choices the user made or has to make. Something you decided yourself goes in your message to them. A question they haven't answered stays waiting, also when you are sure what they will say.

If a question you recorded turns out to be a duplicate or no longer matters, take it back: `opinions withdraw` with `{"project":"shop","key":"backup"}`. Another session's question you withdraw only when the user says so. Answers can't be withdrawn, and a withdrawn key can't be used again.

When the user wants a project called something else, run `opinions rename OLD NEW`. Everything in it moves along.

The user sorts the projects into groups in the window. Run `opinions group PROJECT NAME` only when they ask you to; without `NAME` it takes the project out of its group.

## When it refuses

| It says | Do |
|---|---|
| changed since you looked | Read the new entries it lists. Yours is among them: use that key. It isn't: ask again with the new `seen`. |
| is already recorded | The key is taken. Same decision: use it. Different: pick another key. |
| was already answered | Stop. Tell the user what they said before, in their words, and ask which holds. Send `"change": true` with the current `seen` only after they reply. A fresh answer that differs is not that reply: they may have forgotten the first one. The app keeps both. If it then lists decisions that followed from the old answer, ask the user about each: they are not settled any more. |
| was withdrawn | Pick another key. |
| is now called | The project was renamed. Use the new name, and correct it in the project's `CLAUDE.md` or `AGENTS.md` if the old one is there. |
| there is no project | Check the spelling against the list it prints. |

Repeating a command that went through is harmless.

## Example

```sh
opinions tree shop          # ends with: seen: 12
opinions ask <<'EOF'
{"project":"shop","key":"backup","question":"How are the orders backed up?","seen":12,
 "options":[{"label":"Nightly copy to the NAS"},{"label":"Stream to S3"}],
 "after":{"key":"storage","option":"SQLite"},"author":"claude, deploy scripts"}
EOF
opinions answer <<'EOF'
{"project":"shop","key":"backup","yes":["Nightly copy to the NAS"],"quote":"nas nightly is fine"}
EOF
```

Optional: `"why"` on the question, `"detail"` on an option, `"other":"..."` on an answer.
