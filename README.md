# User Manager – CRUD React App

A React + TypeScript CRUD web application for managing user data. It uses a **schema-driven form** so new fields can be added with minimal code changes.

## Features

- **User form**: First Name, Last Name, Phone Number, Email (validation + required fields)
- **CRUD**: Create, Read, Update, Delete users via API
- **Extensibility**: Configuration-driven form; adding a new field is a small, localized change
- **UI**: Clean layout, loading and error states, success messages
- **Tech**: React 18, TypeScript, Vite, TanStack Query, React Hook Form + Zod, Axios

## Setup

### Prerequisites

- Node.js 18+
- npm (or yarn/pnpm)

### Install and run

```bash
# Install dependencies
npm install

# Start the mock API (required for CRUD)
npm run api

# In another terminal: start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The app proxies `/api` to the mock API.

### Mock API (JSON Server)

The project includes a mock REST API via [json-server](https://github.com/typicode/json-server).

- **Start**: `npm run api` (runs on port 3001)
- **Data**: Edit `db.json` to change initial users
- **Endpoints**: `GET/POST /users`, `GET/PATCH/DELETE /users/:id`

The Vite dev server proxies `/api` to `http://localhost:3001`, so the app calls `/api/users` and the proxy forwards to the mock API.

### Build and preview

```bash
npm run build
npm run preview
```

For production, set `VITE_API_URL` to your real API base URL (e.g. `https://api.example.com`) so requests go to your backend instead of `/api`.

## How to add a new field

The form is **configuration-driven**. To add a field (e.g. "Date of Birth" or "Address"):

1. **`src/types/user.ts`**  
   Add the property to the `User` interface (and ensure your API returns it).

2. **`src/validation/userSchema.ts`**  
   - Add a rule in `fieldValidations` (e.g. `dateOfBirth: z.string().min(1, 'Date of birth is required')`).
   - Add the same key to the `userSchema` object.

3. **`src/config/userFormSchema.ts`**  
   Add one entry to the `USER_FORM_FIELDS` array, for example:

   ```ts
   {
     name: 'dateOfBirth',
     label: 'Date of Birth',
     type: 'text',  // or a new type if you extend the form renderer
     required: true,
     placeholder: 'YYYY-MM-DD',
     validation: fieldValidations.dateOfBirth,
   }
   ```

No changes are required in `UserForm`, `UserList`, or API code; the form and types are driven by the schema and config.

## Design decisions and assumptions

- **TypeScript**: Used for type safety and clearer props/state; aligns with the “Bonus” criteria.
- **Schema-driven form**: `USER_FORM_FIELDS` + Zod schema define fields and validation in one place; adding a field is a small, consistent change.
- **TanStack Query**: Handles server state, loading/error, and cache invalidation after mutations.
- **React Hook Form + Zod**: Validation is centralized in Zod; the form only renders from config.
- **API base URL**: In dev, the app uses the Vite proxy to `/api`. For production, `VITE_API_URL` can point to a real API.
- **IDs**: Mock API uses string IDs (e.g. `"1"`). If your API uses numeric IDs, you can change the `User` type and ensure the API client sends/receives them correctly.

## Deployment

The app is a static Vite build. You can deploy it to **Netlify**, **Vercel**, or **GitHub Pages**.

### Netlify (CRUD works out of the box)

The repo includes a Netlify serverless API and redirects so CRUD works on Netlify without a separate backend:

- **`public/_redirects`** – Sends `/api/*` to the serverless function and `/*` to `index.html` (SPA).
- **`netlify/functions/api.js`** – Implements GET/POST/PATCH/DELETE for users using Netlify Blobs for storage.
- **`netlify.toml`** – Build command, publish directory `dist`, and functions folder.

Connect the repo to Netlify; no extra env vars are needed. Data is stored in Netlify Blobs (persists across requests).

### Other hosts

- **Vercel / GitHub Pages**: Build with `npm run build`, publish `dist`. Set `VITE_API_URL` to your own API base URL so CRUD requests go to your backend.

## Project structure

```
src/
  api/          # API client and user endpoints
  config/       # Form field config (extensibility)
  components/   # Layout, UserForm, UserList, Message
  hooks/        # useUsers, useCreateUser, useUpdateUser, useDeleteUser
  types/        # User types
  validation/   # Zod schema and field validations
  App.tsx
  main.tsx
db.json         # Mock API data
```

## License

MIT
