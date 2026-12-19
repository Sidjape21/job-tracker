# Job Tracker

A full-stack MERN app for tracking internship and job applications from wishlist to offer, with a pipeline overview, response-rate stats and follow-up reminders.

> Built for the Frigga Cloud Labs Software Developer Intern technical assessment.

## The problem

Students applying to many companies lose track of where each application stands, which ones replied, and when to follow up. Spreadsheets get stale and give no overview. Job Tracker keeps every application in one place and shows the whole pipeline at a glance.

## Features

- Register and log in (JWT authentication, passwords hashed with bcrypt)
- Add, edit and delete applications (company, role, location, job link, dates, notes)
- Six pipeline stages: Wishlist, Applied, Assessment, Interview, Offer, Rejected
- Change a stage straight from the list
- Pipeline bar showing how many applications are in each stage (click a stage to filter)
- Response rate and "still in play" summary, calculated with a MongoDB aggregation
- "Follow up today" panel for active applications whose follow-up date has arrived
- Search by company, role or location; sort; pagination
- Every user only ever sees their own data

## Tech stack

MongoDB + Mongoose, Express.js, React 18 (Vite), Node.js. Supporting libraries: zod (validation), jsonwebtoken, bcryptjs, helmet, cors, Jest + Supertest + mongodb-memory-server (tests).

## Architecture

```
job-tracker/
  server/
    src/
      app.js              Express app (middleware + routes), exported for tests
      server.js           Connects to MongoDB and starts listening
      config.js           Environment variables
      models/             User, Application (Mongoose schemas + indexes)
      validators/         zod schemas for every request body and query
      middleware/         auth (JWT), validate, central error handler
      controllers/        Request handling logic
      routes/             URL to controller mapping
      utils/stats.js      Pure stats calculation (unit tested)
    tests/                Unit + API integration tests
  client/
    src/
      api.js              fetch wrapper, token handling
      App.jsx             Session handling
      AuthPage.jsx        Login / register
      Dashboard.jsx       Main screen: state, filters, data loading
      components/         PipelineBar, ApplicationForm, ApplicationRow
```

Request flow: React -> `/api` (proxied by Vite in development) -> Express route -> `requireAuth` -> `validate` (zod) -> controller -> Mongoose -> MongoDB. Any error is passed to one error handler that returns `{ message, details? }` with the right status code.

### API

| Method | Path | Purpose |
| --- | --- | --- |
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Log in, returns token |
| GET | /api/auth/me | Current user |
| GET | /api/applications | List (query: q, status, sort, page, limit) |
| POST | /api/applications | Create |
| GET | /api/applications/:id | Read one |
| PATCH | /api/applications/:id | Update |
| DELETE | /api/applications/:id | Delete |
| GET | /api/applications/stats | Counts per stage + response rate |
| GET | /api/applications/follow-ups | Active applications with a due follow-up |

## Setup and installation

Requirements: Node.js 18+, and either a local MongoDB or a free MongoDB Atlas cluster.

```bash
git clone <your-repo-url>
cd job-tracker

# backend
cd server
npm install
cp .env.example .env      # then edit .env: set MONGODB_URI and JWT_SECRET
cd ..

# frontend
cd client
npm install
```

## Running the app

Open two terminals.

```bash
# terminal 1
cd server && npm run dev      # API on http://localhost:5000

# terminal 2
cd client && npm run dev      # App on http://localhost:5173
```

Open http://localhost:5173, create an account and add your first application.

## Running the tests

```bash
cd server && npm test
```

The API tests start an in-memory MongoDB (it downloads a MongoDB binary the first time), so no database setup is needed. They cover registration and login, validation errors, ownership (one user cannot read or change another user's data), filtering and search, stats, follow-ups and deletion. `tests/stats.test.js` unit tests the stats calculation on its own.

## Screenshots

![Login](screenshots/login.png)
![Dashboard](screenshots/dashboard.png)
![Add application form](screenshots/add-form.png)
![Tests passing](screenshots/tests.png)

## AI development experience (Code0)

I used the Code0 VS Code extension (in "asks first" mode, so nothing changed until I approved a plan) for three tasks.

### 1. Explaining the stats aggregation
- **Asked:** to explain the `stats` function in `applicationController.js`, including `$match` and `$group`.
- **Result:** my first attempt only got a generic answer, because the folder was not a Git repository yet. I ran `git init` and committed the project, then asked again. Code0 correctly described the pipeline: `$match` scopes the data to the logged-in user, `$group` counts applications per status, and the counts are turned into dashboard metrics.
- **Verified:** I compared each step with the code in `applicationController.js`.
- **Outcome:** I understood why the user id is converted to an ObjectId (aggregation does not cast strings automatically).

### 2. Adding a test for login with an unknown email
- **Asked:** for a test in `api.test.js` that logs in with an email that has no account and expects 401.
- **Result:** Code0 proposed a plan and, after I approved it, added the test and ran it.
- **Verified:** I ran the full suite myself (`npm test`): 19 tests pass.
- **Outcome:** kept as written.

### 3. Adding a "Clear filters" button
- **Asked:** for a button next to the search box that resets search, stage filter and sort, and shows only when a filter is active.
- **Result:** Code0 made a plan, I approved it, and it edited `Dashboard.jsx`. The build passed, but its own UI check was skipped.
- **Verified:** I tested the button in the browser: it is hidden by default, appears when I search, filter or change the sort, and resets everything when clicked. I also re-ran the backend tests.
- **Outcome:** merged into `main`.

## Known limitations

- No password reset or email verification
- JWT is stored in localStorage (simple, but an httpOnly cookie would be safer in production)
- Follow-up reminders appear in the app only; there are no email or push notifications
- Search uses a case-insensitive regex, which is fine for personal-scale data but would need a text index for large collections
- Frontend has no automated tests yet
