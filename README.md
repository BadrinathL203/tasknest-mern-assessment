# TaskNest

TaskNest is a small task manager for keeping a personal work list clear. It is a MERN application: MongoDB stores tasks, Express and Node.js provide the API, and React presents the interface.

## Features

- Create, edit, delete, and complete tasks.
- Set a task's status, priority, notes, and optional due date.
- Search by task name or notes and filter by status.
- See total, active, and completed task counts.
- Validate task input in the browser and API, and show readable API errors.
- Responsive layout for desktop and mobile screens.

## Technology and structure

- MongoDB with Mongoose 9
- Express 5 and Node.js
- React 19 with Vite 8

```text
client/
  src/App.jsx                    Main page and task workflows
  src/api.js                     Browser-to-API requests
  src/components/TaskCard.jsx    Task display and status controls
  src/components/TaskForm.jsx    Create and edit form
  src/styles.css                 Responsive styling
server/
  src/config/database.js         MongoDB connection
  src/controllers/taskController.js  CRUD and request validation
  src/middleware/errorHandler.js API error responses
  src/models/Task.js             Mongoose schema and validation
  src/routes/taskRoutes.js       REST route definitions
  src/index.js                   Express app and startup
docs/
  assessment-guide.md            Setup, manual checks, Code0 prompts, submission steps
```

## Run locally

Use a currently supported Node.js LTS release (Node 24 or 26 at the time of writing). Install MongoDB locally, or create a MongoDB Atlas database and copy its connection string. The project uses `server/.env` for the connection string; never commit that file.

1. Open a terminal in the project root and install dependencies:

   ```powershell
   npm install
   ```

2. Create the server environment file:

   ```powershell
   Copy-Item server/.env.example server/.env
   ```

3. Edit `server/.env` and set `MONGODB_URI`. For local MongoDB, the example URI works when the MongoDB service is running. For Atlas, use the connection string from your cluster and replace its password placeholder.

   ```dotenv
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/tasknest
   NODE_ENV=development
   ```

4. Start the API and React development server:

   ```powershell
   npm run dev
   ```

5. Open <http://localhost:5173>. The API is at <http://localhost:5000>; `GET /api/health` should return `{ "status": "ok", "database": "connected" }`.

To build the client for production, run `npm run build`. Set `NODE_ENV=production` and `MONGODB_URI` for the server process, then run `npm start`; Express serves the built client and API from the same port. For a real deployment, configure your host's environment variables and restrict database network access to the application host.

## API overview

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check API and database startup |
| GET | `/api/tasks` | List tasks, newest first |
| POST | `/api/tasks` | Create a task |
| PATCH | `/api/tasks/:id` | Update one or more task fields |
| DELETE | `/api/tasks/:id` | Delete a task |

Task fields are `title` (required, up to 100 characters), `description` (up to 500 characters), `status` (`todo`, `in-progress`, or `done`), `priority` (`low`, `medium`, or `high`), and `dueDate` (date or `null`). The app currently has no accounts or multi-user access control; it is intended as a single-user assessment project.

## Assessment and demo

Use [the assessment guide](docs/assessment-guide.md) for the manual workflow checklist, Code0 prompts and truthful activity log, screenshots, and public GitHub submission steps. Add a screenshot you personally capture after starting the app under `docs/screenshots/` before submitting.

### AI development experience

The assessment requires using Code0 in VS Code. The prompts and an activity log are in the assessment guide. Fill in 3–5 rows below after you run Code0 and independently check its suggestions; this project does not claim Code0 activities that have not happened.

| Code0 task | What it helped with | My independent check and outcome |
| --- | --- | --- |
| [Complete after using Code0] | [Complete] | [Complete] |
| [Complete after using Code0] | [Complete] | [Complete] |
| [Complete after using Code0] | [Complete] | [Complete] |

## Known limitations

- No login, user accounts, or per-user task ownership.
- Search and status filtering run in the browser after the full task list loads.
- MongoDB must be available for the app to start; there is no offline/demo data mode.
