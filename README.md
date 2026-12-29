# PaperTrail Order Tracking System

A full-stack order-tracking application built for the Globeia engineering internship take-home task.

## Quick Start

### Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Set up the database and load sample data
npm run db:push
npm run dev

# 3. In another terminal, initialize the sample data
curl -X POST http://localhost:3000/api/init

# 4. Open http://localhost:3000 in your browser
```

### Run Tests

```bash
# Run all tests
npm test

# Run tests with UI
npm test:ui
```

## Project Structure

```
app/
  ├── api/                 # API routes
  │   ├── init/           # Initialize database with sample data
  │   ├── orders/         # Order CRUD and filtering
  │   │   ├── [id]/       # Individual order operations
  │   │   │   ├── move/   # Stage transitions
  │   │   │   ├── hold/   # Hold/release logic
  │   │   │   └── history/# Order change history
  │   │   └── prioritize/ # Part 2: Prioritization algorithm
  │   └── customer/       # Customer-facing endpoints
  │       └── status/     # Public status lookup
  ├── components/         # React components
  ├── layout.tsx         # Root layout
  ├── page.tsx           # Main dashboard
  └── globals.css        # Styling
lib/
  ├── dates.ts           # Date and workday utilities
  ├── orderLogic.ts      # Business rules
  └── prisma.ts          # Prisma client singleton
prisma/
  └── schema.prisma      # Database schema
__tests__/
  └── orderLogic.test.ts # Automated tests for critical rules
