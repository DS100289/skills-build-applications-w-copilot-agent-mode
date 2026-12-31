# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Keep page rendering and interaction in React; use the shared API client for all `/api` requests. Each page handles loading, empty, and API-error states accessibly.
- Logic tier decision: Keep HTTP parsing, validation, and response status mapping in Express routes/services. Validate request values and referenced IDs before database operations so malformed input produces deliberate 4xx responses rather than cast errors.
- Data tier decision: Define required fields and relationships in Mongoose models, and keep persistence and seed data in the data tier. Do not add authentication as part of this exercise.
- Activity tracking approach: Accept `userId`, `teamId`, `type`, and `minutes`; verify the user and team exist, persist their references, and set `points` and `occurredAt` in the backend.
- Team management approach: Store team name and mascot with member references. Require a non-empty name and return the submitted team fields in create and list responses.
- Leaderboard approach: Sum activity points by team, sort highest total first, and return team name, total points, and a 1-based rank.
- Workout suggestions approach: Find the user by email, use their goal and recent activity pattern to select a suggestion, and include a reason. Return a deliberate 4xx when no user matches.

## Test plan

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — failures indicate model fields, required validation, relationships, or defaults do not satisfy the data contract.
- API command: `npm run test:api --prefix octofit-tracker/backend` — failures indicate route behavior, validation/status codes, persistence, leaderboard aggregation, or workout recommendations do not satisfy the API contract.
- Frontend command: `npm test --prefix octofit-tracker/frontend` — failures indicate pages do not request or render API data correctly, or are missing accessible loading, empty, or error states.
- Backend build command: `npm run build --prefix octofit-tracker/backend` — failures indicate backend TypeScript compilation or type-checking errors.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` — failures indicate frontend TypeScript compilation or Vite production-build errors.
