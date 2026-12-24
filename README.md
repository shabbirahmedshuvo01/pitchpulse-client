# PitchPulse Client

Frontend web application for **PitchPulse**, a sports turf booking platform built with Next.js (App Router), TypeScript, and Tailwind CSS.

## Live Deployment

- Frontend: `https://pitchpulse-client.vercel.app`
- Backend API: `https://pitchpulse-server-bawo.vercel.app`

## Key Features

- Role-based authentication (JWT + `Bearer` token for cross-site/Incognito compatibility, plus Google OAuth)
- Role dashboards for **Admin** (`/dashboard/admin`), **Owner** (`/dashboard/owner`), and **Player** (`/dashboard/player`)
- Turf browsing, slot selection, booking creation, and Stripe Checkout flow with `/payment/success`

## Local Setup

```bash
npm install
npm run dev
```
