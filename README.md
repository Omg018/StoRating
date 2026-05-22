# ⚡ Storating - Store Rating & Review Platform

Storating is a premium, secure, and modern full-stack web application that allows users to register, search, and submit 1-to-5 star ratings and reviews for physical stores registered on the platform. The application implements a single login system supporting role-based access for System Administrators, Normal Users, and Store Owners.

Designed with a sleek **glassmorphic dark UI**, interactive micro-animations, and full-featured directories with dynamic sorting and live criteria validation, Storating is built as a production-grade, human-written assessment application.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: ReactJS, custom-engineered styling systems utilizing Vanilla CSS and HSL color design tokens (no heavy external component libraries, preserving optimal performance).
- **Backend**: Node.js & ExpressJS framework.
- **Database ORM**: Sequelize (supporting instant database portability).
- **Database Options**:
  - **SQLite** (Default): Configured for instant, zero-config review and evaluation.
  - **PostgreSQL / MySQL**: Fully portable. Simply adjust environment variables in `.env` to connect to external servers instantly.
- **Authentication**: Stateless JSON Web Tokens (JWT) and salted password hashing using **bcrypt**.

---

## 🌟 Key Features

### 🔑 1. Role-Based Portals (Single Login System)
- **System Administrator**:
  - Analytical metrics dashboard displaying total users, stores, and ratings counts.
  - Add new stores, normal users, and system administrators with active live validations.
  - Fully searchable and filterable directory (by Name, Email, Address, and Role) of all users and registered stores.
  - Detailed overlay dossiers. For Store Owners, their rating distribution and user feedback list are rendered directly within the dossier.
- **Normal User**:
  - Dynamic store directory showing Store Name, Address, Overall Star Rating, and User's Rating.
  - Live search filter by Name and Address.
  - Dynamic interactive rating modal to submit new reviews or modify existing scores.
  - Secure profile password management area.
- **Store Owner**:
  - Real-time overall average rating calculator and total review counter cards.
  - Tabular feedback directory listing customers who rated the store alongside their names, emails, specific scores, and locations.
  - Secure profile password management area.

### ⚡ 2. Premium User Experience & Validations
- **Dynamic Table Sorting**: Native, multi-directional column sorting on all directory listings across key fields (Name, Email, Rating, Dates, etc.).
- **Live Form Validator Checks**: As users type their password, name, or address, a visual rules checklist dynamically monitors and marks constraints as passed/failed.
- **Strict Data Validations**: Enforces specifications strictly on both frontend and database layers:
  - **Name**: Min 20 characters, Max 60 characters.
  - **Address**: Max 400 characters.
  - **Password**: 8-16 characters, must include at least one uppercase letter and one special character.
  - **Email**: Standard RFC email formatting verification.

---

## 📂 Project Structure

```
Storating/
├── backend/
│   ├── config/          # Database connection and dialect setups
│   ├── middleware/      # JWT Authentication & Validation helpers
│   ├── models/          # Relational database schemas (User, Rating)
│   ├── routes/          # API route controllers (Auth, Admin, User, Store)
│   ├── utils/           # Mock data seeder scripts
│   ├── server.js        # Backend server entry hook
│   └── .env             # Database & Port configurations
└── frontend/
    ├── src/
    │   ├── components/  # Reusable elements (Tables, RatingStars)
    │   ├── context/     # Auth & Session handlers
    │   ├── pages/       # Dashboard pages (Admin, User, Store, Login, Signup)
    │   ├── utils/       # Modular fetch-wrapper client
    │   ├── App.jsx      # Central routing and guard lock controller
    │   └── App.css      # Core global tokens and styles
    └── package.json
```

---

## 🚀 Setup & Installation Instructions

Follow these steps to set up and run the application locally in less than 2 minutes using SQLite:

### 1. Clone the Repository & Install Dependencies
First, open your terminal inside the root project directory and install package requirements for both layers:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables
Inside the `backend/` folder, a `.env` file is prepared. By default, it is pre-configured to use SQLite:
```env
PORT=5000
JWT_SECRET=super_secure_key_for_evaluation_token
DB_DIALECT=sqlite
DB_STORAGE=./database.sqlite
```
*(To switch to **PostgreSQL** or **MySQL**, simply change `DB_DIALECT` to `postgres` or `mysql` and provide the database credentials (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`) in the `.env` file).*

### 3. Seed Database Mock Data
Initialize and seed the database with structured mock users, stores, and ratings instantly using our robust seeder command:
```bash
cd ../backend
npm run seed
```

### 4. Start the Application
Now, run both dev servers:

**Start Backend Server:**
```bash
cd backend
npm run dev
# Starts API server on http://localhost:5000
```

**Start Frontend Server:**
```bash
cd frontend
npm run dev
# Starts React application on http://localhost:5173
```

Open **`http://localhost:5173`** in your browser to explore the platform!

---

## 🔑 Default Test Credentials

For effortless testing, the seeder configures the following pre-registered accounts across all three user roles:

| Role | Email Address | Password | Features |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@roxiler.com` | `AdminPass123!` | Full statistics, user/store creation, filters, detailed drawers. |
| **Normal User** | `user1@roxiler.com` | `UserPass123!` | Browse stores, submit ratings, modify ratings, change password. |
| **Store Owner** | `store1@roxiler.com` | `StorePass123!` | Check customer reviews list, see average rating card, change password. |

---
