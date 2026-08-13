# FinTwin — Financial Intelligence Platform

FinTwin is a full-stack personal finance management platform that helps users understand, manage, and simulate their financial future.

It provides a centralized workspace for tracking income and expenses, managing assets and liabilities, setting financial goals, running future financial scenarios, and receiving personalized financial insights and notifications.

## 🚀 Live Application

**Frontend:**  
https://fintwin-snowy.vercel.app/

**Backend API:**  
https://fintwin-backend-msj3.onrender.com/

---

## ✨ Features

### 🔐 Authentication & User Accounts

- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected routes
- User-specific financial data
- Persistent login sessions
- Account information displayed dynamically

### 📊 Financial Dashboard

The dashboard provides an overview of the user's financial position, including:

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
- Expense breakdown
- Asset breakdown
- Goal progress
- Recent transactions

### 💳 Transaction Management

Users can:

- Add income transactions
- Add expense transactions
- Categorize transactions
- View transaction history
- Filter transactions
- Edit transactions
- Delete transactions
- Track recorded income and expenses

### 💰 Asset Management

Users can manage assets such as:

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

Each asset can include:

- Current value
- Purchase value
- Expected annual growth
- Liquidity information
- Acquisition date
- Notes

### 💸 Liability Management

Users can track:

- Personal loans
- Home loans
- Education loans
- Vehicle loans
- Credit cards
- EMIs
- Other liabilities

Liability information includes:

- Original principal
- Remaining amount
- Interest rate
- Monthly payment
- Remaining months
- Due date
- Notes

### 🎯 Financial Goals

Users can create and monitor goals with:

- Goal name
- Category
- Target amount
- Current amount
- Monthly contribution
- Target date
- Priority
- Description/notes
- Progress tracking

Supported goal categories include:

- Emergency fund
- Education
- Travel
- Vehicle
- Home
- Investment
- Retirement
- Purchase
- Other

### 🔮 Financial Scenario Simulator

FinTwin allows users to model possible financial futures.

Users can create scenarios involving:

- Income changes
- Expense changes
- One-time expenses
- Recurring expenses
- Investment contributions
- Debt payments

The simulation engine projects financial outcomes for configurable periods of up to 120 months.

### 🧠 Financial Insights

The Insights system analyzes the user's financial information and provides actionable observations.

Examples include:

- Emergency fund progress
- Monthly cash-flow health
- Savings rate
- Goal contribution affordability
- Financial position
- Areas requiring attention

### 🔔 Real-Time Financial Notifications

FinTwin includes a database-backed notification system.

Features include:

- User-specific notifications
- Unread notification indicator
- Blue notification dot for unread updates
- Mark notifications as read
- Delete individual notifications
- Clear all notifications
- Automatic notification refresh
- Notification timestamps
- Notifications stored in MongoDB

### 👤 Dynamic User Profile

The profile menu dynamically displays the currently authenticated user's:

- Name
- Email
- Currency
- Account status

Users can also access financial profile settings and sign out.

### ⚙️ Financial Settings

Users can manage their financial profile, including:

- Monthly income
- Other income
- Fixed expenses
- Variable expenses
- Current savings
- Emergency fund target
- Monthly savings target
- Risk tolerance
- Financial situation

---

## 🛠️ Tech Stack

### Frontend

- React
- Vite
- React Router
- Tailwind CSS
- Axios
- Lucide React

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt
- Helmet
- CORS
- Express Rate Limit

### Database

- MongoDB Atlas

### Deployment

- Vercel — Frontend
- Render — Backend
- MongoDB Atlas — Database

---

## 🏗️ Project Architecture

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
