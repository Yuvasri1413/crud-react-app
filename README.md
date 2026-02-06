# User Manager

A simple web app to **add, view, edit, and delete users**. You can run it on your computer or deploy it to Netlify and use it online.

## What it does

- **Add user** – First name, last name, email, phone (with validation)
- **View users** – Table of all users
- **Edit user** – Change details and save
- **Delete user** – Remove a user

## What it uses

- **React** – UI
- **TypeScript** – Typed JavaScript
- **Vite** – Build tool and dev server
- **MUI (Material UI)** – Buttons, table, layout
- **TanStack Query** – Loading data and keeping the list in sync
- **React Hook Form + Zod** – Form inputs and validation
- **Axios** – HTTP requests to the API

**Local development:** Uses **json-server** as a mock API (data in `db.json`).  
**Netlify:** Uses a **serverless function** and **Netlify Blobs** so CRUD works without a separate backend.

## How to run locally

```bash
npm install
npm run api
```

In another terminal:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## How to deploy (Netlify)

Push this repo to GitHub, then in Netlify: **Add new site** → **Import from Git** → choose the repo. Build and deploy. The app and API will work; no extra setup needed.

## License

MIT
