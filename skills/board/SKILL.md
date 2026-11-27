---
name: board
description: A board for the person and Claude - a private claude.ai artifact where the person answers open items with buttons and notes and adds new things through an intake form, and Claude reads the answers, does the work, and writes a status back on each card. Create mode turns a list of open items (a Markdown file, a backlog, the decisions piling up in a conversation) into a board; process mode works the answers. Use for "make me a board", "a page where I can answer these", "somewhere to leave notes for you", and for "process the board", "check the board", "I answered the cards".
---

# Board

A board splits the work in two: the person decides on a page made for clicking, and Claude keeps working from plain files and the board's store.
Everything it needs is in this folder:

- `create.md`: create mode, from a list of items to a live board.
- `process.md`: process mode, from the person's answers to work done and cards updated.
- `rules.md`: what an answer can and can't authorize, and how Claude writes back.
  Read it before either mode.
- `store.md`: the store format (`config/board`, `items/<id>`, `answers/<id>`).
- `board.html`: the page, the same for every board.
- `examples/`: a sample `config.json` and `items.json`.

Pick the mode from the request: a list or a "make a board" ask is create mode; "process the board" or answers waiting is process mode.
Both need Claude Code signed in to claude.ai with the `Artifact` and `ArtifactData` tools.
