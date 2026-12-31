# TaskNest assessment guide

This guide follows the requirements in the assessment email. Work through the steps, keep notes on what you verify, and make sure you can explain the code before submitting it.

## 1. Set up and run the application

1. Install a currently supported Node.js LTS release (Node 24 or 26 at the time of writing) and ensure MongoDB is available locally or through MongoDB Atlas.
2. In the project folder, run `npm install`.
3. Copy `server/.env.example` to `server/.env` and put your MongoDB connection string in `MONGODB_URI`.
4. Run `npm run dev` from the project root.
5. Open `http://localhost:5173` and confirm that `http://localhost:5000/api/health` responds with an `ok` status.
6. Keep the `.env` file private. Do not put database passwords in screenshots, Git commits, or the README.

If startup fails, read the server terminal first. A connection refusal usually means the local MongoDB service is stopped or the URI is wrong. Atlas connection failures usually mean the URI, database user, or allowed network address needs attention.

## 2. Understand the app before changing it

Follow one create request through the project:

1. `TaskForm.jsx` collects the title, notes, priority, and due date.
2. `App.jsx` calls `taskApi.create` from `api.js`.
3. `taskRoutes.js` maps `POST /api/tasks` to `createTask`.
4. `taskController.js` checks the request fields and calls `Task.create`.
5. `Task.js` defines the Mongoose schema and database validation.
6. The API returns the saved task; `App.jsx` adds it to the visible list.

For an edit, the app sends a `PATCH` with only the changed fields. The controller rejects unsupported fields, Mongoose checks schema rules, and the updated task is returned to React.

## 3. Manually verify the main workflows

Use the browser and API. Check each result in both the UI and, where useful, the browser network panel or server response.

- **Create:** Add a task with notes, high priority, and a due date. It should appear in the list and the total count should increase.
- **Required title:** Try to submit a blank title. The form should prevent submission. To check the API too, send a POST request with an empty title; expect HTTP 400 and a readable message.
- **Read:** Refresh the browser. The task should remain because it was saved in MongoDB.
- **Edit:** Change its title or notes and save. The list should show the updated value.
- **Status:** Change a task to `In progress`, then mark it done. The counts and filters should update.
- **Search/filter:** Search for a phrase in the title or notes, then switch status filters. Clear the search and select `Everything` to return to the full list.
- **Delete:** Delete a task and confirm the browser prompt. Cancel once to verify that cancel preserves the task, then confirm deletion on another task.
- **Validation:** Try a title over 100 characters, notes over 500 characters, or an unknown status in the API. Expect a validation error rather than a server crash.
- **API health:** Open `GET /api/health` while the app is running.
- **API errors:** Request `GET /api/tasks/not-an-id` using PATCH or DELETE. Expect HTTP 400. Request a valid-looking but nonexistent ID and expect HTTP 404.
- **Responsive layout:** Resize the browser to a phone-sized viewport and check the task form, controls, and list.
- **Failure state:** Stop the API and refresh the page. Confirm the UI gives a useful connection error. Restart it and use the retry button.

For a quick API check in PowerShell, with the server running:

```powershell
$newTask = Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/tasks -ContentType 'application/json' -Body '{"title":"Check API flow","priority":"high"}'
$newTask.task
Invoke-RestMethod -Method Get -Uri http://localhost:5000/api/tasks
Invoke-RestMethod -Method Delete -Uri "http://localhost:5000/api/tasks/$($newTask.task._id)"
```

Record the actual results and fix any issue you find before you submit. Do not describe a check as passed unless you ran it.

## 4. Use Code0 and keep an honest activity record

The assessment specifically asks you to use the Code0 VS Code extension. Install it from the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=frigga.code0), open this project in VS Code, and use Code0 for the prompts below. Read its output, inspect any proposed diff, and run the relevant manual check yourself. The prompts are suggestions; adjust them to match what you actually need.

### Prompt A — trace the architecture

