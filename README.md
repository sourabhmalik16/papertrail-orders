# PaperTrail orders

An order tracker for a team that gets official documents, such as police certificates, for people moving abroad. The team sees what is late and what to work on next. Customers can check their own order.

**[Open the live app](https://papertrail-orders.onrender.com/)** (free server: the first load can take a minute, and changes reset when it restarts)

![The orders page, with due dates, late and at-risk counts, and the order list](docs/orders.png)

## Run it

You need Node 22.12 or newer.

```bash
npm install
npm run dev     # sets up the data, then open http://localhost:3000
npm test        # 53 tests
```

`npm run db:reset` puts the sample data back. To change "today", edit `lib/clock.ts`.

## What it does

| Page | What you can do |
| --- | --- |
| [Orders](https://papertrail-orders.onrender.com/) | See every order as a list or a board. Search, or filter by stage, late or at risk. |
| [One order](https://papertrail-orders.onrender.com/orders/PT-1007) | Move it to the next stage, hold it with a reason, release it, and see its history. |
| [Today's 10](https://papertrail-orders.onrender.com/today) | See which 10 orders to work on, and what to do for each. |
| [Customer page](https://papertrail-orders.onrender.com/track) | Look up an order. Try `PT-1003` with `mei.tanaka@example.com`. |

**Built with** Next.js, React, TypeScript, Prisma, SQLite and Vitest.

## How it is organised

| File | What it holds |
| --- | --- |
| `lib/moves.ts` | Every rule about changing stage, and saving the history |
| `lib/orders.ts` | Due dates, late and at risk, possible duplicates |
| `lib/workingDays.ts` | Counting working days |
| `lib/dailyPicks.ts` | Choosing today's 10 |
| `lib/tracking.ts` | The only details a customer can receive |
| `tests/` | Tests of these rules, run on a temporary SQLite database |

The rules run on the server, so calling the API directly can't skip a stage or hold an order without a reason:

```http
POST /api/orders/PT-1003/moves
{ "action": "advance", "to": "DOCS_CHECKED", "by": "Ravi" }
```

The caller names the stage it expects next. That way, a double click or an out-of-date page can't move an order twice.

## Choices where things were unclear

| Question | What I chose | Why |
| --- | --- | --- |
| Does a hold pause the clock? | No | The customer is still waiting, and pausing would hide old holds |
| What if the customer needs it before our target? | "Late" still uses our target, and the order shows a warning | The brief defines late by the due date |
| PT-1007 and PT-1008 look like the same order | Keep both and flag them | A customer may really need two, so it is safer to ask |
| PT-1009 is on hold with no reason | Import it and flag it | A made-up reason would mislead the team. New holds must have one |
| PT-1003's email has capitals and a space | Tidy emails on import and on lookup | Otherwise the customer couldn't find their order |
| PT-1006 arrived on a Saturday | Day 1 is Monday | Only Monday to Friday count |
| A service, stage or date is invalid | Stop the import | Guessing could give a wrong due date |
| What is the "since" date after a hold? | The day the order came back | That is when it re-entered the stage |

**What customers don't see:** the hold reason, staff names, the history, and the words "late" or "at risk". If the target date has passed, they see an apology and no date. A wrong email and an unknown reference give the same message, so nobody can find out which orders exist.

![The customer page, showing an order in plain words](docs/customer.png)

## Part 2: which 10 orders?

![Today's 10, ranked, with the next action for each order](docs/today.png)

**How it picks.** For each open order: working days left, minus steps still to do. The lowest number comes first. The deadline is our target or the customer's date, whichever is sooner. Due date alone isn't enough: an order due tomorrow with four steps left is in more trouble than one that only needs delivering. Held and submitted orders stay in, because chasing is work too, so each pick says what to do next.

**Where it picks badly.** It puts the most overdue orders first, even when they are stuck. If ten orders are waiting on a slow issuing office, they fill the list every morning, and an order she could still save is left out. It also assumes every step takes about a day.

**What I'd ask her first.**

- Is it better to finish a late order, or to save one that isn't late yet?
- How long does each stage really take, and which can you speed up?
- After chasing someone, how long do you wait before chasing again?

## The tools that were new to me

Prisma and Vitest. I learned them from videos, from a friend who explained them, and by reading the code and asking questions about it.

**What confused me:** keeping tests apart. Vitest runs test files at the same time, so tests that share one database can break each other. In this project, each test database is a new temporary file, created in `tests/testDb.ts`.

## How I used AI

- **What it did:** an AI assistant wrote most of the code and tests, and drafted this README.
- **What I checked:** I ran the app and all 53 tests on my own Mac.
- **What it got wrong:** the first version mixed two versions of Prisma and could not run. It also replaced the customer's `neededBy` date with our due date. Both are fixed.
- **What I changed:** I rejected the early designs and had the pages rebuilt.

## Unfinished, and what's next

- **There is no login**, so anyone who opens the app can change orders. This must come before real use.
- **Customer lookups have no limit**, so someone could keep guessing emails.
- **A wrong move can't be undone**, because the brief only allows forward steps.
- **An old hold with no reason** can only be fixed by releasing it and holding it again.
- **The pages have no automated tests.** The rules and the database do.

After the login, I'd add a "last chased" date, so Today's 10 stops repeating stuck orders.

**Time spent:** about 5 hours.
