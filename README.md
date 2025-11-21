# Simple Task Calendar

A small React + TypeScript calendar application with authentication, event management and local persistence.  
Originally built as a test assignment and then extended to showcase idiomatic Redux Toolkit and basic auth flows.

> All data (users, auth state, events) is stored in `localStorage`.  
> No real backend is used – API calls are simulated with small artificial delays.

---

## Live Demo

> Replace this after deployment to GitHub Pages.

- **Demo:** _TBD_ – `https://oshpikovskaia.github.io/simple-task-calendar/`

---

## Features

### Authentication

- Login using mock users from `mockUsers.json`.
- Simple registration:
  - Validates unique `username`.
  - Stores new users in `localStorage`.
  - Automatically logs the user in after successful registration.
- Session restore:
  - `isAuth` and `username` are stored in `localStorage`.
  - On app start, the app restores the user via a `restoreSession` thunk.

### Users & Storage

- First run:
  - Users are loaded from `mockUsers.json` via `UserService`.
  - Users are normalized and saved to `localStorage`.
- Next runs:
  - Users are read from `localStorage` via `storage.getUsers()`.

### Calendar & Events

- Calendar UI built with **Ant Design** `Calendar`.
- Events are user-specific:
  - A user sees events where they are either `author` or `guest`.
- Each day cell:
  - Renders all events for that date.
  - Displays a checkbox to toggle completion.
  - Shows guest name + event description in a single line with ellipsis.
  - Shows full text inside a tooltip (`guest: description`).

### Event Creation

- Event modal with a form:
  - Event description.
  - Date (cannot be in the past).
  - Guest selection (from registered users).
- On submit:
  - A loading state is shown on the “Create” button.
  - A small artificial delay simulates a real API call.
  - The modal closes only after `createEvent` succeeds.
- Each event:
  - Receives a generated `id` (`crypto.randomUUID` fallback).
  - Has `completed: false` by default.

### Event Completion

- Each event row:
  - Has a checkbox bound to `event.completed`.
  - Uses a thunk `toggleEventCompleted` to:
    - Flip `completed` in `localStorage`.
    - Update the Redux state with the current user’s events.
  - Completed events are rendered with a strikethrough style (on the description only).

---

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** for dev server and bundling
- **Redux Toolkit** (`configureStore`, `createSlice`, `createAsyncThunk`)
- **React Redux** with typed hooks (`useAppDispatch`, `useAppSelector`)
- **React Router** (protected route for the calendar)
- **Ant Design 5** (layout, forms, modals, calendar, inputs)
- **dayjs** for date formatting and validation
- **axios** for initial mock users fetch
- **ESLint** (flat config) + **Prettier** for linting and formatting
- **Yarn** as the package manager

---

## Project Structure

Simplified folder structure:

```text
src/
  api/
    UserService.ts       # Loads users from mockUsers.json + localStorage
  components/
    EventCalendar.tsx    # Calendar view with events, checkboxes, tooltips
    EventForm.tsx        # Modal event creation form
    LoginForm.tsx        # Login / Register form
  constants/
    date.ts              # Date format (YYYY-MM-DD)
  hooks/
    useAppDispatch.ts    # Typed Redux dispatch
    useAppSelector.ts    # Typed Redux selector
  models/
    IEvent.ts            # Event model + payload type for creation
    IUser.ts             # User model
  pages/
    Event.tsx            # Calendar page (protected)
    Login.tsx            # Login/registration page
  router/
    index.tsx            # Routing configuration
  store/
    index.ts             # Redux store configuration
    reducers/
      auth/
        authSlice.ts     # Auth state: login, register, restoreSession, logout
      event/
        eventSlice.ts    # Event state: fetchEvents, createEvent, toggleEventCompleted
  utils/
    storage.ts           # Wrapper around localStorage for auth/users/events
    delay.ts             # Small async delay helper for fake network latency
    rules.ts             # Shared validation rules for Ant Design forms

public/
  mockUsers.json         # Seed users for the first run
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (recommended 20+)
- **Yarn** (classic) installed globally

### Installation

```bash
# install dependencies
yarn install
```

### Scripts

```bash
# run dev server (Vite)
yarn dev

