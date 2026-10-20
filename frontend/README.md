# Evently Web App

The React frontend for [Evently](../README.md). It is built with React 18, TypeScript, Vite, and Tailwind CSS.

For setup, environment variables, and the API reference, see the [root README](../README.md).

## Scripts

Run these from the repository root. Dependencies are installed once with `npm install` at the root.

| Command | Description |
| --- | --- |
| `npm run dev --workspace=frontend` | Start the Vite dev server at http://localhost:5173. `/api` is proxied to http://localhost:5000. |
| `npm run build --workspace=frontend` | Create a production build in `frontend/dist/`. |
| `npm run preview --workspace=frontend` | Serve the production build locally. |
| `npm run lint --workspace=frontend` | Run ESLint. |

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000/api` | API base URL. `/api` is appended if missing. Inlined at build time. |

## Structure

- `src/pages`: Route-level screens, such as the events list, event detail, checkout, profile, admin, and auth pages.
- `src/components`: Shared UI, including the header, sidebar, calendar export, event map, skeleton loaders, route guard, and error boundary.
- `src/context`: React Context providers for events, the signed-in user, and notifications.
- `src/hooks`: Reusable hooks such as `useDebounce` and `useInfiniteScroll`.
- `src/services/api.ts`: Axios client. It attaches the access token and refreshes it on `401`.
- `src/utils/calendar.ts`: Helpers that build `.ics` files and Google Calendar links.

UI conventions, such as colours, spacing, and component patterns, are in [`docs/style-guide.md`](../docs/style-guide.md).
