# Smart Car Parking Monitoring & Alert System — Frontend

This is the React frontend for the Smart Car Parking Monitoring & Alert System. It provides a dashboard to monitor devices, view alerts, and analyze parking activity.

---

## Tech Stack

- **React** 19
- **Vite** 7
- **Tailwind CSS** 4
- **React Router** 7
- **Axios**
- **Recharts**
- **Day.js**

---

## Getting Started

### Prerequisites

- **Node.js** 18+
- **npm** 9+
- Backend API running (default: `http://localhost:8000/api`)

### Installation

```bash
git clone <repo-url>
cd smart-parking-frontend
npm install
npm run dev
```

The app will start on the default Vite development port.

### Environment Variable (Optional)

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

If not provided, the app uses the default backend URL above.

---

## Production Build

```bash
npm run build
npm run preview
```

---

## Project Structure

```plaintext
src/
├── api/               # Axios configuration
├── components/        # Reusable UI components
│   ├── layout/        # Sidebar + header layout
│   ├── dashboard/     # Dashboard-specific components
│   └── common/        # Shared components (badge, spinner, table, etc.)
├── hooks/             # Custom hooks (e.g., polling)
├── pages/             # Route pages (Dashboard, Alerts, Devices)
├── utils/             # Helper functions
├── App.jsx
└── main.jsx
```

---

## Pages

### Dashboard (`/`)

- Summary metrics (events, occupancy, devices, alerts)
- Hourly usage chart
- Zone performance table
- Live device status (auto-refresh)

### Alerts (`/alerts`)

- Filter alerts by severity and zone
- Acknowledge alerts
- Export filtered data as CSV

### Devices (`/devices`)

- View device status and health score
- Search and filter by zone
- Pagination
- CSV export

---

## API Endpoints Used

- `GET /api/dashboard/summary/`
- `GET /api/devices/status/`
- `GET /api/alerts/`
- `PATCH /api/alerts/{id}/acknowledge/`