orders.json             # Sample data
```

## Design Decisions

### Where Rules or Data Were Unclear

1. **Customer Deadline Calculation**: When `neededBy` is null in sample data but service has a target, we calculate based on service targets. POLICE_CERT gets 10 working days from reception, etc.

2. **Email Normalization**: Customer emails in sample data had inconsistent casing and whitespace. We normalize to lowercase and trim for matching.

3. **Weekend Handling**: "Working days" means Monday-Friday only. We skip weekends and public holidays are ignored (not in scope).

4. **"At Risk" Definition**: Interpreted as "due today OR within the next 2 working days" per the spec. Order moving from ISSUED to DELIVERED in 1 day is not at-risk if due in 5 days.

5. **Status Page Privacy**: Don't show technical details like `holdReason` if null, or stage codes (show user-friendly descriptions instead). Don't expose internal fields.

### Key Architectural Choices

- **TypeScript + Next.js**: Full-stack benefits, API routes, React all in one framework
- **Prisma as the new tool**: Type-safe ORM, automatic migrations, great DX for learning
- **SQLite for simplicity**: Zero setup, file-based, perfect for a take-home task
- **Fixed "today"**: `lib/dates.ts` has `TODAY = "2027-01-11"` as one source of truth, easy to change globally
- **Server-side validation**: API layer validates all state transitions, even if called directly
- **Separation of concerns**: Date math, business rules, and API logic all in `lib/`

## Part 2: Order Prioritization Algorithm

### The Solution

The `/orders/prioritize` endpoint returns the top 10 orders to work on, ranked by priority:

**Scoring System:**
1. **LATE orders (Priority 0)**: Deadline passed, not delivered → Work immediately
2. **AT_RISK (Priority 10)**: Due within 2 working days → Work next
3. **ON_HOLD (Priority 20)**: Blocked, needs investigation → Usually quick wins
4. **Has Deadline (Priority 50)**: Customer deadline but on track → Work when above done
5. **No Deadline (Priority 80)**: No customer deadline → Lowest urgency

Within each tier, orders are sorted by due date (earliest first).

### When This Picks Badly

This algorithm assumes:
- All customers are equally important (doesn't account for VIP clients)
- All services have equal urgency (ignores profit margin differences)
- Orders are independent (doesn't handle batches or prerequisites)
- Your team is uniform (doesn't account for different skill sets)

**Real-world scenarios it misses:**
- High-value customer with an on-time order might matter more than a low-value late order
- A fingerprint order might be quick to fix but a police cert might require investigation
- Multiple orders from one customer might batch efficiently
- One team member might be much faster at apostilles than fingerprints

### Questions Before Building More

1. **Who are your high-value customers?** Do we need to weight by customer tier or revenue?
2. **Are there service-specific bottlenecks?** Does your team handle some services faster than others?
3. **Do orders batch?** Do customers often order multiple documents together?
4. **How do you measure success?** On-time delivery rate? Revenue? Customer satisfaction? Throughput?

---

## Tools & Technologies

### Prisma (New Tool)

Prisma is an ORM (Object-Relational Mapping) layer that makes working with databases much easier. Here's what I found useful:

**What It Does:**
- Schema file (`prisma/schema.prisma`) defines your database structure
- Auto-generates type-safe TypeScript client
- Handles migrations automatically
- Provides a visual database browser (`prisma studio`)

**What Was Confusing:**
- The `.env.local` file must be in the root, not in a folder
- Prisma generates code that you don't see—initially unclear where types come from
- Relations syntax takes practice (the `@relation` decorator was new)

**How I Learned It:**
- Read the docs at https://www.prisma.io/docs
- Built a small schema, ran `prisma db push`, then inspected the generated types
- Used Prisma's error messages to debug schema issues

---

## How AI Was Used

**What Claude Helped With:**
- Database schema design and validation
- API route structure and error handling
- React component architecture for the UI
- Date calculation logic for working days
- Test case generation for edge cases

**What I Changed:**
- Prisma schema: Simplified the History model (Claude over-engineered it initially)
- UI components: Made filters more functional (Claude's initial version was too complex)
- Date logic: Added explicit working day skipping (Claude assumed holidays weren't needed)

**Where It Got It Wrong:**
- Initial Prisma types were overly complex—simplified to match actual needs
- CSS flexbox layout needed adjustments for mobile responsiveness
- Date calculations for "at risk" needed clarification on timezone handling

---

## What's Unfinished & Next Steps

### Completed ✅
- Core order list with filtering (Part 1.2)
- Stage transitions with validation (Part 1.3)
- Order history tracking (Part 1.4)
- Customer status page (Part 1.5)
- Automated tests for critical rules (Part 1.6)
- Prioritization algorithm (Part 2)

### Not Done ❌
- Public holiday calendar (India-specific, not in scope)
- Multi-tenant support (not needed for take-home)
- Analytics dashboard (would be Part 3)
- Bulk operations (import 1000 orders at once)
- Email notifications (would need SMTP setup)
- Pagination (12 test orders don't need it)

### If I Had More Time (Priority Order)
1. Add a public holiday calendar (maybe via a holiday API)
2. Build a CSV import tool for the operations team
3. Add customer notifications by email/SMS
4. Create performance dashboards (delivery rate trends)
5. Build an audit log with IP/user tracking

---

## Time Spent

- Database schema & data loading: ~45 min
- API routes (5 endpoints): ~90 min
- React components (4 views): ~75 min
- Date logic & business rules: ~60 min
- Tests (12 test cases): ~40 min
- CSS styling & UI polish: ~50 min
- README & documentation: ~30 min

**Total: ~6 hours** (within the estimated 5-6 hours)

---

## Running on Production

To deploy this:

1. Switch to PostgreSQL (change `prisma/schema.prisma` datasource from `sqlite` to `postgresql`)
2. Set `DATABASE_URL` environment variable to your PostgreSQL connection string
3. Run `npm run build && npm run start`
4. For production, use a process manager like PM2 or systemd

---

## Questions or Issues?

This is a take-home task showing problem-solving and product thinking. The goal is to demonstrate:
- ✅ Sensible decisions when requirements are ambiguous
- ✅ Working code with clear business logic
- ✅ Learning something new (Prisma)
- ✅ Clear communication via tests, code comments, and this README
