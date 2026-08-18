# 💰 FinTwin — Financial Intelligence Platform

<p align="center">
  <b>Understand your money. Plan your future. Make smarter financial decisions.</b>
</p>

<p align="center">
  A full-stack personal finance management platform for tracking finances, managing assets and liabilities, setting financial goals, simulating future scenarios, and receiving personalized financial insights.
</p>

<p align="center">
  <a href="https://fintwin-snowy.vercel.app/">
    <img src="https://img.shields.io/badge/🚀%20Live%20Demo-FinTwin-blue?style=for-the-badge" alt="Live Demo">
  </a>
  <img src="https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React">
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express.js-API-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB">
  <img src="https://img.shields.io/badge/Vercel-Deployed-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel">
  <img src="https://img.shields.io/badge/Render-Backend-46E3B7?style=for-the-badge&logo=render&logoColor=black" alt="Render">
</p>

---

## 📌 About FinTwin

**FinTwin** is a full-stack financial intelligence platform designed to help users understand, manage, and simulate their financial future from a single workspace.

Instead of managing income, expenses, assets, liabilities, savings goals, and financial planning across multiple tools, FinTwin brings these capabilities together into one centralized platform.

The application provides users with a clear view of their current financial position while also allowing them to explore possible future financial scenarios.

### 🎯 Core Objectives

- Track and understand personal finances
- Monitor income and expenses
- Manage assets and liabilities
- Set and track financial goals
- Simulate possible financial futures
- Generate personalized financial insights
- Receive real-time financial notifications
- Maintain a secure, personalized financial profile

---

# 🚀 Live Application

### 🌐 Frontend

**https://fintwin-snowy.vercel.app/**

### ⚙️ Backend API

**https://fintwin-backend-msj3.onrender.com/**

---

# ✨ Features

## 🔐 Authentication & User Accounts

FinTwin provides secure user authentication and account management.

- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected routes
- User-specific financial data
- Persistent login sessions
- Dynamic account information
- Secure sign-out functionality

---

## 📊 Financial Dashboard

The dashboard provides a centralized overview of the user's current financial position.

### Financial Overview

- Net worth
- Total assets
- Total liabilities
- Current savings
- Monthly income
- Monthly expenses
- Monthly surplus
- Savings rate
- Debt-to-income ratio
- Emergency fund progress
- Financial health indicators

### Visual Analytics

- Expense breakdown
- Asset breakdown
- Goal progress
- Recent transactions
- Financial summaries

The dashboard allows users to quickly understand their financial position without navigating through multiple sections.

---

## 💳 Transaction Management

Users can manage their income and expenses from a centralized transaction system.

### Supported Operations

- Add income transactions
- Add expense transactions
- Categorize transactions
- View transaction history
- Filter transactions
- Edit transactions
- Delete transactions
- Track recorded income and expenses

This provides a structured view of daily financial activity and helps users understand their spending patterns.

---

## 💰 Asset Management

FinTwin allows users to maintain a detailed record of their assets.

### Supported Asset Types

- Cash
- Bank accounts
- Fixed deposits
- Stocks
- Mutual funds
- Gold
- Real estate
- Vehicles
- Retirement accounts
- Other assets

### Asset Information

Each asset can contain:

- Current value
- Purchase value
- Expected annual growth
- Liquidity information
- Acquisition date
- Notes

This allows users to maintain a consolidated view of their overall wealth.

---

## 💸 Liability Management

Users can track their debts and financial obligations.

### Supported Liability Types

- Personal loans
- Home loans
- Education loans
- Vehicle loans
- Credit cards
- EMIs
- Other liabilities

### Liability Information

Each liability can include:

- Original principal
- Remaining amount
- Interest rate
- Monthly payment
- Remaining months
- Due date
- Notes

This helps users understand their debt position and its impact on their overall net worth.

---

## 🎯 Financial Goals

FinTwin allows users to create, manage, and monitor financial goals.

### Goal Information

Users can define:

- Goal name
- Category
- Target amount
- Current amount
- Monthly contribution
- Target date
- Priority
- Description / notes
- Progress tracking

### Goal Categories

- Emergency fund
- Education
- Travel
- Vehicle
- Home
- Investment
- Retirement
- Purchase
- Other

Users can monitor how close they are to achieving each financial objective.

---

## 🔮 Financial Scenario Simulator

One of FinTwin's key capabilities is the ability to explore possible financial futures.

Users can create financial scenarios involving:

- Income changes
- Expense changes
- One-time expenses
- Recurring expenses
- Investment contributions
- Debt payments

The simulation engine projects financial outcomes for configurable periods of **up to 120 months**.

### Example Scenarios

Users can explore questions such as:

> What happens if my income increases?

> What happens if my monthly expenses increase?

> How will an additional investment contribution affect my future?

