# PredictX AI — Smart Electronic Device Failure Prediction Platform

A production-ready, fully functional full-stack web application designed for predicting electronic device failures using Artificial Intelligence. Built using React + FastAPI + Firebase Firestore.

## Features
- **Landing Page**: Immersive futuristic UI with an animated interactive particle background.
- **Authentication**: Secure Firebase Auth integration supporting standard email/password plus one-click Google Login popup.
- **Persistent Sessions**: User routing handles active states, keeps you signed in on reload, and routes role permissions correctly.
- **Real-Time Simulation**: Emulates hardware telemetry with periodic sensor data drift, live updates, and interactive start/pause/reset buttons.
- **Explainable AI**: Features real ML classification using Random Forest models trained on 12,000 samples. Explains features using impact contributions.
- **Admin Panel**: Grants Super Admin privileges to `mugilans2401@gmail.com` with users listing, device termination, and system-wide telemetry logs.
- **PDF Report Builder**: Select any predicted device to generate and download client-ready engineering assessment logs using `jsPDF`.

---

## Folder Structure

```
sheby/
├── frontend/           # Vite React TS application (deployable to Vercel)
│   ├── src/
│   │   ├── components/ # Shared UI elements, charts, device modals, forms
│   │   ├── hooks/      # useAuth, useDevices, usePredictions hooks
│   │   ├── pages/      # Dashboards, device management, admin suite, reports
│   │   ├── store/      # Zustand state managers
│   │   └── App.tsx     # Router declarations
│   └── package.json
│
├── backend/            # Python FastAPI service (deployable to Render/Railway)
│   ├── main.py         # FastAPI main script
│   ├── model.py        # ML engine & Random Forest training
│   ├── schemas.py      # Pydantic schemas
│   └── requirements.txt
│
└── README.md
```

---

## Installation & Setup

### 1. Backend Setup
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy `.env.example` to `.env` and configure port and CORS values.
5. Start the local server:
   ```bash
   uvicorn main:app --reload
   ```

### 2. Frontend Setup
1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Create a `.env` file at the root of `frontend/` matching this format:
   ```env
   VITE_FIREBASE_API_KEY=your_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_API_URL=http://localhost:8000
   ```
4. Boot up the Vite dev server:
   ```bash
   npm run dev
   ```

---

## Production Deployment Guides

### Backend (Render Deployment)
1. Commit the `backend/` directory to GitHub.
2. Sign in to [Render](https://render.com) and create a **Web Service**.
3. Point to your backend repository.
4. Set Build Command: `pip install -r requirements.txt`
5. Set Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add Environment Variable:
   - `ALLOWED_ORIGINS` = `https://your-frontend-domain.vercel.app`

### Frontend (Vercel Deployment)
1. Sign in to [Vercel](https://vercel.com) and click **Add New Project**.
2. Connect your GitHub repository.
3. Configure the Root Directory to `frontend`.
4. In Environment Variables, input the matching `VITE_FIREBASE_*` and `VITE_API_URL` values (set `VITE_API_URL` to your Render Web Service URL).
5. Click **Deploy**.
