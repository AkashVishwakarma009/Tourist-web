# 🌍 Smart Tourist Guide

An AI-powered travel planning web app built with React, Firebase, and Tailwind CSS.

## Features

- **Destinations Explorer** — Browse 8 Indian destinations with filters (category, budget, search)
- **Interactive Maps** — Leaflet/OpenStreetMap with attraction markers
- **AI Itinerary Generator** — Rule-based day-wise trip planner with budget tiers
- **Keyword Chatbot** — Floating chatbot with Firebase-backed Q&A
- **Hotel Listings** — Filter by city, type, price range, and sort by rating/price
- **Weather Widget** — Live weather via OpenWeather API with static fallback
- **PDF Export** — Download itineraries as formatted A4 PDFs
- **Saved Trips** — Authenticated users can save and revisit itineraries
- **Admin Panel** — Full CRUD for destinations, hotels, chatbot QA, and user role management
- **Dark Mode** — System-aware with manual toggle (persisted to localStorage)
- **Firebase Auth** — Email/password registration and login with role-based access

## Tech Stack

| Layer      | Technology                                    |
|------------|-----------------------------------------------|
| Frontend   | React 18 + Vite 5                             |
| Styling    | Tailwind CSS 3 (dark mode, custom components) |
| Routing    | React Router v6                               |
| Auth & DB  | Firebase v10 (Auth + Realtime Database)       |
| Maps       | Leaflet 1.9 + react-leaflet 4                 |
| PDF        | jsPDF + jspdf-autotable                       |
| Weather    | OpenWeather API (free tier, optional)         |
| Toasts     | react-hot-toast                               |

## Setup

### 1. Clone & install

```bash
git clone <repo-url>
cd Tourist
npm install
```

### 2. Configure Firebase

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Authentication → Email/Password**
3. Enable **Realtime Database** (start in test mode for development)
4. Copy your config values

```bash
cp .env.example .env
```

Edit `.env` and fill in your Firebase credentials:

```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your_project-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123:web:abc
```

Optionally add your free OpenWeather key:

```
VITE_OPENWEATHER_API_KEY=your_openweather_key
```

### 3. Run locally

```bash
npm run dev
# → http://localhost:3000
```

## Seed Demo Data

1. Register an account and note your UID from Firebase Console
2. In Firebase Realtime Database, set `users/<your-uid>/role` to `"admin"`
3. Visit `/admin` in the app
4. Click **🚀 Seed Demo Data** on the Dashboard tab

This populates 8 destinations, 24 hotels, and 13 chatbot QA entries.

## Make Yourself Admin (Firebase Console)

```
Realtime Database → Data → users → <your-uid> → role: "admin"
```

## Build & Deploy to Firebase Hosting

```bash
# Install Firebase CLI (once)
npm install -g firebase-tools
firebase login

# Build
npm run build

# Deploy
firebase deploy
```

The site will be live at `https://<your-project>.web.app`.

## Firebase Realtime Database Rules (development)

```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}
```

For production, tighten rules so only admins can write to destinations/hotels/chatbotQA.

## Project Structure

```
src/
├── components/      # Navbar, Footer, ChatBot, MapView, WeatherWidget, cards, routes
├── context/         # AuthContext (auth state + role)
├── data/            # seedData.js (demo destinations, hotels, chatbot QA)
├── firebase/        # config.js
├── pages/
│   ├── admin/       # AdminPanel, ManageDestinations, ManageHotels, ManageChatbot, ManageUsers
│   ├── Home.jsx
│   ├── Destinations.jsx
│   ├── DestinationDetail.jsx
│   ├── ItineraryGenerator.jsx
│   ├── Hotels.jsx
│   ├── SavedTrips.jsx
│   ├── Login.jsx
│   └── Register.jsx
└── utils/           # itineraryEngine.js, chatbotEngine.js, pdfGenerator.js
```
