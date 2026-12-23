# AI Fitness Web App — UI

React + TypeScript + Vite frontend. All data, auth, diet-plan, contact, and
webcam pose-detection logic lives in a separate Java backend, built as two
independent Spring Boot projects in IntelliJ IDEA:

- [JAVA_BFF_SPEC.md](./JAVA_BFF_SPEC.md) — build prompt for `aifitness-bff`
  (the only backend the UI talks to, `http://localhost:8080/api`)
- [JAVA_SERVICE_SPEC.md](./JAVA_SERVICE_SPEC.md) — build prompt for
  `aifitness-service` (owns persistence/business logic/MySQL, called only by
  `aifitness-bff`)

## Running the UI

```powershell
npm install
npm run dev        # http://localhost:5500
npm run build      # typecheck + production build into dist/
npm run typecheck
```

## Configuration

Optionally set `VITE_BFF_BASE_URL` in a `.env.local` file (git-ignored) if the
BFF isn't at the default `http://localhost:8080/api`. No API keys live in the
UI: ExerciseDB is called by the BFF.

## Structure

```
src/
  api/          client.ts (GraphQL query/mutation + SSE subscription), bff.ts (all BFF calls), types.ts
  components/   ContactForm, DietPlanModal, ForgotPasswordModal
  hooks/        usePageStyles (scopes each legacy page stylesheet to its route)
  pages/        LoginPage, SignupPage, HomePage, ExercisesPage, VirtualPage
  styles/       original CSS files
  assets/       images
legacy/         original static HTML/JS version, kept for reference only
```

## Routes

| Route | Purpose |
|---|---|
| `/login` | Entry page / login (with forgot-password dialog) |
| `/signup` | Sign up |
| `/home` | Home page (diet plans, plans, team, contact us) |
| `/exercises/diamond`, `/exercises/gold`, `/exercises/silver` | Exercise viewer per plan |
| `/virtual` | Live webcam pose detection / calorie tracking |

## Backend

The UI talks only to the BFF, and only over GraphQL (`POST /api/graphql`),
including the live video, which is a GraphQL subscription over SSE. Build the
BFF GraphQL layer from [JAVA_BFF_GRAPHQL_SPEC.md](./JAVA_BFF_GRAPHQL_SPEC.md).

| Feature | BFF operation |
|---|---|
| Login / Sign up / Reset password | mutations `login`, `register`, `resetPassword` |
| Diet plans | query `dietPlan(planCode)` |
| Contact us | mutation `sendContactMessage` |
| Exercises | queries `bodyParts(plan)`, `exercises(bodyPart)` |
| Virtual fitness | subscription `videoFrame`, mutation `resetVision` |
