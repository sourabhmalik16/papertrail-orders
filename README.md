# PaperTrail orders

Order tracking for an operations team, plus a page where customers can check their own order.
Built with Next.js, TypeScript, Prisma and SQLite.

## Run it

You need Node 22.12 or newer.

```bash
npm install
npm run dev     # creates the database, loads orders.json, serves http://localhost:3000
npm test
```

`npm run db:reset` puts the sample data back.

| Page | What it is for |
| --- | --- |
| `/` | Every order with its stage, due date and timing, as a list or a board. Search, or filter by stage, late or at risk. |
| `/orders/PT-1001` | One order: move it on, hold it, release it, see its history. |
| `/today` | Part 2: which 10 orders to work on. |
| `/track` | The customer page. Try `PT-1003` with `mei.tanaka@example.com`. |

"Today" is set once, in `lib/clock.ts`.

## Where things are

- `lib/workingDays.ts`: working day arithmetic
- `lib/orders.ts`: due dates, late and at risk, duplicates
- `lib/moves.ts`: every rule about changing stage, and the write to the history
- `lib/tracking.ts`: the only fields a customer can receive
- `lib/dailyPicks.ts`: Part 2
- `lib/dueRail.ts`: groups open orders by due date for the strip at the top of the orders page
- `tests/`: the rules above, run against a real temporary SQLite database

Moves go through one endpoint, `POST /api/orders/:reference/moves`:

```json
{ "action": "advance", "to": "DOCS_CHECKED", "by": "Ravi" }
{ "action": "hold", "reason": "Name mismatch", "by": "Ravi" }
{ "action": "release", "by": "Ravi" }
```

The caller names the stage it expects to move to, so a double click or an out-of-date page can't
push an order two stages.

## Choices where the rules or data were unclear

**Rules**

- **Late and at risk use our service target, not the customer's date.** That is how the brief defines
  the due date. If the customer needs it sooner, the list says so next to the due date.
- **A hold does not pause the clock.** The customer is still waiting, and pausing would hide old holds.
- **After a hold, "since" is the day the order came back**, because that is when it re-entered the stage.
- **History starts with changes made in this app.** I did not invent entries for the sample data.
  Entries use the pretend date with the real time of day.

**Data**

- **PT-1003** has capitals and a trailing space in its email. Emails are tidied on import and on lookup.
- **PT-1007 and PT-1008** look like the same order twice. Both are kept and flagged, because one
  customer can really need two, and deleting an order is worse than checking.
- **PT-1009** is on hold with no reason. It is imported and flagged. New holds must have one.
- **PT-1006** arrived on a Saturday, so its day 1 is Monday.
- **PT-1011** is on track for our target (22 Jan) but the customer needs it on 14 Jan.
- Unknown services, unknown stages or impossible dates stop the import instead of being guessed.

**What customers don't see**

- The hold reason, since staff write it for each other. They see that the order is paused and to contact us.
- Staff names, internal stage names, the history and the words "late" or "at risk".
- A target date that has already passed. They see an apology for the delay instead.
- Whether a reference exists. A wrong email and an unknown reference get the same message.

## Part 2: which 10 orders?

**How it picks.** For each open order: working days left, minus steps still to do. The lowest numbers
come first. The deadline is our target or the customer's date, whichever is sooner. Due date alone
isn't enough: an order due tomorrow with four steps left is in more trouble than one that only needs
delivering. Held and submitted orders stay in the list, because chasing is work too, so each pick says
what to do next.

**Where it picks badly.** It puts the most overdue orders first, even when they are stuck. If ten
orders are waiting on a slow issuing office, they fill the list every morning, and an order due today
that she could still save is left out. It also assumes every step takes about a day.

**What I'd ask before building more.**

- When an order is already late, is it better to finish it or to save one that isn't late yet?
- How long does each stage really take, and which ones can you speed up?
- After chasing someone, how long do you wait before chasing again?
- Do some customers' dates matter more, such as a visa appointment?

## The tool that was new to me

Prisma and Vitest were both new to me. I learned them from videos, from a friend who explained them,
and by asking AI and reading the code.

**One thing that confused me:** When testing Prisma with Vitest, the biggest confusion is database isolation: by default, Vitest runs test files in parallel, which causes multiple tests hitting the same test database to collide and fail randomly.

## How I used AI

I used an AI assistant for most of the code, the tests and the first version of this README.

**One thing it changed.** The first draft of this app could not run: its schema was written for
Prisma 7 but it installed the Prisma 8 command line tool. It also saved the calculated due date over
the customer's own `neededBy` date. Both were fixed when the core was rewritten.

**What I checked.** I ran the app on my own Mac and ran all 53 tests.

**What I changed.** I rejected the AI's early designs because they looked poor, and had the pages
rebuilt as a dashboard.

## Unfinished, and what I'd do next

- **No login.** Anyone who can open the app can use the operations pages. This has to come before real use.
- **No limit on customer lookups**, so someone could keep guessing emails for a known reference.
- **No way to add a reason to an old hold** (PT-1009) without releasing it and holding it again.
- **No way to undo a wrong move**, because the brief only allows forward steps.
- **No browser tests.** The tests cover the rules and the database, not the pages.
- `npm audit` reports a problem in `mysql2`, which Prisma 7's command line tool installs. This app
  only uses SQLite.

Next I'd add the login, then a "last chased" date, so Today's 10 stops repeating stuck orders.

## Time spent

About 5 hours.
