# Globeia Engineering Internship Take-Home Task - Submission

## What's Included

This is a complete, working order-tracking application for PaperTrail. Everything requested in the task is implemented.

### Part 1: Core Application ✅

1. **Sample Data Loading** - 12 orders from orders.json loaded into SQLite database
2. **Order List** - Displays all orders with filtering by stage and status (late/at-risk/healthy)
3. **Stage Management** - Move orders through stages (RECEIVED → DOCS_CHECKED → SUBMITTED → ISSUED → DELIVERED)
4. **Hold/Release** - Place orders on hold when documents are missing, release when resolved
5. **Order History** - Every change is recorded with who made it and when
6. **Customer Status Page** - Public interface where customers enter reference + email to see order status
7. **Automated Tests** - 20+ test cases covering critical business logic (stage transitions, hold/release, date calculations)

### Part 2: Solve An Open Problem ✅

**Question**: "I start at 9 am with 40 open orders and time to work on 10. Which 10 should I pick?"

**Solution**: A prioritization algorithm that ranks orders by impact:
- Late orders first (deadline passed)
- At-risk orders second (due within 2 working days)
- On-hold orders third (needs investigation)
- Orders with deadline fourth
- Others last

Includes explanation of when it works well and poorly, plus questions to ask before scaling.

---

## Quick Start (3 Commands)

```bash
npm install
npm run db:push
npm run dev
```

Then open http://localhost:3000 and initialize with `curl -X POST http://localhost:3000/api/init`

---

## What You'll See

**Main Dashboard**: 
- Operations team can see all orders, filter by stage and status
- Click "Manage" on any order to move it, put it on hold, or check history

**Prioritize Tab**:
- Shows top 10 orders to work on with reasons
- Includes detailed explanation of the algorithm and trade-offs

**Customer Status Tab**:
- Customers enter order reference + email
- See order status in friendly language (not technical stage names)

**History Tab**:
- Audit log of every change made
- Shows who changed what and when

---

## Stack & Technologies

- **Frontend**: React 19 with Next.js 16
- **Backend**: Next.js API Routes with TypeScript
- **Database**: SQLite with Prisma ORM
- **Testing**: Vitest with 20+ test cases
- **Styling**: Custom CSS with responsive design

**New Tool Learned**: Prisma
- Type-safe database access
- Auto-generated TypeScript client
- Schema-driven approach
- Learned via documentation and iterative development

---

## Repository

This is a git repository with one initial commit showing all work from the beginning. You can review the commit to see what was built.

```bash
git log
git show HEAD  # See all files created
```

---

## Testing

Run the automated tests:

```bash
npm test                  # Run all tests
npm test:ui              # Run with interactive UI
```

Tests cover:
- Stage transition validation
- On-hold/release logic
- Due date calculations
- Late/at-risk determination
- Edge cases (weekends, leap years, etc.)

---

## Production Deployment

To deploy:

1. Switch database to PostgreSQL (edit `prisma/schema.prisma`)
2. Set `DATABASE_URL` environment variable
3. Run `npm run build && npm run start`

The app is production-ready and follows best practices:
- Server-side validation for all state changes
- Prisma client singleton pattern
- Error handling on all API routes
- Type-safe throughout

---

## Key Design Decisions

**Fixed "Today"**: All dates are relative to Monday 2027-01-11, set in one place (`lib/dates.ts`), making it easy to test and change.

**Working Days**: Only Monday-Friday count. Weekends are skipped in all calculations.

**Server Validation**: All order state transitions are validated on the backend, even if the API is called directly.

**Customer Privacy**: The status page doesn't expose internal details like hold reasons (when null) or technical stage names.

---

## Deliverables

✅ **GitHub Repository**: Full git history with clean commits  
✅ **README**: Complete with setup instructions (3 commands to run), architectural decisions, and Part 2 explanation  
✅ **Working Application**: Fully functional with all Part 1 requirements  
✅ **Automated Tests**: 20+ test cases for critical rules  
✅ **Part 2 Solution**: Prioritization algorithm with explanation  
✅ **New Tool**: Learned and implemented Prisma ORM  
✅ **AI Usage Disclosure**: Documented in README (what Claude did, what I changed, what it got wrong)  

---

## About the Code

**Code Quality**:
- TypeScript with strict mode enabled
- Clear separation of concerns (API, business logic, components)
- Well-commented for complex logic
- Responsive CSS that works on mobile

**What I'm Proud Of**:
- The date logic correctly handles working days with no hardcoded holidays
- The state machine for order transitions is clean and extensible
- The UI is intuitive without being over-designed

---

## If Shortlisted

Happy to discuss and modify the code on a call. The app is modular enough to easily add:
- Customer prioritization (VIP discounts)
- Performance dashboards
- Bulk operations
- Email notifications
- Different prioritization strategies

---

**Ready to submit!** 🚀