> How will making additional debt payments change my financial position?

This turns FinTwin from a simple tracking application into a **financial planning and simulation platform**.

---

## 🧠 Financial Insights

The Insights system analyzes the user's financial information and provides actionable observations.

Examples include:

- Emergency fund progress
- Monthly cash-flow health
- Savings rate
- Goal contribution affordability
- Overall financial position
- Areas requiring attention

The purpose of the insights system is to convert financial data into information that is easier for users to understand and act upon.

---

## 🔔 Real-Time Financial Notifications

FinTwin includes a database-backed notification system for keeping users informed about important financial updates.

### Notification Features

- User-specific notifications
- Unread notification indicator
- Blue notification dot for unread updates
- Mark notifications as read
- Delete individual notifications
- Clear all notifications
- Automatic notification refresh
- Notification timestamps
- Notifications stored in MongoDB

This provides users with timely information without requiring them to repeatedly check every section of the application.

---

## 👤 Dynamic User Profile

The profile menu dynamically displays information belonging to the currently authenticated user.

### Profile Information

- Name
- Email
- Currency
- Account status

Users can also access financial profile settings and securely sign out of their account.

---

## ⚙️ Financial Settings

Users can manage their financial profile and provide information used throughout the application.

### Configurable Financial Information

- Monthly income
- Other income
- Fixed expenses
- Variable expenses
- Current savings
- Emergency fund target
- Monthly savings target
- Risk tolerance
- Financial situation

These settings help FinTwin provide a more personalized financial experience.

---

# 🧠 How FinTwin Works

```text
                 ┌─────────────────────────┐
                 │        FIN TWIN          │
                 │ Financial Intelligence  │
                 │        Platform          │
                 └────────────┬────────────┘
                              │
          ┌───────────────────┼───────────────────┐
          │                   │                   │
          ▼                   ▼                   ▼
     💳 Transactions      💰 Assets          💸 Liabilities
          │                   │                   │
          └───────────────────┼───────────────────┘
                              │
                              ▼
                     📊 Financial Dashboard
                              │
             ┌────────────────┼────────────────┐
             │                │                │
             ▼                ▼                ▼
        🎯 Goals         🔮 Simulator      🧠 Insights
             │                │                │
             └────────────────┼────────────────┘
                              │
                              ▼
                     🔔 Notifications
                              │
                              ▼
                    📈 Better Planning
```

---

# 🏗️ Project Architecture

```text
FinTwin/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── server.js
│   │
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

# 🛠️ Tech Stack

## Frontend

| Technology       | Purpose                                |
| ---------------- | -------------------------------------- |
| **React**        | Component-based user interface         |
| **Vite**         | Frontend development and build tooling |
| **React Router** | Client-side routing                    |
| **Tailwind CSS** | Responsive UI styling                  |
| **Axios**        | API communication                      |
| **Lucide React** | Interface icons                        |

## Backend

| Technology             | Purpose                        |
| ---------------------- | ------------------------------ |
| **Node.js**            | Server-side runtime            |
| **Express.js**         | REST API framework             |
| **MongoDB**            | Application database           |
| **Mongoose**           | MongoDB object modeling        |
| **JWT**                | Authentication                 |
| **bcrypt**             | Password hashing               |
| **Helmet**             | Security headers               |
| **CORS**               | Cross-origin resource handling |
| **Express Rate Limit** | API request protection         |

## Database

**MongoDB Atlas**

Used for persistent storage of:

- User accounts
- Transactions
- Assets
- Liabilities
- Financial goals
- Notifications
- Financial profile information

## Deployment

| Service           | Usage                  |
| ----------------- | ---------------------- |
| **Vercel**        | Frontend deployment    |
| **Render**        | Backend API deployment |
| **MongoDB Atlas** | Cloud database         |

---

# 🔄 Application Flow

```text
User
 │
 ▼
Authentication
 │
 ├── Register
 └── Login
       │
       ▼
JWT Authentication
       │
       ▼
Financial Dashboard
       │
       ├── Transactions
       │
       ├── Assets
       │
       ├── Liabilities
       │
       ├── Goals
       │
       ├── Financial Profile
       │
       ├── Scenario Simulator
       │
       ├── Insights
       │
       └── Notifications
                    │
                    ▼
                 MongoDB
