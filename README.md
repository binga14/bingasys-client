# Bingasys Client

React + Vite frontend for Bingasys account auth and onboarding.

## Prerequisites

- Node.js and npm
- Bingasys Core running at `http://127.0.0.1:8000`

## Run Locally

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

The Vite dev server proxies `/api` requests to:

```text
http://127.0.0.1:8000
```

To point the client at a different backend host, set `VITE_API_BASE_URL` in `.env`:

```env
VITE_API_BASE_URL=https://api.example.com
```

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Features

- Email/password signup and login
- Forgot password and reset password screen
- Protected dashboard after login
- Shopify OAuth connection
- Meta OAuth connection with Facebook Page selection and Instagram account status
