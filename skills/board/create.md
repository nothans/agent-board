# Create a board (create mode)

A board is a claude.ai artifact page with a small data store behind it.
The page is the same for every board (`board.html` in this skill's folder); the board's content lives in its store, which Claude writes with the `ArtifactData` tool.
The store format is in `store.md`, and the rules for working the board are in `rules.md`, both beside this file; read both first.

Needs: Claude Code signed in to claude.ai, with the `Artifact` and `ArtifactData` tools and the `db` and `user` artifact capabilities.

## Steps

1. **Collect the items.**
   From the Markdown list, the backlog, or the conversation, write one item per decision or task, in the shape of `examples/items.json`:
   - `title`: the decision or task in one line, starting with a verb where it can ("Pick the home page description").
   - `detail`: what the person needs to decide well, in two or three sentences: the facts, the numbers, the trade-off.
     Put short drafts or options in the detail itself.
   - `owner`: the person's name or `"person"` for their calls; `"claude"` for Claude's queue.
   - `options`: two to four answer buttons that each mean one clear thing ("Publish", "Not yet"). Use "(note)" on an option that needs words ("Changes (note)").
     Leave it empty for cards that are notes only, and for scheduled checks.
   - `section`, `order`, and `due` where they help.
     Put anything urgent in its own first section.
2. **Write the settings** in the shape of `examples/config.json`: the title, a one-line intro, and the intake categories, which are the kinds of work this person brings (ask if you don't know them; the intake works without any).
   Set `procedure` to the path of the procedure file from step 6.
3. **Publish the page.**
   In Claude Code, call `Artifact` with `action: "quickstart"` and `intent: "other"` first (the tool's rule for a new artifact).
   Copy `board.html` from this skill's folder to the user's repo (for example `.board/board.html`), change only its `<title>` if they want another name, and publish that file with `capabilities: {"db": {}, "user": {}}`, an `icon` such as `"checklist"`, and a one-sentence `description`.
   Keep the file: republishing the same path keeps the URL.
4. **Seed the store** with one `ArtifactData` `batch` call (up to 50 writes; split larger lists): a `set` of `config/board`, then a `set` of `items/<id>` for each item.
   New documents need no `if_version`.
5. **Check it.** Read one page of `items` back with `ArtifactData` `list`, and open the board with `Artifact` `action: "open"`.
   The page renders from the store, so a successful read means the cards are there.
6. **Write the procedure file** at the path in `config/board.procedure`: the board's URL, what "process the board" does for this person (start from `process.md` beside this file), where each intake category goes (a routing table), and any local rules (which repo files to keep in step).
7. **Tell the person** the link, that it's private to them, and the one phrase that matters: answer on the board, then say "process the board".

## Don'ts

- No secrets, passwords, or private keys on cards.
  Anyone the person shares the board with can read the store.
- Don't hard-code a board's content into the HTML; it goes in the store.
- Don't test-write into a board the person already uses.
  Test the page against a stand-in store (the repo's `test/board.test.mjs`) or a throwaway board.