```text
Read this project without changing files. Trace the create-task request from the React form through the API helper, Express route, controller, Mongoose model, and response back to the UI. Explain the responsibility of each file and name two edge cases I should verify manually. Keep the explanation specific to the existing code.
```

### Prompt B — review API validation

```text
Review server/src/controllers/taskController.js and server/src/models/Task.js. Do not edit files yet. Check create and partial-update validation for empty titles, unsupported keys, invalid enum values, date input, invalid MongoDB IDs, and Mongoose errors. Report concrete gaps with file and line references, and suggest the smallest safe fix for each.
```

### Prompt C — review the React form workflow

```text
Inspect client/src/components/TaskForm.jsx and the save flow in client/src/App.jsx. Look for user-facing issues in required-field handling, edit mode, date values, saving/error states, and keyboard/accessibility behavior. Do not change files. Give me a short checklist I can verify in the browser.
```

### Prompt D — diagnose an error path

```text
Trace what happens when the API is offline and when the API returns a 400 validation response. Review client/src/api.js and client/src/App.jsx. Identify whether the message reaches the right UI state and propose a minimal fix only if a concrete problem exists. Explain the change before applying it.
```

### Prompt E — test and README review

```text
Compare README.md and docs/assessment-guide.md with the actual routes and scripts in this repository. Find commands, endpoints, or claims that are inaccurate or missing. Do not claim a workflow passed. Suggest edits, and tell me what I must run manually to verify the updated instructions.
```

### Record 3–5 activities you actually completed

Fill this in from your Code0 history after using the extension. Keep the prompt or a short summary, what Code0 contributed, how you independently checked its result, and the outcome. Do not copy these prompts into the log as completed work unless you actually ran them.

| # | Date | File/task and prompt summary | How Code0 helped | What I checked myself | Final outcome |
| --- | --- | --- | --- | --- | --- |
| 1 | [fill in] | [fill in] | [fill in] | [fill in] | [fill in] |
| 2 | [fill in] | [fill in] | [fill in] | [fill in] | [fill in] |
| 3 | [fill in] | [fill in] | [fill in] | [fill in] | [fill in] |
| 4 | [optional] | [fill in] | [fill in] | [fill in] | [fill in] |
| 5 | [optional] | [fill in] | [fill in] | [fill in] | [fill in] |

## 5. Capture a screenshot or short demo

1. Start the app and create a few representative tasks, including different statuses and priorities.
2. Arrange the screen so the summary and task list are visible, then capture the browser with Snipping Tool or another screen capture tool.
3. Save the real screenshot as `docs/screenshots/tasknest-dashboard.png` and add it to the repository. Do not include your `.env` contents or browser credentials in the capture.
4. If you record a demo instead, show create, edit, status change, filter/search, and delete. Keep it short and make sure the app is running against the configured MongoDB.

## 6. Prepare and publish the public GitHub repository

Before pushing, check `git status`, review the files, confirm `.env` is ignored, and make sure the README activity log matches what you actually did. The source should not contain secrets.

1. Create a **public** empty repository on GitHub, for example `tasknest-mern-assessment`. Do not initialize it with a README because this project already has one.
2. From the project folder, run these commands, replacing the URL with your repository URL:

   ```powershell
   git init
   git add .
   git status
   git commit -m "Build TaskNest MERN task manager"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/tasknest-mern-assessment.git
   git push -u origin main
   ```

3. Open the public GitHub page in a private browser window or signed-out view and check that the README, source files, screenshot, and setup instructions are visible.
4. Submit the repository URL and any demo link through the submission method in the assessment email before its 72-hour deadline.

## 7. Be ready to explain

- Why `Task` is a Mongoose model and what the schema's enum and length rules protect.
- How Express maps HTTP methods to controller functions.
- Why updates use `runValidators: true` and return the updated document.
- How the Vite proxy lets the React client call `/api` during development.
- Which errors return 400, 404, or 500 and where the user sees those messages.
- What the app does not include, especially authentication and multi-user ownership.
