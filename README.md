# Mansa Goal Tracker

A cloud-ready goal and task tracking app for the Mansa Consulting team.

## Tech Stack
- **Frontend**: React + Vite
- **Database**: Firebase Firestore (cloud, free tier)
- **Hosting**: Vercel (free)

---

## Setup Guide (One-time, ~20 minutes)

### Step 1 — Install dependencies

```bash
cd mansa-goal-tracker
npm install
```

### Step 2 — Create a Firebase project

1. Go to https://console.firebase.google.com
2. Click **Add project** → name it `mansa-goal-tracker` → Create
3. In the left sidebar, click **Firestore Database** → Create database → **Start in test mode** → Next → Enable
4. Click the ⚙️ gear icon (Project Settings) → scroll down to **Your apps** → click **</>** (Web)
5. Register app (any name) → copy the `firebaseConfig` object

### Step 3 — Add Firebase credentials

Open `src/lib/firebase.js` and replace the placeholder values with your real config:

```js
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "mansa-goal-tracker.firebaseapp.com",
  projectId: "mansa-goal-tracker",
  // ... etc
}
```

### Step 4 — Change the admin password

Open `src/lib/auth.jsx` and change:
```js
const ADMIN_PASSWORD = 'mansa-admin-2024'
```
to something only you know.

### Step 5 — Test locally

```bash
npm run dev
```
Open http://localhost:5173

Log in with your admin password → go to Admin Panel → create your first project.

---

## Deploy to Vercel (make it live online)

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
# Create a repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/mansa-goal-tracker.git
git push -u origin main
```

### Step 2 — Deploy to Vercel

1. Go to https://vercel.com → Sign up with GitHub
2. Click **Add New Project** → Import your `mansa-goal-tracker` repo
3. Leave all settings as default → click **Deploy**
4. Done! Your app is live at `https://mansa-goal-tracker.vercel.app`

Every time you push to GitHub, Vercel auto-deploys.

---

## How to use

### Admin
- Log in with the admin password (set in `src/lib/auth.jsx`)
- Go to **Admin Panel** to create projects, set passwords, add team members
- You can see and access all projects

### Team members
- Go to your Vercel URL
- Select their project from the dropdown
- Enter the project password
- They can only see that project

---

## Firestore Security Rules (important before going live!)

In Firebase Console → Firestore → Rules, replace the default with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // For now — tighten before production
    }
  }
}
```

For a fully locked-down version, contact your developer to add proper auth rules.
