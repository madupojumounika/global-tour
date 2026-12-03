# 🌍 GlobalTour — Full-Stack Travel Platform

![GlobalTour Banner](./public/og-banner.jpg)

🔗 **Live Demo:** [https://global-tour-lemon.vercel.app/](https://global-tour-lemon.vercel.app/)

A fast, full-stack **MERN + Vite** travel platform for discovering global tours, checking live weather and interactive maps, comparing budgets across currencies, and booking custom itineraries.

---

## ✨ Key Features

- 🗺️ **Curated Global & Domestic Tours** — 19 destinations across 6 continents with filters, sorting, and day-by-day schedules.
- 🌐 **World Search & Custom Trips** — Search any city or landmark on Earth, view nearby attractions, and generate a bookable custom itinerary.
- 🌤️ **Live Weather & Traveler Info** — Real-time temperature, 5-day forecast, local currency, languages, and timezone for any destination.
- 💱 **Multi-Currency Budget Analyzer** — Live FX rates (`USD`, `EUR`, `GBP`, `INR`, `JPY`, `AUD`, `CAD`, `AED`) with itemized trip cost estimates.
- 🔐 **Auth & Protected Bookings** — Full-page Sign In / Sign Up (`JWT` + `bcryptjs`), Traveler Profile dashboard, and MongoDB-backed reservations.
- 💬 **Travel Concierge** — Built-in travel guide with optional AI API integration.

---

## 🛠️ Tech Stack

- **Frontend:** React 19 • Vite 6 • Tailwind CSS 3 • Lucide React
- **Backend:** Node.js • Express 4 • MongoDB & Mongoose 8 • JWT • `bcryptjs`
- **Public APIs:** Open-Meteo • OpenStreetMap Nominatim • Frankfurter FX • REST Countries • Wikipedia
- **Testing & Hosting:** Vitest • React Testing Library • Vercel • MongoDB Atlas

---

## 📡 API Endpoints

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & MongoDB status check |
| `POST` | `/api/auth/register` | Public | Create account & issue JWT |
| `POST` | `/api/auth/login` | Public | Sign in & issue JWT |
| `GET` | `/api/auth/me` | JWT | Get signed-in traveler profile |
| `GET` | `/api/bookings` | JWT | Fetch user reservations |
| `POST` | `/api/bookings` | JWT | Save new trip reservation |
| `DELETE` | `/api/bookings/:id` | JWT | Cancel reservation |
| `GET` / `PUT` | `/api/wishlist` | JWT / Guest | Read or sync saved destinations |

---

## 📂 Project Structure

```text
Global-Tour/
├── api/
│   └── index.js
├── public/
│   └── og-banner.jpg
├── server/
│   ├── index.js
│   ├── middleware/
│   │   └── auth.js
│   └── models/
│       ├── Booking.js
│       ├── User.js
│       └── Wishlist.js
├── src/
│   ├── components/
│   │   ├── AiAssistant.jsx
│   │   ├── AuthPage.jsx
│   │   ├── BookingModal.jsx
│   │   ├── BudgetPlanner.jsx
│   │   ├── GlobalExplorer.jsx
│   │   ├── MapModal.jsx
│   │   ├── Navbar.jsx
│   │   ├── PackageCard.jsx
│   │   ├── PackageDetailModal.jsx
│   │   ├── ProfilePage.jsx
│   │   ├── TripsView.jsx
│   │   └── WeatherBadge.jsx
│   ├── constants/
│   │   └── packages.js
│   ├── services/
│   │   ├── storageService.js
│   │   └── travelApis.js
│   ├── App.jsx
│   ├── App.test.jsx
│   ├── index.css
│   ├── main.jsx
│   └── setupTests.js
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json
└── vite.config.js
```

---

## ⚙️ Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure .env (copy from .env.example)
# PORT=5000
# MONGODB_URI=mongodb://127.0.0.1:27017/globaltour
# JWT_SECRET=your_random_secret

# 3. Start Express API + Vite frontend
npm run dev:full
```

---

## 🚀 Scripts

- `npm run dev:full` — Run backend + frontend together
- `npm run dev` — Run Vite dev server
- `npm run build` — Build production bundle (`dist/`)
- `npm test` — Run Vitest test suite
- `npm start` — Start production Express server
