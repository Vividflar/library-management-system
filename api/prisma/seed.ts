// api/prisma/seed.ts
import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const genres = [
  { name: 'Science Fiction', slug: 'science-fiction' },
  { name: 'Mystery', slug: 'mystery' },
  { name: 'Non-Fiction', slug: 'non-fiction' },
  { name: 'Fantasy', slug: 'fantasy' },
  { name: 'Literary Fiction', slug: 'literary-fiction' },
];

// genreSlug links each book to its genre; copies default to 3 total / 3 available
const books = [
  // Science Fiction
  { title: 'Dune', author: 'Frank Herbert', isbn: '9780441013593', genreSlug: 'science-fiction' },
  { title: 'Neuromancer', author: 'William Gibson', isbn: '9780441569595', genreSlug: 'science-fiction' },
  { title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin', isbn: '9780441478125', genreSlug: 'science-fiction' },
  { title: 'Foundation', author: 'Isaac Asimov', isbn: '9780553293357', genreSlug: 'science-fiction' },
  // Mystery
  { title: 'The Girl with the Dragon Tattoo', author: 'Stieg Larsson', isbn: '9780307949486', genreSlug: 'mystery' },
  { title: 'Gone Girl', author: 'Gillian Flynn', isbn: '9780307588371', genreSlug: 'mystery' },
  { title: 'And Then There Were None', author: 'Agatha Christie', isbn: '9780062073488', genreSlug: 'mystery' },
  { title: 'The Big Sleep', author: 'Raymond Chandler', isbn: '9780394758282', genreSlug: 'mystery' },
  // Non-Fiction
  { title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '9780062316110', genreSlug: 'non-fiction' },
  { title: 'Educated', author: 'Tara Westover', isbn: '9780399590504', genreSlug: 'non-fiction' },
  { title: 'Atomic Habits', author: 'James Clear', isbn: '9780735211292', genreSlug: 'non-fiction' },
  { title: 'The Pragmatic Programmer', author: 'David Thomas, Andrew Hunt', isbn: '9780135957059', genreSlug: 'non-fiction' },
  // Fantasy
  { title: 'The Hobbit', author: 'J.R.R. Tolkien', isbn: '9780547928227', genreSlug: 'fantasy' },
  { title: 'A Wizard of Earthsea', author: 'Ursula K. Le Guin', isbn: '9780547773742', genreSlug: 'fantasy' },
  { title: 'The Name of the Wind', author: 'Patrick Rothfuss', isbn: '9780756404741', genreSlug: 'fantasy' },
  { title: 'Mistborn: The Final Empire', author: 'Brandon Sanderson', isbn: '9780765311788', genreSlug: 'fantasy' },
  // Literary Fiction
  { title: 'Things Fall Apart', author: 'Chinua Achebe', isbn: '9780385474542', genreSlug: 'literary-fiction' },
  { title: 'Pride and Prejudice', author: 'Jane Austen', isbn: '9780141439518', genreSlug: 'literary-fiction' },
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '9780061120084', genreSlug: 'literary-fiction' },
  { title: 'Beloved', author: 'Toni Morrison', isbn: '9781400033416', genreSlug: 'literary-fiction' },
];

