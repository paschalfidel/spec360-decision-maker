# Spec360 Admin — Connection Guide

## Folder structure you need

```
spec360/
├── backend/          ← Express API (already built)
└── admin/            ← Admin dashboard (new Vite React app)
```

---

## Step 1 — Add admin credentials to backend `.env`

Open `backend/.env` and add these three lines:

```env
ADMIN_PASSWORD=ChooseAStrongPassword123!
ADMIN_SECRET=paste_a_long_random_string_here
ADMIN_URL=http://localhost:5174
```

**Generate ADMIN_SECRET** — run this once in your terminal and paste the output:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

> `ADMIN_PASSWORD` = what you type into the login form  
> `ADMIN_SECRET`   = the token the server returns after a correct login (never share this)

---

## Step 2 — Restart your backend

```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB connected
🚀 Server running on port 5001
🌐 Allowed origins: http://localhost:5173, http://localhost:5174
```

---

## Step 3 — Set up the admin app

```bash
cd admin
npm install
```

Create `admin/.env.development`:
```env
VITE_API_URL=
```
*(Leave it empty — Vite's proxy forwards all `/api` calls to `localhost:5001` automatically)*

---

## Step 4 — Copy your logo

Copy `spec360-logo.PNG` into:
```
admin/src/assets/spec360-logo.PNG
```

---

## Step 5 — Start the admin dashboard

```bash
cd admin
npm run dev
```

Open your browser: **http://localhost:5174**

You'll see the Spec360 Admin login screen. Enter the `ADMIN_PASSWORD` you set in Step 1.

---

## Step 6 — Verify it works

After logging in:

1. **Dashboard** — should show phone counts, brand breakdown, price stats
2. **Phones** — should list all 459 phones from your MongoDB catalog
3. Try **editing** a phone price → click the pencil icon → change price → Save
4. Try **toggling** availability → click the eye icon → phone hides/shows from customer app
5. Try **adding** a new phone → click "Add Phone" button

---

## Deploying the admin to Vercel (production)

### 1. Push admin folder to GitHub
```bash
cd admin
git init
git add .
git commit -m "Admin dashboard"
git remote add origin https://github.com/your-username/spec360-admin.git
git push -u origin main
```

### 2. Deploy to Vercel
1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your `spec360-admin` repo
3. Framework: **Vite**
4. Add environment variable:
   ```
   VITE_API_URL = https://your-spec360-backend.onrender.com
   ```
5. Deploy

### 3. Update backend CORS
In your backend on Render, add/update:
```env
ADMIN_URL=https://spec360-admin.vercel.app
```
Then redeploy the backend (Render auto-redeploys when env vars change).

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Login says "Incorrect password" | Check `ADMIN_PASSWORD` in `backend/.env` matches exactly what you type |
| Login says "Network error" | Backend is not running — run `npm run dev` in `backend/` |
| Phones table is empty | Run `npm run import` in `backend/` to seed the database |
| CORS error in browser console | Make sure `ADMIN_URL=http://localhost:5174` is in `backend/.env` and backend restarted |
| `Cannot find module '../assets/spec360-logo.PNG'` | Copy the logo file to `admin/src/assets/` |
| Stats show 0 phones | Database is empty — run `npm run import` |