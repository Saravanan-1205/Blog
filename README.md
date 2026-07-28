# BlogSphere

A modern blogging platform UI plus a secure Express and MongoDB REST API.

## Run it locally

1. Copy `.env.example` to `.env` and provide strong JWT secrets and a MongoDB connection string.
2. Install packages with `npm install`.
3. Create the default categories: `npm run seed`.
4. Start the API: `npm run dev`.
5. Serve the project root with a static server and open `index.html`. The API starts at `http://localhost:5000/api`.

## API modules

- `/api/auth` — registration, login, refresh-token rotation, profile and password updates
- `/api/blogs` — discovery, search/filter/sort, full blog CRUD, likes and bookmarks
- `/api/comments` — threaded comments, edit/delete, likes
- `/api/categories` — public list and admin management
- `/api/admin` — statistics, user listing and banning

Authentication returns a 15-minute access token and stores the 7-day refresh token in a secure HTTP-only cookie. Send the access token in `Authorization: Bearer <token>` for protected requests.