async function main() {
  // Genres first, so books can reference their ids. upsert keeps the seed re-runnable.
  const genreIdBySlug: Record<string, number> = {};
  for (const g of genres) {
    const genre = await prisma.genre.upsert({
      where: { slug: g.slug },
      update: { name: g.name },
      create: g,
    });
    genreIdBySlug[g.slug] = genre.id;
  }

  for (const { genreSlug, ...book } of books) {
    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {},
      create: {
        ...book,
        totalCopies: 3,
        availableCopies: 3,
        genreId: genreIdBySlug[genreSlug],
      },
    });
  }

  // Sample users (one per Role). Passwords are hashed with bcrypt, never stored in plain text.
  // DEV ONLY credentials: librarian@example.com / Librarian123!  and  patron@example.com / Patron123!
  const librarianHash = await bcrypt.hash('Librarian123!', 10);
  const patronHash = await bcrypt.hash('Patron123!', 10);

  const librarian = await prisma.user.upsert({
    where: { email: 'librarian@example.com' },
    update: { passwordHash: librarianHash },
    create: {
      email: 'librarian@example.com',
      name: 'Lena Librarian',
      passwordHash: librarianHash,
      role: Role.LIBRARIAN,
    },
  });
  const patron = await prisma.user.upsert({
    where: { email: 'patron@example.com' },
    update: { passwordHash: patronHash },
    create: {
      email: 'patron@example.com',
      name: 'Pat Patron',
      passwordHash: patronHash,
      role: Role.PATRON,
    },
  });

  const dune = await prisma.book.findUniqueOrThrow({ where: { isbn: '9780441013593' } });
  const hobbit = await prisma.book.findUniqueOrThrow({ where: { isbn: '9780547928227' } });
  await prisma.review.upsert({
    where: { bookId_userId: { bookId: dune.id, userId: patron.id } },
    update: {},
    create: { bookId: dune.id, userId: patron.id, rating: 5, comment: 'A towering classic.' },
  });
  await prisma.review.upsert({
    where: { bookId_userId: { bookId: hobbit.id, userId: librarian.id } },
    update: {},
    create: { bookId: hobbit.id, userId: librarian.id, rating: 4, comment: 'Great for new readers.' },
  });

  // Study spaces (the booking form's dropdown reads these)
  const spaces = [
    { name: 'Room A', capacity: 4 },
    { name: 'Room B', capacity: 6 },
    { name: 'Quiet Study Pod', capacity: 1 },
    { name: 'Group Study Room', capacity: 8 },
  ];
  for (const space of spaces) {
    await prisma.space.upsert({ where: { name: space.name }, update: {}, create: space });
  }

  // Demo borrowing and booking data so the librarian dashboard isn't empty.
  // Only created on an empty table, so re-running the seed doesn't duplicate it.
  const DAY = 24 * 60 * 60 * 1000;
  const daysFromNow = (days: number) => new Date(Date.now() + days * DAY);

  if ((await prisma.borrowRequest.count()) === 0) {
    const bookFor = (isbn: string) => prisma.book.findUniqueOrThrow({ where: { isbn } });
    const [foundation, dune, neuromancer, hobbit] = await Promise.all([
      bookFor('9780553293357'),
      bookFor('9780441013593'),
      bookFor('9780441569595'),
      bookFor('9780547928227'),
    ]);

    const snapshot = (b: { id: number; title: string; author: string }) => ({
      userId: patron.id,
      bookId: b.id,
      bookTitle: b.title,
      bookAuthor: b.author,
    });

    // Returned 4 days late: 4 days x 10 = 40
    await prisma.borrowRequest.create({
      data: {
        ...snapshot(foundation),
        status: 'RETURNED',
        requestDate: daysFromNow(-35),
        dueDate: daysFromNow(-20),
        returnDate: daysFromNow(-16),
        fineAmount: 40,
      },
    });
    // On loan and 3 days past due (one copy is off the shelf)
    await prisma.borrowRequest.create({
      data: {
        ...snapshot(dune),
        status: 'BORROWED',
        requestDate: daysFromNow(-17),
        dueDate: daysFromNow(-3),
      },
    });
    await prisma.book.update({
      where: { id: dune.id },
      data: { availableCopies: { decrement: 1 } },
    });
    await prisma.borrowRequest.create({
      data: { ...snapshot(neuromancer), status: 'REQUESTED' },
    });
    await prisma.borrowRequest.create({
      data: { ...snapshot(hobbit), status: 'APPROVED', requestDate: daysFromNow(-1) },
    });
  }

  if ((await prisma.booking.count()) === 0) {
    const roomA = await prisma.space.findUniqueOrThrow({ where: { name: 'Room A' } });
    const roomB = await prisma.space.findUniqueOrThrow({ where: { name: 'Room B' } });
    const calendarDate = (days: number) => {
      const d = daysFromNow(days);
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    };

    await prisma.booking.create({
      data: { spaceId: roomA.id, userId: patron.id, date: calendarDate(1), startTime: '10:00', endTime: '12:00' },
    });
    await prisma.booking.create({
      data: { spaceId: roomB.id, userId: librarian.id, date: calendarDate(2), startTime: '14:00', endTime: '15:30' },
    });
  }

  console.log(`Seeded ${genres.length} genres, ${books.length} books, 2 users, 2 reviews, 4 spaces.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
