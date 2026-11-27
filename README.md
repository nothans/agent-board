# Agent Board: shared decisions and understanding between you and Claude Code

You answer open items with buttons and notes on a private claude.ai page; Claude reads the answers, does the work, and writes back on each card what it did and what it checked.

![A board with three of the person's calls: a domain renewal Claude already checked, a home page description answered "B" with a note and waiting for Claude, and a tutorial to publish; above them, an intake form for blog ideas, projects, research, and videos.](media/board.png)

A long Markdown list of open items is good for an agent and bad for a person.
The board splits them: you decide on a page made for clicking, on your phone or desktop, and Claude keeps working from plain files and the board's store.
It runs as a claude.ai artifact, created and processed by one Claude Code skill.
Version 0.1.0, in use on one real board since November 27, 2026.

## Quick start

Copy the skill into your Claude Code skills folder, from a clone of this repo:

```sh
cp -r skills/board ~/.claude/skills/
```

Then, in Claude Code, signed in to claude.ai:

```text
> Make me a board from TODO.md
```

Claude turns each item into a card with two to four answer buttons, publishes the board as a private artifact, fills its store, and gives you the link.
Answer some cards, then:

```text
> process the board
```

## What a pass looks like

From the first afternoon of a real board (a blog and a side project, November 2026):

| You answered | Claude did, and wrote on the card |
|---|---|
| "C" on "Pick the home page description" | Set it in the site's SEO settings, cleared the caches, checked the live page. |
| "Remove ads" | Turned the ad code off, checked three pages for leftover ad scripts. |
| "Changes (note): test it on the Pi" | Ran the tutorial end to end on a Raspberry Pi, found a library bug, fixed the script, then asked "Publish?" again because the code had changed. |
| "Add them" on two missing DNS records | Restored them, checked them from the authoritative name servers. |
| "Retitle it" on an old post with a misleading title | Wrote a new title that leads with the search term, kept the address so links still work. |

Fourteen answers in one pass; the cards that needed a decision came back with a new question instead of a guess.

## Features

- Answer buttons and a notes field on every card; a choice saves on click, a note a moment after you stop typing.
- Three views: your calls, Claude's queue, and done, with counts.
- An intake form for new things, with your own categories ("Blog post idea", "Research", ...), each routed where you say.
- A pill on each card for its state: your call, answered and waiting for Claude, in progress, due on a date, done.
- Claude's note on each card says what it did and what it checked.
- The page's title, intro, and categories live in the board's store, so one `board.html` serves every board.
- Light and dark themes, phone and desktop.

## Limits

- Needs claude.ai artifacts with the `db` and `user` capabilities, and Claude Code with the `Artifact` and `ArtifactData` tools.
- Claude acts only when you ask it to process the board; the page doesn't wake it.
- A board is private to you until you share it.
  Anyone you share it with can read every card.
- About 25,000 documents per board.

## Documentation

- [`skills/board/SKILL.md`](skills/board/SKILL.md): the skill, and which file covers what.
- [`skills/board/create.md`](skills/board/create.md): from a list of items to a live board.
- [`skills/board/process.md`](skills/board/process.md): from your answers to work done and cards updated.
- [`skills/board/rules.md`](skills/board/rules.md): what an answer can and can't authorize.
- [`skills/board/store.md`](skills/board/store.md): the store format.

## Development

The page is tested against an in-memory stand-in for the artifact store:

```sh
cd test && npm ci && npx playwright install chromium && node board.test.mjs
```

It checks the settings, the tab counts, saving a choice and a note, the intake with and without categories, and phone width, and exits 1 on any failure.

## License

MIT
