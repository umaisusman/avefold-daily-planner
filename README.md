# AveFold Daily Planner

A small, responsive daily task planner built for the AveFold Software Engineer practical assignment by **Muhammad Umais Usman**.

## What it does

- Add a task with a title and an optional time
- Mark a task complete or incomplete
- Delete a task
- Filter tasks by **All**, **Active**, or **Completed**
- See how many tasks remain
- Save tasks in browser `localStorage`, so they remain after a refresh
- Show a clear empty state when there are no tasks, no active tasks, or no completed tasks
- Work on desktop and mobile screen sizes

Optional extras included:

- Edit a task title, time, and priority
- Low / normal / high priority labels
- Clear completed tasks
- Progress bar
- Time-based ordering for active tasks

## Run it

No build step or package installation is required.

### Option 1: open the file

Open `index.html` in a browser.

### Option 2: local server (recommended)

From this folder:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Files

- `index.html` — page structure
- `styles.css` — responsive layout and visual design
- `app.js` — task state, rendering, filters, editing, and local storage
- `screenshots/desktop.png` — desktop screenshot
- `screenshots/mobile.png` — mobile screenshot

## Testing performed

The app was tested in Chromium at desktop and mobile sizes. The following checks passed:

- [x] Empty state shown when there are no tasks
- [x] Empty task title is blocked with a clear error
- [x] Add a task with the button and with the Enter key
- [x] Add tasks with and without a time
- [x] Duplicate task titles are handled safely
- [x] Tasks with times are ordered by time; tasks without a time show “Any time”
- [x] Mark a task complete and incomplete again
- [x] Remaining-task count updates correctly
- [x] All, Active, and Completed filters show the correct tasks
- [x] Empty states for Active and Completed filters
- [x] Edit a task
- [x] Delete a task
- [x] Clear completed tasks
- [x] Refresh the page and confirm tasks persist in `localStorage`
- [x] Task titles are rendered safely as text, not HTML
- [x] Desktop layout has no horizontal overflow
- [x] Mobile layout at 390px has no horizontal overflow
- [x] Form labels, filter pressed states, checkbox labels, and live remaining count are present for accessibility
- [x] No page or console errors during the automated browser test

## Tool note

Codex was not available in the environment used to build this submission, so the app was built with the Muse AI coding assistant instead. No claim is made that Codex was used.
