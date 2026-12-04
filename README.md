# EcoCart — Full-Stack Sustainable Shopping Website

## Project structure
- `index.html` — website page
- `css/style.css` — responsive styling
- `js/main.js` — frontend interactions and API requests
- `backend/server.js` — Express REST API
- `backend/data/` — JSON files used for demo persistence

## Run on your Mac
### 1. Start the backend
Open Terminal in VS Code and run:

```bash
cd backend
npm install
npm run dev
```

The API runs at `http://localhost:5001`. Check `http://localhost:5001/api/health`.

### 2. Start the frontend
Open the project root `index.html` with VS Code Live Server. Keep the backend terminal running.

The frontend is configured to call `http://localhost:5001`.

## Backend endpoints
- `GET /` — API status
- `GET /api/health` — health check
- `GET /api/products` — product list
- `GET /api/products?category=Bamboo` — filter products
- `POST /api/orders` — validate and save an order
- `GET /api/orders` — view demo orders (not protected; demo only)
- `POST /api/customers` — create a basic demo customer profile
- `POST /api/newsletter` — subscribe an email

## Data storage and limitations
This project uses local JSON files in `backend/data/` so it can run without configuring MongoDB. Orders, customer profiles, and newsletter subscriptions are saved on the server machine. This is suitable for a classroom demonstration, not production commerce. For a real deployment, use a managed database, authentication, admin authorization, HTTPS, validation/rate-limiting, and a payment provider. The account form is a basic profile registration demo, not secure login/authentication. No real payments are processed.

## Deploying
Set `PORT` from the hosting platform (the server already reads `process.env.PORT`). Set `FRONTEND_ORIGIN` to your deployed frontend origin if you want to restrict CORS. Note: local JSON-file storage may not persist across redeploys or on ephemeral hosting; use a managed database for production.
