# Expense Tracker

A minimal, full-stack Expense Tracker application built with Next.js (App Router), React, and MongoDB.

## Key Design Decisions
1. **Next.js App Router (Full-Stack):** Used Next.js as both the frontend and backend framework. This simplifies deployment and provides a seamless developer experience by keeping the UI and API in the same repository.
2. **MongoDB & Mongoose:** Chose MongoDB for persistence because of its flexible schema and ease of integration with Node.js via Mongoose. Mongoose provides robust validation (e.g., ensuring amounts are positive, required fields exist).
3. **Idempotency for Retries:** Implemented an `idempotencyKey` pattern on the `POST /api/expenses` route. The frontend generates a unique UUID when an expense submission starts. If the user double-clicks or the network drops and retries, the backend prevents duplicating the exact same expense.
4. **Vanilla CSS Modules:** Implemented a sleek, professional dark-mode design using CSS modules to fulfill the requirement for a premium, modern aesthetic without relying on massive utility-class libraries like Tailwind CSS.

## Trade-Offs Made (Timebox constraints)
- **Authentication:** Skipped user authentication. The current implementation is a single-user system. In a real-world scenario, we would integrate NextAuth.js and associate expenses with a `userId`.
- **Currency Handling:** Stored `amount` as a standard floating-point `Number` in MongoDB for simplicity. In a financial production system, money should strictly be stored as integers (cents) or using specialized Decimal types to avoid floating-point precision errors.
- **Pagination:** For simplicity, the `GET /api/expenses` route currently returns all matching expenses. With large data, this should be paginated or lazy-loaded.

## What Was Intentionally Not Done
- **Complex Aggregations:** Did not implement advanced backend grouping (e.g., "Total per month per category"). Instead, the frontend dynamically calculates the total of the currently visible (filtered) expenses.
- **Edit/Delete:** Focused solely on the required User Story: Creating, Viewing, Filtering, and Sorting expenses.

## How to Run Locally

### 1. Prerequisites
- Node.js (v18+)
- MongoDB connection string (A free cluster from MongoDB Atlas or a local MongoDB server)

### 2. Setup
Clone the repository, then install dependencies:
```bash
npm install
```

Create a `.env.local` file in the root directory:
```bash
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.example.mongodb.net/expense-tracker?retryWrites=true&w=majority
```

### 3. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

## How to Deploy (Live Application)
Because this is a standard Next.js application, it is incredibly simple to deploy:

1. **Push your code to GitHub.**
2. **Deploy to Vercel (Recommended):**
   - Go to [Vercel](https://vercel.com/) and create a new project from your GitHub repository.
   - In the Environment Variables section during setup, add `MONGODB_URI` with your production MongoDB connection string.
   - Click Deploy. Vercel will automatically build and host the Next.js frontend and serverless API functions for free.
3. **Alternative - Render:** You can also deploy this as a Web Service on Render, setting the Build Command to `npm run build` and Start Command to `npm start`. Ensure you provide the `MONGODB_URI` environment variable.
