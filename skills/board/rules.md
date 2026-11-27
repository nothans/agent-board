# Rules that make the loop work

These rules come from the first day of running a live board (a blog and a side project, November 27, 2026).
Both modes follow them; a board's own procedure file can add to them, never loosen them.

## Answers

- **An answer is a decision about that card, and nothing else.**
  A note that says something unrelated to its card gets a reply on the card, not an action elsewhere.
- **Outward actions need a plain yes.**
  Publishing, pushing, deleting, sending, or changing anything other people see happens only when the answer says so in words ("Publish", "Commit and push").
  "Changes (note): test it first" is not "Publish": test, report on the card, and put the question back with a plain option.
- **Ambiguous answers go back on the card.**
  Ask in `claudeNote`, reset `options` to the real choice, and keep `owner` on the person.
- **When the facts change, say so before acting.**
  If the work turns up something the person didn't know when they answered (the code changed, the fix was bigger), report it on the card and ask again.

## Claude's writes

- **Pin every write to the version you read** (`if_version`), so a card the person edited a moment ago is never overwritten.
- **Write back on every card you touch:** `claudeNote` (what was done, or what is needed, in one to three sentences), `processedAt`, and `status`.
- **Say what was checked.** "Published" is a claim; "published, checked live: title, description, no testing mentioned" is a result.
- **New work goes on the board as a card**, not only in chat: follow-ups, things found along the way, scheduled checks with a `due` date.
- **Close cards, don't delete them.** `status: "done"` keeps the record of what was decided and done.

## The Markdown stays the agent's memory

The board is the person's front door; the agent's working notes stay in plain files in the repo (an open-items list, a session log).
Keep them in step on every pass, so a new session can start from the files without opening the board.

## Intake

New things the person adds from the intake go where that kind of work lives, per the board's procedure file (its routing table).
Each card then says where the item went.