# build for production
yarn build

# run linter
yarn lint

# run linter with autofix
yarn fix

# preview the production build locally
yarn preview
```

By default Vite serves the app on `http://localhost:5173`.

---

## Implementation Details

### Auth Flow

#### `login` thunk

- Loads users from `UserService.getUsers()`.
- Searches for a user with matching `username` and `password`.
- On success:
  - Saves `isAuth` and `username` to `localStorage` via `storage`.
  - Stores the full `IUser` in Redux state.
- On failure:
  - Returns a typed `rejectWithValue('Incorrect username or password')`.

#### `registerUser` thunk

- Loads existing users.
- Checks if the `username` is already taken.
- Creates a new `IUser` with a generated `id`.
- Persists the updated list of users to `localStorage`.
- Sets auth data (`isAuth`, `username`) and logs in the new user immediately.

#### `restoreSession` thunk

- Reads `isAuth` and `username` from `localStorage`.
- Loads users from `UserService.getUsers()`.
- Finds the current user by `username`.
- Restores `auth.user` and `auth.isAuth` if a matching user is found.
- If there is no valid stored session, auth state remains unauthenticated.

### Event Flow

#### `createEvent` thunk

- Accepts a `NewEventPayload` (event data without `id` and `completed`).
- Uses `delay()` to simulate network latency.
- Generates an `id` (via `crypto.randomUUID` or a timestamp-based fallback).
- Sets `completed: false` by default.
- Appends the new event to the list in `localStorage`.
- Returns the created `IEvent` to update Redux state.

#### `toggleEventCompleted` thunk

- Accepts `{ username, id }`.
- Loads all events from `localStorage`.
- Toggles `completed` for the event with the matching `id`.
- Writes the updated list back to `localStorage`.
- Filters events to return only those where the current user is `author` or `guest`.
- Updates Redux state with the filtered list for the current user.

### UI Behavior

#### Login / Registration form

- Single form handles both login and registration.
- Local `mode` state (`'login' | 'register'`) decides:
  - Which thunk to dispatch (`login` or `registerUser`).
  - Which button displays a loading spinner.
- Global `auth.isLoading` is combined with `mode`:
  - Spinner is shown only on the active button.
  - Both buttons are disabled during any auth request.
- Navigation to the calendar happens only after  
  `dispatch(thunk).unwrap()` resolves successfully.

#### Event creation modal

- “Create” button shows a loading state while `createEvent` is pending.
- The modal is closed only after `createEvent` resolves successfully.
- On error, the modal stays open and an error message can be shown.
- After successful submission, the form fields are reset.

#### Calendar cells

- Each cell shows a list of events for that date.
- Each event row:
  - Has a checkbox for completion.
  - Renders guest name and event description in a single line with text ellipsis.
  - Shows a tooltip with full `guest: description` text.
  - Uses a strikethrough style for completed events (only on the description, not on the guest label).

---

## Linting & Formatting

The project uses:

- **ESLint** (flat config) for:
  - TypeScript rules.
  - React and React Hooks rules.
  - Import ordering.
  - Basic code quality checks.
- **Prettier** for formatting:
  - Consistent indentation.
  - Semicolons.
  - Maximum line length.
  - Trailing newline at the end of files.

Recommended VS Code settings:

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "[css]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[scss]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

---

After this workflow runs successfully on `main`, the app will be available at:

```text
https://oshpikovskaia.github.io/simple-test-calendar/
```

---

## Possible Improvements

- Replace `localStorage` with a real backend API (REST or GraphQL).
- Add filters, search or grouping for events.
- Add a user profile page and role-based behavior.
- Add tests (unit and integration) for slices and key components.
- Improve error handling and UX (toasts, inline validation, etc.).
- Extract more shared UI components (buttons, layout wrappers) if the app grows.

---

## License

This project is provided as-is for demonstration and test-task purposes.  
You are free to adapt it for your own portfolio, experiments, or learning.
