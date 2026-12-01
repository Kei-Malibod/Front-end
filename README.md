# A4 Express React storefront

**Everyday finds, a universe of choices.**

React + Vite + Material UI product catalog with a restrained galaxy-inspired theme, local product photography, and Axios requests to the Laravel API. Authentication pages, route guards, admin-only product controls, and API error handling support Activity #8.

## Setup

Requires Node.js and npm. Copy `.env.example` to `.env` only if you need to override the default `/api` base URL. Vite proxies `/api` to `http://127.0.0.1:8000`; start the Laravel backend there first. Frontend environment variables are public in the browser: never put secrets in them.

```text
npm install
npm run dev
```

Open `http://localhost:5173/`. Use `npm run build` to check the production bundle.

## Authentication and product API

Guests can open `/login` and `/register`; the catalog and product details routes redirect guests to login. Registration calls `POST /api/register` and creates a buyer account. Login calls `POST /api/login`. Logout calls `POST /api/logout` and clears client auth state. Invalid tokens clear the session and redirect protected pages to login.

The bearer token is held in `sessionStorage` for this classroom implementation. Successful XSS could read it; use an HttpOnly cookie-based design for production. Authenticated accounts can list/view products. Only admins see Add/Edit/Delete actions. Backend roles remain authoritative: non-admin writes return 403.

Product calls: `GET /api/products`, `GET /api/products/{id}`, `POST /api/products`, `PATCH /api/products/{id}`, `DELETE /api/products/{id}`. The create form uses `shop_id`, `category_id`, `name`, `slug`, `price`, and `stock` to match Laravel. Laravel responses wrap products in `data`. Changes persist in the backend database.

## Group and repository

Group: _add your group name and member GitHub usernames here_. Frontend repository: _add your public GitHub URL here_. Keep this project in its own repository, separate from the Laravel backend.
