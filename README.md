# Library Management System

A NestJS + Prisma + PostgreSQL backend for a library's book catalog, with JWT authentication and role-based authorization.

## Setup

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
| GET | `/genres`, `/genres/:id` | Public |
| POST, PATCH, DELETE | `/genres`, `/genres/:id` | LIBRARIAN only |
| GET | `/books?genreId=&search=&page=&limit=` | Public. Filters by genre, searches title and author, paginates. |
| GET | `/books/:id` | Public |
| POST, PATCH, DELETE | `/books`, `/books/:id` | LIBRARIAN only |

Send the token on protected routes as `Authorization: Bearer <access_token>`.

`GET /books` returns `{ data, meta: { total, page, limit, totalPages } }`. `page` defaults to 1, `limit` defaults to 10 and is capped at 100.

## Frontend

A React (Vite) app in `client/` that lets patrons browse and search the catalogue. It uses Tailwind CSS for styling, axios for requests and react-router-dom for routing.

| URL | Page |
|---|---|
| `/` | `HomePage`: search bar, genre filter, sort control and a paginated grid of books |
| `/books/:id` | `BookDetail`: full information for one book |

**How the components fit together**

- `HomePage` holds the shared filter state (search text, genre, sort, page). `SearchBar`, `GenreFilter` and `SortSelect` report changes up through callback props, and `BookGrid` receives the current values as props and fetches with them. The children never talk to each other, which is "lifting state up".
- `SearchBar` debounces input: each keystroke schedules a 400ms timer, and the effect's cleanup cancels the previous one, so only a pause in typing triggers a request.
- `BookGrid` refetches whenever a filter, the sort or the page changes. It aborts the previous request first, so a slow old response can never overwrite newer results.
- Every request handles loading (skeleton cards), error (message plus a retry button) and empty (message plus a "clear filters" button) states.
- The API returns `{ data, meta }`, so the grid reads `res.data.data` for the books and `res.data.meta` for the paging information.
- Changing the search, genre or sort sends the user back to page 1.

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