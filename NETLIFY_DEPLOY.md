# Step-by-step: Deploy to Netlify with Git

Use **Git + Netlify** so your app **and** the `/api/users` CRUD API work. (Do **not** use drag-and-drop deploy—the API will not work.)

---

## Part 1: Put your project on GitHub

### Step 1: Open a terminal in your project folder

- In Cursor/VS Code: **Terminal** → **New Terminal**
- Or open Command Prompt / PowerShell and run:  
  `cd "c:\Users\yuva\crud React project"`

### Step 2: Check if Git is installed

```bash
git --version
```

If you see a version number, continue. If not, install Git: https://git-scm.com/download/win

### Step 3: Initialize Git (if this folder is not a repo yet)

```bash
git init
```

(Skip this if you already ran `git init` or cloned this project from Git.)

### Step 4: Add all files and commit

```bash
git add .
git commit -m "Ready for Netlify deploy"
```

### Step 5: Create a new repository on GitHub

1. Go to **https://github.com** and sign in.
2. Click the **+** (top right) → **New repository**.
3. **Repository name:** e.g. `crud-react-project`.
4. Choose **Public**.
5. **Do not** check “Add a README” (you already have code).
6. Click **Create repository**.

### Step 6: Connect your folder to GitHub and push

GitHub will show commands; use these (replace `YOUR_USERNAME` and `crud-react-project` with your GitHub username and repo name):

```bash
git remote add origin https://github.com/YOUR_USERNAME/crud-react-project.git
git branch -M main
git push -u origin main
```

When asked, sign in to GitHub (browser or token). After this, your code is on GitHub.

---

## Part 2: Deploy on Netlify from GitHub

### Step 7: Open Netlify and start “Add new site”

1. Go to **https://app.netlify.com** and sign in.
2. Click **Add new site** → **Import an existing project**.

### Step 8: Connect to GitHub

1. Click **Deploy with GitHub** (or GitLab/Bitbucket if you use that).
2. If asked, **Authorize Netlify** to access your GitHub account.
3. Choose **Configure Netlify on GitHub** (or “All repositories” if you prefer).
4. In the list, select the repo you pushed (e.g. **crud-react-project**).

### Step 9: Check build settings

Netlify will read `netlify.toml` from your repo. You should see something like:

| Setting           | Value              |
|-------------------|--------------------|
| Build command     | `npm run build`    |
| Publish directory | `dist`             |
| Functions         | `netlify/functions`|

If any of these are missing, type them in. Then click **Deploy site** (or **Deploy crud-react-project**).

### Step 10: Wait for the build

- The build runs (install dependencies → build → deploy).
- When it finishes, you’ll see **Site is live** and a URL like `https://something.netlify.app`.

### Step 11: Test the site and API

1. Open the site URL. You should see your User Manager app.
2. Open: `https://YOUR-SITE-NAME.netlify.app/api/users`  
   You should get `200` and JSON (e.g. `[]`).
3. In the app, click **Add user**, fill the form, and submit. It should work without 404.

---

## Part 3: Later updates (after you change code)

1. Save your changes in the project.
2. In the terminal (in the project folder):

```bash
git add .
git commit -m "Describe your change"
git push
```

3. Netlify will automatically run a new build and update the site (usually within 1–2 minutes).

---

## Troubleshooting

| Problem | What to do |
|--------|------------|
| **404 on /api/users** | Use **Import from Git** (not drag-and-drop). In Netlify: **Site configuration** → **Functions** and confirm an **api** function is listed. |
| **Build failed** | Open the **Deploy** tab → failed deploy → **View build log** and fix the error (e.g. missing env, wrong Node version). |
| **Git push asks for login** | Use a **Personal Access Token** as password, or set up **SSH** with GitHub. |

---

## Summary

1. Put project in Git and push to **GitHub**.
2. In **Netlify**, **Add new site** → **Import an existing project** → connect **GitHub** and choose your repo.
3. Let Netlify use **netlify.toml** (build + publish + functions), then **Deploy**.
4. Use the live URL; `/api/users` and the app will work together.
