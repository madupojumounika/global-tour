# GlobalTour — Full-Stack Travel Discovery & Trip Planning Platform

![GlobalTour Preview Banner](./public/og-banner.jpg)

**Live Demo:** [https://global-tour-lemon.vercel.app/](https://global-tour-lemon.vercel.app/)

GlobalTour is a production-deployed full-stack **MERN + Vite** web application that enables travelers to explore curated global and domestic tours, search any destination on Earth with live weather and nearby landmarks, estimate multi-currency trip budgets, and reserve personalized day-by-day itineraries.

---

## Highlights for Reviewers & Recruiters

- **End-to-End Full-Stack Architecture:** React 19 + Vite 6 + Tailwind CSS 3 frontend paired with a Node.js / Express REST API and MongoDB Atlas (Mongoose), deployed on Vercel with serverless routing (`api/index.js`, `vercel.json`).
- **Authentication & Protected Persistence:** Password hashing via `bcryptjs`, stateless JWT session authentication (`jsonwebtoken`), and user-scoped bookings & wishlists in MongoDB—with seamless client-side fallback when offline.
- **5 Real-Time Public API Integrations:** Combines live meteorological forecasts, geocoding, FX conversion, country metadata, and landmark discovery without broken third-party placeholder keys.
- **Dynamic Custom Trip Builder:** Beyond 19 curated multi-day itineraries, **World Search** lets users search any city or landmark globally and generate a custom day-by-day bookable itinerary populated with real nearby attractions.
- **Performance & Quality:** Code-split Vite production bundle (`manualChunks` keeping the app entry at ~106 kB gzip) and automated integration/UI tests with **Vitest** and **React Testing Library**.

---

## Core Features

| Feature | Implementation |
| --- | --- |
| **Explore & Filter Catalog** | Search, region/continent filters, category (`International` / `Domestic`), trip style, and multi-criteria sorting across 19 curated packages. |
| **World Search & Custom Trips** | Global place search via OpenStreetMap Nominatim, interactive map embeds, nearby attractions via Wikipedia GeoSearch, and dynamic custom trip builder. |
| **Live Weather & Traveler Guide** | Real-time temperature, humidity, wind, 5-day forecast (Open-Meteo), and country essentials (capital, currency, languages, timezone via REST Countries). |
| **Multi-Currency & Budget Analyzer** | Live FX conversion across 8 currencies (`USD`, `EUR`, `GBP`, `INR`, `JPY`, `AUD`, `CAD`, `AED`) via Frankfurter API and itemized cost estimator. |
| **Auth-Gated Booking & Profile** | Dedicated full-page Sign In / Create Account flow (`AuthPage`), reservation checkout modal with automatic post-login resume, traveler `ProfilePage`, and printable itineraries in **My Trips**. |
| **Travel Concierge** | Floating assistant supporting optional external Gemini API integration (`VITE_GOOGLE_API_KEY`) with a built-in local travel recommendation fallback. |

---

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS 3, Lucide React
- **Backend:** Node.js, Express 4, MongoDB & Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`
- **External APIs:** Open-Meteo, OpenStreetMap Nominatim, Frankfurter FX, REST Countries, Wikipedia REST & GeoSearch
- **Testing & Tooling:** Vitest, React Testing Library, `jsdom`, Concurrently
- **Deployment:** Vercel (Static Edge CDN + Node.js Serverless Function) + MongoDB Atlas

---

## Backend API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Express & MongoDB connection health check |
| `POST` | `/api/auth/register` | Public | Register a new traveler account and issue JWT |
| `POST` | `/api/auth/login` | Public | Authenticate credentials and issue JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Retrieve authenticated traveler profile |
| `GET` | `/api/bookings` | Bearer JWT | List reservations belonging to the signed-in user |
| `POST` | `/api/bookings` | Bearer JWT | Create a reservation with generated `GT-YYYY-XXXX` reference |
| `DELETE` | `/api/bookings/:id` | Bearer JWT | Cancel a user-owned reservation |
| `GET` / `PUT` | `/api/wishlist` | JWT or Guest ID | Fetch or update saved destination IDs |

---

## Project Structure

```text
Global-Tour/
├── api/
│   └── index.js                # Vercel serverless Express entrypoint
├── public/
│   └── og-banner.jpg           # Social share preview banner (Open Graph)
├── server/
│   ├── index.js                # Express app, routes, cached MongoDB connection
│   ├── middleware/
│   │   └── auth.js             # JWT verification & owner resolution middleware
│   └── models/
│       ├── Booking.js          # Reservation & itinerary Mongoose schema
│       ├── User.js             # Traveler account Mongoose schema
│       └── Wishlist.js         # Saved destinations Mongoose schema
├── src/
│   ├── components/
│   │   ├── AiAssistant.jsx     # Travel Concierge chat widget
│   │   ├── AuthPage.jsx        # Full-page Sign In / Create Account experience
│   │   ├── BookingModal.jsx    # Reservation checkout & pricing breakdown
│   │   ├── BudgetPlanner.jsx   # Interactive trip cost calculator
│   │   ├── GlobalExplorer.jsx  # Worldwide place search, landmarks & custom builder
│   │   ├── MapModal.jsx        # Interactive OpenStreetMap + weather modal
│   │   ├── Navbar.jsx          # Responsive header & currency switcher
│   │   ├── PackageCard.jsx     # Tour card with converted pricing & wishlist toggle
│   │   ├── PackageDetailModal.jsx
│   │   ├── ProfilePage.jsx     # Traveler profile, preferences & reservation stats
│   │   ├── TripsView.jsx       # My Trips & Saved Bucket List dashboard
│   │   └── WeatherBadge.jsx    # Live weather & 5-day forecast widget
│   ├── constants/
│   │   └── packages.js         # Curated destinations & currency metadata
│   ├── services/
│   │   ├── storageService.js   # API client with JWT & offline fallback
│   │   └── travelApis.js       # Open-Meteo, Nominatim, Frankfurter, Wiki & Country APIs
│   ├── App.jsx
│   ├── App.test.jsx
│   ├── index.css
│   ├── main.jsx
│   └── setupTests.js
├── index.html
├── package.json
├── tailwind.config.js
├── vercel.json
├── vite.config.js
└── .env.example
```

---

## Running Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/globaltour
JWT_SECRET=your_random_secret_key
VITE_API_URL=
VITE_GOOGLE_API_KEY=
```

### 3. Start Full-Stack Development Server
```bash
npm run dev:full
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000/api/health`

### Scripts
| Command | Purpose |
| --- | --- |
| `npm run dev:full` | Run Express API and Vite dev server concurrently |
| `npm run dev` | Run Vite frontend only |
| `npm run server` | Run Express backend only |
| `npm run build` | Build production assets into `dist/` |
| `npm start` | Start production Node/Express server (`dist/` + `/api/*`) |
| `npm test` | Run Vitest + React Testing Library suite |

---

## Deployment (Vercel + MongoDB Atlas)

1. Connect the repository in [Vercel](https://vercel.com/new) with **Vite** preset (`vercel.json` handles `dist/` and `/api/*` routing).
2. Configure `MONGODB_URI` and `JWT_SECRET` in Vercel **Environment Variables**, and allow `0.0.0.0/0` in MongoDB Atlas Network Access.
3. Verify the deployed backend via `/api/health`.
