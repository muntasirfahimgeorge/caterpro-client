# CaterPro — Catering Service Management Platform

<p align="center">
  A full-stack platform for discovering catering packages, managing event bookings, and operating catering businesses.
</p>

<p align="center">
  <a href="https://caterpro-client-eight.vercel.app/">Live Website</a> ·
  <a href="https://caterpro-server-1.onrender.com/">Backend API</a> ·
  <a href="https://github.com/muntasirfahimgeorge/caterpro-server">Backend Repository</a>
</p>

---

## Overview

CaterPro connects customers with catering managers through a centralized event catering management platform. Customers can explore packages, book events, track booking progress, and complete payments. Managers can manage packages and event requests, while administrators oversee the platform.

## Live Application

| Service | URL |
|---|---|
| Frontend | https://caterpro-client-eight.vercel.app/ |
| Backend API | https://caterpro-server-1.onrender.com/ |
| Frontend Repository | https://github.com/muntasirfahimgeorge/caterpro-client |
| Backend Repository | https://github.com/muntasirfahimgeorge/caterpro-server |

## User Roles

### Customer
- Browse, search, filter, and sort catering packages.
- View package details and submit event bookings.
- Track booking status and booking history.
- Pay for eligible completed bookings.
- Manage personal profiles and notifications.
- Use the AI catering assistant.

### Catering Manager
- Create, update, and manage catering packages.
- Review and respond to booking requests.
- Track event preparation and progress.
- Manage business profile and notifications.
- View booking and revenue information.

### Administrator
- Manage customers, managers, and user roles.
- Manage catering packages and categories.
- Monitor bookings and payment transactions.
- Manage platform users and operational information.

## Key Features

- Responsive interface for desktop, tablet, and mobile.
- Dynamic catering package catalog.
- Search, category filtering, sorting, and pagination.
- BetterAuth email/password authentication.
- Role-based dashboards and protected operations.
- Booking management and event progress tracking.
- Server-calculated booking prices.
- SSLCommerz sandbox payment integration.
- Backend payment verification.
- Gemini-powered AI catering assistant.
- Profile management and notifications.
- Loading, error, and not-found experiences.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | Next.js App Router, React, JavaScript |
| Styling | Tailwind CSS |
| UI and Animation | Lucide React, Framer Motion |
| Authentication | BetterAuth |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Payment | SSLCommerz |
| AI | Google Gemini |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |

## Getting Started

### Prerequisites

- Node.js 24 or later
- npm
- Git

### Installation

Clone the frontend repository:

    git clone https://github.com/muntasirfahimgeorge/caterpro-client.git

Navigate into the project:

    cd caterpro-client

Install dependencies:

    npm install

### Environment Configuration

Create a `.env.local` file in the project root:

    NEXT_PUBLIC_SERVER_URL=http://localhost:5000

The backend must be running locally for local API requests. Configure backend credentials and service environment variables in the backend project. Never expose private API keys in frontend environment variables.

### Run Development Server

    npm run dev

Open http://localhost:3000 in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run automated API helper tests |

## Automated Tests

CaterPro uses the built-in Node.js test runner and does not require an additional testing framework.

Run:

    npm test

The API request helper tests cover:

- Successful JSON responses.
- Request headers and included credentials.
- Custom cache and authorization headers.
- FormData content handling.
- Network failures and request cancellation.
- Invalid JSON responses.
- HTTP and application-level errors.
- Empty successful responses.
- Explicit content-type handling.

Run quality checks before submitting changes:

    npm test
    npm run lint
    npm run build

## Project Structure

    caterpro-client/
    ├── public/
    ├── src/
    │   ├── app/
    │   │   ├── about/
    │   │   ├── booking/
    │   │   ├── contact/
    │   │   ├── dashboard/
    │   │   ├── login/
    │   │   ├── packages/
    │   │   └── register/
    │   ├── components/
    │   └── lib/
    ├── tests/
    ├── package.json
    └── README.md

## Payment Integration

SSLCommerz sandbox mode is configured for payment testing. The backend calculates booking amounts and verifies gateway responses. Live transactions require approved merchant credentials and production configuration.

## AI Assistant

The Gemini-powered assistant helps users discover suitable catering packages. Recommendations are based on available package information from the backend. The Gemini API key remains on the server.

## Deployment

- Frontend is deployed on Vercel.
- Backend is deployed on Render.
- Production frontend API requests use the configured Next.js rewrite.
- Set the required environment variables in the respective hosting platforms before deployment.

## Security Notes

- Do not commit `.env`, `.env.local`, or private credentials.
- Keep AI and payment secrets on the backend.
- Authentication and role authorization are enforced by the backend.
- Payment amounts and gateway verification are handled server-side.

## Assignment

**Assignment 10 — CaterPro**

Catering Service Management Platform.

---

Developed as a full-stack web application using Next.js, Express.js, and MongoDB.