```

---

# 🔒 Security

FinTwin implements several security practices for protecting user accounts and application data.

- JWT-based authentication
- bcrypt password hashing
- Protected API routes
- User-specific data access
- Helmet security middleware
- CORS configuration
- Express rate limiting
- Environment variables for sensitive configuration
- `.env` files excluded from version control

> API keys, passwords, database credentials, and other secrets should never be committed to GitHub.

---

# 📸 Screenshots

Add your screenshots to a `screenshots` folder in the repository and update the filenames below.

### 🏠 Financial Dashboard

![FinTwin Dashboard](screenshots/dashboard.png)

### 💳 Transactions

![FinTwin Transactions](screenshots/transactions.png)

### 💰 Assets

![FinTwin Assets](screenshots/assets.png)

### 💸 Liabilities

![FinTwin Liabilities](screenshots/liabilities.png)

### 🎯 Financial Goals

![FinTwin Goals](screenshots/goals.png)

### 🔮 Scenario Simulator

![FinTwin Simulator](screenshots/simulator.png)

### 🧠 Financial Insights

![FinTwin Insights](screenshots/insights.png)

### 🔔 Notifications

![FinTwin Notifications](screenshots/notifications.png)

---

# 🚀 Getting Started

## Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git
- MongoDB Atlas account

---

## 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-FINTWIN-REPOSITORY.git
```

```bash
cd YOUR-FINTWIN-REPOSITORY
```

---

## 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

---

## 3. Install Backend Dependencies

```bash
cd ../backend
npm install
```

---

## 4. Configure Environment Variables

Create a `.env` file inside the backend directory.

Example:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Create the required frontend environment file if your project uses one.

Example:

```env
VITE_API_URL=http://localhost:5000
```

> Use the actual variable names from your `.env.example` files.

---

## 5. Start the Backend

From the backend directory:

```bash
npm run dev
```

or:

```bash
npm start
```

---

## 6. Start the Frontend

Open a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will start using the Vite development server.

---

# 🌍 Deployment

FinTwin is deployed using a modern cloud-based architecture.

```text
                 ┌─────────────────┐
                 │     Vercel      │
                 │    Frontend     │
                 └────────┬────────┘
                          │
                          │ API Requests
                          ▼
                 ┌─────────────────┐
                 │     Render      │
                 │     Backend     │
                 └────────┬────────┘
                          │
                          │ Database
                          ▼
                 ┌─────────────────┐
                 │ MongoDB Atlas   │
                 │    Database     │
                 └─────────────────┘
```

### Production Links

**Frontend:**
https://fintwin-snowy.vercel.app/

**Backend:**
https://fintwin-backend-msj3.onrender.com/

---

# 📚 What I Learned

Building FinTwin provided hands-on experience with real-world full-stack application development.

### Frontend Development

- Building reusable React components
- Managing application state
- Implementing protected routes
- Creating responsive dashboards
- Working with forms and validation
- Connecting React applications to REST APIs
- Designing data-driven interfaces

### Backend Development

- Designing REST APIs
- Building Express.js servers
- Implementing authentication
- Hashing passwords securely
- Creating middleware
- Managing protected API endpoints
- Handling user-specific data

### Database

- Designing MongoDB schemas
- Using Mongoose models
- Performing CRUD operations
- Storing user-specific financial information
- Working with cloud databases using MongoDB Atlas

### Deployment

- Deploying frontend applications with Vercel
- Deploying backend services with Render
- Connecting production frontend and backend services
- Managing environment variables
- Configuring cloud database connectivity

---

# 🔮 Future Improvements

Planned improvements for FinTwin include:

- 📱 Enhanced mobile-first experience
- 📊 Advanced financial analytics
- 📈 Interactive investment charts
- 🤖 More advanced AI-powered financial insights
- 🧾 Automatic transaction categorization
- 🔔 Smarter financial alerts
- 📑 Monthly financial reports
- 📤 Financial report export
- 📊 Spending trend analysis
- 🔮 More advanced financial forecasting
- ☁️ Additional cloud integrations
- 🔐 Enhanced authentication and account security

---

# ⚠️ Disclaimer

FinTwin is an educational and software-development project.

Financial information, calculations, market data, simulations, and generated insights are provided for **informational and educational purposes only**.

FinTwin does not provide professional financial, investment, tax, or legal advice.

Users should independently verify financial information and consult a qualified financial professional before making investment or other financial decisions.

---

# 👩‍💻 Developer

## Sahana

**Computer Science Engineering Student**

Interested in:

- Software Development
- Full-Stack Engineering
- Python
- AI & Intelligent Applications

### Connect With Me

<p align="center">
  <a href="https://github.com/sahana666">
    <img src="https://img.shields.io/badge/GitHub-sahana666-181717?style=for-the-badge&logo=github" alt="GitHub">
  </a>
  <a href="https://www.linkedin.com/in/sahana-436009343/">
    <img src="https://img.shields.io/badge/LinkedIn-Sahana-0A66C2?style=for-the-badge&logo=linkedin" alt="LinkedIn">
  </a>
</p>

---

# ⭐ Support

If you found this project interesting, consider giving the repository a ⭐ on GitHub.

<p align="center">
  <b>Built with React, Node.js, Express, MongoDB and a focus on solving real-world financial problems. 🚀</b>
</p>
