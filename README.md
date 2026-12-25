# CaterPro – Catering Service Management Platform

Live Website: https://caterpro-client-eight.vercel.app/

Backend API: https://caterpro-server-1.onrender.com/

## Overview
CaterPro is a full-stack catering management platform connecting customers with catering managers.

## User Roles
- Customer: Browse packages, book events, track bookings, make payments and manage profiles.
- Manager: Manage catering packages, booking requests and event progress.
- Admin: Manage users, roles, packages, categories, bookings and payments.

## Features
- Responsive homepage and package catalog.
- Package search, filtering, sorting and pagination.
- BetterAuth email/password authentication.
- Role-based dashboards and authorization.
- Customer booking and booking history.
- Manager package and booking management.
- Admin management dashboard.
- Fixed-price booking calculations.
- SSLCommerz sandbox payment with server-side verification.
- Gemini AI catering assistant.
- Notifications and profile management.

## Technology Stack
- Next.js App Router
- React and JavaScript
- Tailwind CSS
- BetterAuth
- Framer Motion
- Express.js
- MongoDB
- SSLCommerz
- Google Gemini

## Installation

Requirements: Node.js 24+ and npm.

Clone the repository:
git clone https://github.com/muntasirfahimgeorge/caterpro-client.git

Enter the project:
cd caterpro-client

Install dependencies:
npm install

Create `.env.local` and configure:
NEXT_PUBLIC_SERVER_URL=http://localhost:5000

Start development:
npm run dev

Open http://localhost:3000.

## Available Scripts
- `npm run dev` – Start development server.
- `npm run build` – Create production build.
- `npm run start` – Start production server.
- `npm run lint` – Run ESLint.

## Project Structure
- `src/app` – Application routes and dashboards.
- `src/components` – Reusable UI components.
- `src/lib` – API and authentication utilities.
- `public` – Static assets.

## Related Repository
Backend: https://github.com/muntasirfahimgeorge/caterpro-server

## Payment
SSLCommerz sandbox mode is configured for testing. Live transactions require approved merchant credentials.

## Security
Never commit private environment files or API credentials. Authentication, authorization and payment verification are handled by the backend.

## Assignment
Assignment 10 – CaterPro
## Quality Checks

Before deployment, run:

- npm run lint — Check code quality with ESLint.
- npm run build — Generate and verify the production build.

## Deployment

- Frontend hosting: Vercel
- Backend hosting: Render
- Production API requests use the Next.js rewrite configuration.
- Configure the required environment variables in the hosting provider before deployment.

## Automated Tests

CaterPro uses Node.js built-in test runner, so no additional testing dependency is required.

Run the automated tests:

    npm test

The API request helper tests cover:
- Successful JSON responses.
- Request headers and credentials.
- Custom cache and authorization headers.
- FormData content handling.
- Network connection failures.
- Request cancellation with AbortError.
- Invalid JSON responses.
- Server-side error responses.

Run the tests and lint checks before committing changes:

    npm test
    npm run lint
