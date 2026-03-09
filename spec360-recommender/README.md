# Spec360 — Phone Recommender App

Spec360 is a smart phone recommendation app that helps users find the best phone within their budget. Users answer a short quiz about their preferences (OS, camera, gaming, battery, storage, etc.) and receive the top 2 recommended phones from a live MongoDB catalog of 459 devices.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), Tailwind CSS, Framer Motion |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (Mongoose ODM) |
| Routing | React Router v6 |

---

## Project Structure

```
spec360/
├── frontend/                        # React app (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── QuestionCard.jsx     # Quiz question UI
│   │   │   ├── ResultCard.jsx       # Phone result card (Best Match / Runner-Up)
│   │   │   └── ProgessBar.jsx       # Quiz progress bar
│   │   ├── pages/
│   │   │   ├── Home.jsx             # Landing page
│   │   │   ├── Quiz.jsx             # Quiz flow + API call
│   │   │   └── Result.jsx           # Shows top 2 recommendations
│   │   ├── data/
│   │   │   └── questions.js         # Quiz questions and options
│   │   ├── App.jsx                  # Route definitions
│   │   └── main.jsx                 # React entry point
│   ├── .env                         # Frontend environment variables
│   └── index.css                    # Tailwind + global styles
│
├── backend/                         # Express API
│   ├── data/
│   │   └── phones.json              # 459 phones exported from Excel
│   ├── models/
│   │   ├── Phone.js                 # Phone schema (Mongoose)
│   │   └── Decision.js              # Decision/session schema
│   ├── routes/
│   │   ├── phoneRoutes.js           # CRUD routes for phones
│   │   └── recommendRoutes.js       # POST /api/recommend
│   ├── services/
│   │   └── recommendService.js      # Recommendation logic (scoring engine)
│   ├── scripts/
│   │   └── importPhones.js          # One-time DB seeder script
│   ├── server.js                    # Express app entry point
│   └── .env                         # Backend environment variables
│
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- A [MongoDB Atlas](https://cloud.mongodb.com) account and cluster
- npm

---

### 1. Clone the repository

```bash
git clone https://github.com/your-username/spec360-decision-maker.git
cd spec360-decision-maker
```

---

### 2. Backend Setup

```bash
cd server
npm install
```

Create your `.env` file inside the `backend/` folder:

```env
MONGO_URI=mongodb+srv://yourUsername:yourPassword@cluster0.xxxxx.mongodb.net/spec360?retryWrites=true&w=majority
PORT=5001
CLIENT_URL=http://localhost:5173
```

> **MongoDB Atlas setup:**
> 1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
> 2. Create a free cluster
> 3. Under **Network Access**, add IP `0.0.0.0/0` to allow connections from anywhere
> 4. Under **Database Access**, create a user with read/write permissions
> 5. Click **Connect → Drivers** and copy your connection string into `MONGO_URI`

---

### 3. Seed the Database

Place `phones.json` in `backend/data/`, then run:

```bash
npm run import
```

Expected output:
```
✅ Connected to MongoDB
🗑️  Cleared existing phones
✅ Imported 459 phones successfully
```

You can verify by visiting MongoDB Atlas → Browse Collections → `spec360` → `phones` (should show 459 documents).

---

### 4. Start the Backend Server

```bash
# Development (auto-restarts on changes)
npm run dev

# Production
npm start
```

Expected output:
```
✅ MongoDB connected
🚀 Server running on port 5001
```

---

### 5. Frontend Setup

```bash
cd spec360-recommender
npm install
```

Create your `.env` file inside the `frontend/` folder:

```env
VITE_API_URL=http://localhost:5001
```

Start the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## How It Works

### Quiz Flow
1. User lands on the **Home** page and clicks **Start Decision**
2. User answers **8 questions** covering budget, OS, camera, gaming, battery, storage, form factor, and condition preference
3. On the final answer, the frontend sends a `POST /api/recommend` request to the backend with all answers

### Recommendation Engine (`recommendService.js`)
The engine works in two strict steps:

**Step 1 — Hard Budget Filter**
Phones are filtered by price range in MongoDB *before* any scoring happens. A phone outside the user's budget tier can never be recommended, no matter how high its feature scores are.

| Quiz Answer | Price Range |
|---|---|
| Below ₦300k | ₦0 – ₦299,999 |
| ₦300k – ₦700k | ₦300,000 – ₦700,000 |
| Above ₦700k | ₦700,001+ |

**Step 2 — Feature Scoring**
Only budget-eligible phones are scored based on user preferences:

| Preference | Score Contribution |
|---|---|
| Camera | `cameraScore × 1.5` |
| Gaming | `gamingScore × 1.5` |
| Battery | `batteryScore × 1.0` |
| Storage match | `+4` exact, `+2` if exceeds |
| Condition match | `+3` |
| Performance | `performanceScore × 0.5` (tiebreaker) |

The top 2 highest-scoring phones are returned as recommendations.

---

## API Endpoints

### `POST /api/recommend`
Submit quiz answers and receive top 2 phone recommendations.

**Request body:**
```json
{
  "budget": "₦300k - ₦700k",
  "os": "iOS",
  "camera": "Yes",
  "gaming": "No",
  "battery": "Yes",
  "storage": "128GB is fine",
  "formFactor": "Standard",
  "condition": "Brand New"
}
```

**Response:**
```json
{
  "recommendations": [
    {
      "_id": "...",
      "name": "iPhone 12 (128GB)",
      "brand": "Apple",
      "price": 380000,
      "os": "iOS",
      "storage": "128GB",
      "cameraScore": 7,
      "gamingScore": 6,
      "batteryScore": 5,
      "performanceScore": 7,
      "condition": "UK Used"
    },
    { ... }
  ],
  "decisionId": "..."
}
```

---

### `GET /api/phones`
Returns all available phones. Supports optional query filters:

```
GET /api/phones?os=iOS&minPrice=300000&maxPrice=700000&condition=Brand New
```

### `POST /api/phones`
Add a new phone to the catalog (admin use).

### `PATCH /api/phones/:id`
Update a phone (e.g. change price or toggle availability).

### `DELETE /api/phones/:id`
Remove a phone from the catalog.

### `GET /api/health`
Health check endpoint. Returns `{ status: "ok" }`.

---

## Updating the Phone Catalog

When you get new stock or prices change:

1. Update your Excel file (`phones-list-decision.xlsx`)
2. Re-export to `phones.json` using the Python script:
   ```bash
   python3 scripts/exportToJson.py
   ```
3. Re-run the seeder:
   ```bash
   npm run import
   ```

---

## Environment Variables Reference

### Backend (`backend/.env`)

| Variable | Description | Example |
|---|---|---|
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://user:pass@...` |
| `PORT` | Port the server runs on | `5001` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:5173` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5001` |

---

## Deployment Notes

When deploying to production:

- Set `CLIENT_URL` in the backend `.env` to your live frontend URL (e.g. `https://spec360.vercel.app`)
- Set `VITE_API_URL` in the frontend `.env` to your live backend URL (e.g. `https://spec360-api.onrender.com`)
- Replace `0.0.0.0/0` in MongoDB Atlas Network Access with your actual server IP for better security
- Never commit `.env` files to Git — only commit `.env.example`

---

## License

MIT