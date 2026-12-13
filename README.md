# Xigmar

A web app that puts your to-dos, schedule and notes in one place.

Live: https://xigmar.pasinmck.com

## Why I made this

Using the products that already exist is boring, so I made my own. I use it myself, and anyone can try it. It is also my way to build and run a real production web app that is always online.

## Features

- **Home:** overdue, at-risk and pending tasks, upcoming agenda, and priority notes
- **Projects:** group your tasks, with colors, filters and archive
- **Tasks:** drag and drop between Pending, To-Do, In-Progress and Done
- **Agenda:** a monthly calendar for your schedule
- **Notes:** search your notes and star the important ones

How to use each page: [docs/guide.md](docs/guide.md)

## Tech stack

| Part | Used |
|---|---|
| Framework | Next.js 16, React 19 |
| Language | TypeScript |
| Style | Tailwind CSS 4, shadcn, Base UI, Lucide icons |
| Database | MongoDB Atlas with Prisma 6 |
| Login | Better Auth with Google |
| Hosting | Vercel |

## Run it yourself

You need Node.js, a MongoDB Atlas database and a Google OAuth client.

```bash
cd xigmar_todo
npm install
cp .env.example .env
```

Fill in `.env`. For local use, set `BETTER_AUTH_URL` to `http://localhost:3000`, and add this redirect URI to your Google OAuth client:

```
http://localhost:3000/api/auth/callback/google
```

Then set up the database and start the app:

```bash
npx prisma db push
npm run dev
```

Open http://localhost:3000.

## License

MIT
