# Library Management System

A NestJS + Prisma + PostgreSQL backend for a library's book catalog, with JWT authentication and role-based authorization.

## Setup

### Backend

```bash
cd api
npm install
cp .env.example .env          # then fill in DATABASE_URL and JWT_SECRET
npx prisma migrate dev
npx prisma db seed
npm run start:dev             # API runs on http://localhost:3000
```

### Frontend

```bash
cd client
npm install
npm run dev                   # opens on http://localhost:5173
```

`client/.env` holds `VITE_API_URL=http://localhost:3000`. Restart the dev server after changing it. In production, only this URL changes.

Generate a strong `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

The seed adds 5 genres, 20 books, and two **development-only** accounts:

| Role | Email | Password |
|---|---|---|
| LIBRARIAN | librarian@example.com | Librarian123! |
| PATRON | patron@example.com | Patron123! |

Import `docs/postman_collection.json` into Postman to try every endpoint.

## API Endpoints

| Method | Path | Access |
|---|---|---|
| POST | `/auth/register` | Public. Creates a PATRON account. |
| POST | `/auth/login` | Public. Returns `{ access_token }`. Rate-limited to 5 attempts per minute. |
| GET | `/users/profile` | Any logged-in user. |
| GET | `/spaces` | Public. The bookable study spaces. |
| POST | `/borrow-requests` | Logged-in user. Body: `{ bookId }`. Creates a REQUESTED borrow request. |
| GET | `/borrow-requests` | Logged-in user. Their own requests. |
| PATCH | `/borrow-requests/:id/cancel` | Logged-in user. Withdraw their own REQUESTED or APPROVED request. |
| PATCH | `/borrow-requests/:id` | LIBRARIAN only. Body: `{ status, dueDate? }`. Moves a request along its lifecycle; the fine is calculated on return. |
| POST | `/bookings` | Logged-in user. Body: `{ spaceId, date, startTime, endTime }`. Returns 409 if the space is already booked for an overlapping time. |
| GET | `/bookings` | Logged-in user. Their own bookings. |
| PATCH | `/bookings/:id/cancel` | The person who booked, or any librarian. |
| GET | `/admin/borrow-requests?status=&page=&limit=` | LIBRARIAN only. Every request, with patron details. |
| PATCH | `/admin/borrow-requests/:id` | LIBRARIAN only. Same operation as `PATCH /borrow-requests/:id`; the dashboard uses this one. |
| GET | `/admin/bookings?status=&spaceId=&date=&page=&limit=` | LIBRARIAN only. Every booking, with patron and space details. |
| GET | `/genres`, `/genres/:id` | Public |
| POST, PATCH, DELETE | `/genres`, `/genres/:id` | LIBRARIAN only |
| GET | `/books?genreId=&search=&sortBy=&page=&limit=` | Public. Filters by genre, searches title and author, sorts by `title` (default) or `author`, paginates. |
| GET | `/books/:id` | Public |
| POST, PATCH, DELETE | `/books`, `/books/:id` | LIBRARIAN only |

Send the token on protected routes as `Authorization: Bearer <access_token>`.

`GET /books` returns `{ data, meta: { total, page, limit, totalPages } }`. `page` defaults to 1, `limit` defaults to 10 and is capped at 100.

## Frontend

A React (Vite) app in `client/` that lets patrons browse and search the catalogue. It uses Tailwind CSS for styling, axios for requests and react-router-dom for routing.

| URL | Page |
|---|---|
| `/` | `HomePage`: search bar, genre filter, sort control and a paginated grid of books |
| `/books/:id` | `BookDetail`: full information for one book, with an add-to-reading-list button |
| `/reading-list` | `ReadingListPage`: the saved books, with remove and clear actions |
| `/login`, `/register` | `LoginPage`, `RegisterPage`: controlled forms wired to `POST /auth/login` and `POST /auth/register` |
| `/booking` | `SpaceBookingPage`: books a study space through the API. **Protected**: logged-out visitors are sent to `/login` |
| `/my-activity` | `MyActivityPage`: the user's own borrow requests and bookings, with cancel buttons. **Protected** |
| `/admin/borrow-requests` | `AdminBorrowRequestsPage`: librarians approve requests, hand out books and record returns (and see fines). **Librarians only** |
| `/admin/bookings` | `AdminBookingsPage`: librarians see and cancel every booking, filtered by space, date or status. **Librarians only** |

**How the components fit together**

- `HomePage` holds the shared filter state (search text, genre, sort, page). `SearchBar`, `GenreFilter` and `SortSelect` report changes up through callback props, and `BookGrid` receives the current values as props and fetches with them. The children never talk to each other, which is "lifting state up".
- `SearchBar` debounces input: each keystroke schedules a 400ms timer, and the effect's cleanup cancels the previous one, so only a pause in typing triggers a request.
- `BookGrid` refetches whenever a filter, the sort or the page changes. It aborts the previous request first, so a slow old response can never overwrite newer results.
- Every request handles loading (skeleton cards), error (message plus a retry button) and empty (message plus a "clear filters" button) states.
- The API returns `{ data, meta }`, so the grid reads `res.data.data` for the books and `res.data.meta` for the paging information.
- Changing the search, genre or sort sends the user back to page 1.

## State Management

Two React contexts hold the app's shared state. `AuthProvider` wraps `ReadingListProvider`, which wraps the routes in `App.jsx`, so any component can read either one without props being passed down.

**Authentication (`AuthContext`)**
- The login and register pages post to the API. On success they hand the returned JWT to `signIn()`, which saves it in `localStorage`, loads the user's profile from `GET /users/profile`, and shares both through context.
- The token and profile survive a page refresh. On startup the stored token is checked against the API, and an expired one is discarded.
- `ProtectedRoute` redirects to `/login` when there is no token, remembers where the visitor was going, and sends them back after login. This only improves the experience: the API's `JwtAuthGuard` is what actually protects the data.

**Reading list (`ReadingListContext`)**
- A reducer (`useReducer`) handles three actions: `ADD_BOOK` (ignores duplicates), `REMOVE_BOOK` and `CLEAR_LIST`.
- Every change is saved to `localStorage` and restored on load. Corrupted storage falls back to an empty list.
- Each account has its own list (`readingList:user:<id>`), and logged-out visitors use a guest list (`readingList:guest`).
- **Guest merge:** when a visitor logs in, books on their guest list are merged into their account's list (no duplicates) and the guest copy is removed.
- These lists live in the browser, so they are not shared between devices. Saving them on the server would need a new table and endpoints.

**Space booking**
- The form is a controlled component (one state object, one shared `handleChange`). The spaces in the dropdown come from `GET /spaces`, and a valid form is posted to `POST /bookings` with the user's token. The page checks the date and times first, and shows the server's message (for example "already booked") if the slot is taken.

## Borrowing & Bookings

**Borrow request lifecycle.** A request moves through `REQUESTED`, `APPROVED`, `BORROWED` and `RETURNED`. It can also be `CANCELLED` (before the book is handed over) or marked `OVERDUE` (while on loan). The server only allows the moves in this table, and `RETURNED` and `CANCELLED` are final:

| From | Can become |
|---|---|
| REQUESTED | APPROVED, CANCELLED |
| APPROVED | BORROWED, CANCELLED |
| BORROWED | RETURNED, OVERDUE |
| OVERDUE | RETURNED |

**Stock.** Marking a request BORROWED takes one copy off `availableCopies` (and refuses if none are left); marking it RETURNED puts it back. The request update and the stock change happen in one database transaction, so either both are saved or neither is.

**Fines are calculated on the server.** When a librarian marks a book RETURNED, the server works out `fineAmount` from the stored `dueDate` and its own clock using the pure function `calculateFine` in `fine-calculator.ts`: every started day late costs 10. Nothing a client sends can change it. The default loan is 14 days, and a librarian can set a different due date when marking a request BORROWED. `calculateFine` has unit tests in `fine-calculator.spec.ts` (run with `npm test` in `api/`).

**Booking conflicts.** Two bookings overlap when the existing one starts before the new one ends **and** ends after the new one starts. `POST /bookings` runs that check with `prisma.booking.findFirst` and throws a `ConflictException` (HTTP 409) on a clash, and a booking that ends exactly when another begins is allowed. The check and the save run in one serializable transaction, so two people booking the same slot at the same moment can't both succeed.

**Librarian routes.** The `/admin` controller uses the same `JwtAuthGuard` and `RolesGuard` as before with one `@Roles(Role.LIBRARIAN)` on the class. `RolesGuard` now reads `@Roles` from the class as well as from individual routes.

## Schema Decisions

**Why `Book` references `Genre` instead of embedding it.**
In PostgreSQL, a relationship between two things is expressed with a foreign key, not by nesting one record inside another. `Book.genreId` points at a single row in `Genre`, and Prisma exposes it through `@relation(fields: [genreId], references: [id])`. I chose this over embedding a genre name or object inside every book for these reasons:

- **One source of truth.** A genre's name and slug live in exactly one row. Renaming "Sci-Fi" to "Science Fiction" is a single update, and every book reflects it immediately. With embedded copies, I would have to rewrite every book and risk missing some.
- **No drift or typos.** "Fantasy", "fantasy" and "Fantsy" can never become three different genres, because a book can only point at a genre that actually exists. The database enforces this.
- **Genres are first-class.** Genres can be listed, filtered (`GET /books?genreId=2`), and given their own endpoints and fields without touching the books table.
- **Efficient queries.** Finding all books in a genre is an indexed lookup on `genreId`, and Prisma's `include: { genre: true }` joins the genre back in when needed.

**Other decisions**

- `Role` is a Prisma enum (`PATRON`, `LIBRARIAN`), so the database rejects any other value. `User.role` defaults to `PATRON`, the least-privileged role.
- `User.passwordHash` stores only a bcrypt hash, never the password itself.
- `Book.isbn` is `@unique` so the same title cannot be catalogued twice. `Genre.name` and `Genre.slug` are unique too.
- `totalCopies` and `availableCopies` are separate fields so borrowing logic can later decrement availability without losing the real stock count. When a librarian changes `totalCopies`, `availableCopies` is adjusted by the same amount, and the API refuses to go below the number of copies currently on loan.
- `Book.coverImage` is an optional string, since not every book has a cover.
- `BorrowStatus` and `BookingStatus` are enums, so Postgres rejects a typo like `'Returned'` and TypeScript catches it before the code runs. `bookId` and `userId` on requests and bookings are real foreign keys, so a request can't point at a book that doesn't exist.
- `BorrowRequest` copies `bookTitle` and `bookAuthor` from the book when the request is made (a snapshot), rather than only pointing at the `Book`. It is a historical record, and shouldn't change if the catalogue entry is edited later. Because requests point at books, a book with borrow history can't be deleted (the API answers 409).
- `Booking.date` is a calendar date (`@db.Date`), while `startTime` and `endTime` are 24-hour `"HH:MM"` text. Zero-padded times sort correctly as text (`"09:30"` is before `"14:00"`), which is what the overlap check relies on.

### Stretch: `Review`

`Review` (`bookId`, `userId`, `rating`, `comment`) adds two more one-to-many relations: a Book has many Reviews and a User has many Reviews. `@@unique([bookId, userId])` limits each user to one review per book, and `onDelete: Cascade` removes reviews when their book or user is deleted.

### Stretch: Prisma vs. a document database

In a document database like MongoDB, the natural instinct is to embed related data, for example storing a genre object or a list of reviews inside each book document. In Prisma, I had to define the genre and reviews as their own models and connect them with foreign keys. It felt like more upfront design, but it means the database enforces consistency, and the schema file keeps the tables, the TypeScript types and the validation in sync.

## Auth Decisions

- **Passwords** are hashed with bcrypt (10 salt rounds) before being saved. Login returns the same "Invalid email or password" message whether the email or the password was wrong, so attackers can't discover which emails are registered.
- **Roles** are enforced on the backend by `RolesGuard`, not just hidden in a UI. Registration never accepts a `role`, so nobody can sign themselves up as a librarian. Librarian accounts are created through the seed.
- **Guard order** matters: `@UseGuards(JwtAuthGuard, RolesGuard)` runs the JWT check first so that `RolesGuard` has a `req.user` to read.
- **Validation** runs globally with `ValidationPipe({ whitelist: true })`, which strips any property not declared on a DTO.
- **Rate limiting** (`@nestjs/throttler`) allows 100 requests per minute per IP overall and 5 login attempts per minute.
