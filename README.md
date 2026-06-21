# Smart Transport - Multi-Transport Booking System

A full-stack MERN application for searching, comparing, and booking different modes of transportation (Bus, Train, Flight, Car, Bike) from a single platform.

## Features

### User Features
- JWT Authentication (Register, Login, Logout)
- Password hashing with bcrypt
- Forgot Password (simulated)
- Dashboard with transport categories and recent bookings
- Transport search with filters and sorting
- Booking with passenger details
- Payment simulation (UPI, Debit Card, Credit Card, Net Banking)
- PDF ticket download and print
- Booking history with search and cancel
- User profile management and booking statistics

### Admin Features
- Role-based access control
- Transport CRUD management
- View and manage all bookings
- Dashboard analytics with charts (Revenue, Bookings, Transport breakdown)

## Tech Stack

- **Frontend:** React.js, React Router, Axios, Tailwind CSS, Recharts
- **Backend:** Node.js, Express.js, REST APIs
- **Database:** MongoDB with Mongoose
- **Auth:** JWT, bcrypt
- **Extras:** PDFKit, Nodemailer

## Prerequisites

- Node.js (v18+)
- MongoDB (local or Atlas)

## Setup

### 1. Clone and install

```bash
cd smart-transport-app

# Backend
cd backend
npm install
cp .env.example .env   # Edit with your MongoDB URI and JWT secret

# Frontend
cd ../frontend
npm install
```

### 2. Configure environment

Edit `backend/.env`:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smart-transport
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

### 3. Seed database

```bash
cd backend
npm run seed
```

**Default accounts:**
| Role  | Email                      | Password  |
|-------|----------------------------|-----------|
| Admin | admin@smarttransport.com   | admin123  |
| User  | user@example.com           | user123   |

### 4. Run the application

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | /api/auth/register          | Register user            |
| POST   | /api/auth/login             | Login user               |
| GET    | /api/transports/search      | Search transports        |
| POST   | /api/bookings               | Create booking           |
| POST   | /api/bookings/:id/pay       | Process payment          |
| GET    | /api/bookings/:id/ticket    | Download PDF ticket      |
| GET    | /api/admin/analytics        | Admin dashboard data     |

## Project Structure

```
smart-transport-app/
├── backend/
│   ├── config/         # Database connection
│   ├── controllers/    # Route handlers
│   ├── middleware/     # Auth & error handling
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API routes
│   ├── utils/          # Token, PDF, Email helpers
│   └── server.js
├── frontend/
│   └── src/
│       ├── components/ # Reusable UI components
│       ├── context/    # Auth context
│       ├── pages/      # Page components
│       └── services/   # API service layer
└── README.md
```

## License

MIT
