# GlobalTour — Full-Stack Travel Platform (MERN + Vite)

GlobalTour is a modern full-stack travel web application built with **React**, **Vite**, **Tailwind CSS**, **Node.js / Express**, and **MongoDB**. Tourists can explore curated global and domestic packages, search any destination worldwide with live weather and nearby landmarks, analyze budgets in multiple currencies, sign up or sign in, and manage trip reservations.

## Key Features

- **Curated Worldwide Packages**: 19 tours across Asia, Europe, Americas, Africa, Oceania, and India with highlights, inclusions, and day-by-day itineraries.
- **World Search & Custom Trip Builder**: Search any city or landmark on Earth via **OpenStreetMap Nominatim**, inspect real nearby attractions (**Wikipedia GeoSearch**), live 5-day weather (**Open-Meteo**), and country essentials (**REST Countries**), then build and reserve a custom trip.
- **Live Multi-Currency Conversion**: Real-time exchange rates (`USD`, `EUR`, `GBP`, `INR`, `JPY`, `AUD`, `CAD`, `AED`) via **Frankfurter API**.
- **Interactive Budget Analyzer**: Estimates flights, accommodation, dining, activities, and buffer across trip length, traveler count, and travel style.
- **Full-Page Authentication & Protected Bookings**: Dedicated Sign In / Create Account experience powered by **JWT** + `bcryptjs` and **MongoDB**, requiring login/signup before confirming reservations.
- **Travel Concierge**: Built-in travel guide with optional external API support (`VITE_GOOGLE_API_KEY`).

## Project Structure

```text
Global-Tour/
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── .env.example
├── server/
│   ├── index.js
│   ├── middleware/
│   │   └── auth.js
│   └── models/
│       ├── Booking.js
│       ├── User.js
│       └── Wishlist.js
└── src/
    ├── App.jsx
    ├── App.test.jsx
    ├── index.css
    ├── main.jsx
    ├── setupTests.js
    ├── components/
    │   ├── AiAssistant.jsx
    │   ├── AuthPage.jsx
    │   ├── BookingModal.jsx
    │   ├── BudgetPlanner.jsx
    │   ├── GlobalExplorer.jsx
    │   ├── MapModal.jsx
    │   ├── Navbar.jsx
    │   ├── PackageCard.jsx
    │   ├── PackageDetailModal.jsx
    │   ├── ProfilePage.jsx
    │   ├── TripsView.jsx
    │   └── WeatherBadge.jsx
    ├── constants/
    │   └── packages.js
    └── services/
        ├── storageService.js
        └── travelApis.js
```

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env` and add your MongoDB URI and JWT secret:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/globaltour?retryWrites=true&w=majority
   JWT_SECRET=your_random_secret
   ```
3. **Start both the Express API and Vite frontend**:
   ```bash
   npm run dev:full
   ```
   - Frontend: `http://localhost:3000`
   - Backend API health: `http://localhost:5000/api/health`

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev:full` | Run Express backend and Vite frontend concurrently |
| `npm run dev` | Run Vite frontend dev server only |
| `npm run server` | Run Express API server only |
| `npm run build` | Build production bundle into `dist/` |
| `npm start` | Start Express production server (serves `dist/` + `/api/*`) |
| `npm test` | Run Vitest + React Testing Library suite |

## Deploy to Vercel

1. Push your repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import `Global-Tour`.
3. In **Environment Variables**, add:
   - `MONGODB_URI` (from MongoDB Atlas — make sure Network Access allows `0.0.0.0/0` for Vercel serverless IPs)
   - `JWT_SECRET` (a long random string)
4. Click **Deploy** (`vercel.json` builds Vite to `dist/` and routes `/api/*` to `api/index.js`).
