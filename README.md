# 💰 Personal Expense Tracker

A single-page web application that helps users monitor, categorise, and analyse their personal income and expenses in real time.

---

## Problem Statement

Managing personal finances manually with spreadsheets is tedious and error-prone. This app provides a clean, intuitive interface for logging income and expenses, viewing category-based breakdowns, and identifying monthly spending trends — all without ever leaving a single page.

---

## Technical Stack

| Layer      | Technology                                             |
| ---------- | ------------------------------------------------------ |
| Frontend   | HTML5, CSS3, Vanilla JavaScript (ES2020+)              |
| Styling    | Custom CSS with CSS variables, responsive grid/flexbox |
| Charts     | Chart.js (CDN)                                         |
| Routing    | Single-page — dynamic DOM rewriting, no page reloads   |
| Backend    | Node.js + Express.js                                   |
| Database   | MySQL (via mysql2 driver)                              |
| API        | RESTful JSON API (`/api/entries`)                      |
| Deployment | Localhost — run `npm start`                            |

---

## Features

- **Single-Page Application** — all interactions happen in-page with no reloads
- **Full CRUD operations** — Create, Read, Update, Delete entries backed by MySQL
- **Date field** — each entry is tagged with a precise date
- **Category & Type filtering** — filter entries dynamically by income/expense type and category
- **Live summary cards** — total income, total expenses, and running balance update instantly
- **Monthly Expenditure Chart** — grouped bar chart visualising income vs expenses month-by-month (Chart.js)
- **Edit modal** — smooth modal overlay with slide-in animation for editing entries
- **Input validation** — client-side and server-side validation with inline error messages
- **XSS protection** — all user-supplied content is HTML-escaped before rendering
- **Responsive mobile design** — adapts to screen widths from 320px and up
- **Accessible UI** — ARIA labels, keyboard-navigable modal, sufficient colour contrast
- **Optimistic UI** — deleted rows fade out immediately for instant feedback

---

## Folder Structure

```
ExpenseTracker/
├── frontend/
│   ├── index.html       # Single HTML page (the SPA shell)
│   ├── style.css        # All styling — layout, components, responsiveness
│   └── script1.js       # All frontend logic — API calls, DOM rendering, chart
│
├── backend/
│   ├── server.js        # Express app, MySQL connection test, static serving
│   ├── db.js            # MySQL connection pool (mysql2)
│   └── routes/
│       └── entries.js   # CRUD REST API routes (/api/entries)
│
├── database/
│   └── schema.sql       # MySQL schema + sample data — run this in MySQL Workbench
│
├── .env.example         # Copy to .env and fill in your MySQL credentials
├── package.json         # Node.js dependencies and start scripts
└── README.md            # This file
```

---

## Getting Started

### Prerequisites

- Node.js v18+ — https://nodejs.org/
- MySQL Server + MySQL Workbench — https://dev.mysql.com/downloads/

### Setup Steps

**1. Set up the database**

- Open MySQL Workbench
- Open `database/schema.sql`
- Click the ⚡ lightning bolt to run it
- This creates the `expensetracker` database, the `entries` table, and 10 sample rows

**2. Create your .env file**

Copy `.env.example` to a new file named `.env` and fill in your MySQL root password:

```
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=expensetracker
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the server**

```bash
npm run dev
```

**5. Open in browser**

```
http://localhost:3000
```

---

## Challenges Overcome

Building a true SPA without a frontend framework required carefully managing DOM state — every filter change, add, edit, or delete had to re-render only the affected parts of the page without full reloads, which meant designing a single fetchAndRender() pipeline that cleanly rebuilds the table, summary, and chart from fresh API data each time. Designing the MySQL schema required choosing appropriate data types carefully — using DECIMAL instead of FLOAT for monetary amounts to avoid floating-point rounding errors, and ENUM columns to enforce valid category and type values at the database level. Keeping the edit modal in sync with the correct MySQL row ID — especially when filters were active — required passing the full entry object into the edit handler rather than relying on visual row position. Implementing the monthly trends chart required careful aggregation of entries by year-month key, sorted chronologically, and the Chart.js instance had to be explicitly destroyed before recreation to prevent canvas memory leaks on re-renders. Adding XSS protection by HTML-escaping all user-supplied strings before inserting them into the DOM was a security concern that only became apparent after the initial build was complete.
