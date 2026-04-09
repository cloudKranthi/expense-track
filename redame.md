# Expense Tracker

A full-stack web application for tracking personal expenses, managing budgets, and monitoring income. Built with React frontend and Node.js/Express backend with MongoDB.

## Features

- **User Authentication**: Secure login and registration with JWT tokens
- **Expense Tracking**: Add, view, and categorize expenses (Food, Transport, Books, Entertainment, Other)
- **Budget Management**: Set and monitor budgets for different categories
- **Income Tracking**: Record and track income sources
- **Dashboard**: Visual dashboard with charts and summaries
- **Responsive Design**: Mobile-friendly interface using Bootstrap
- **Real-time Alerts**: Notifications for budget limits and spending alerts

## Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **CORS** for cross-origin requests

### Frontend
- **React** with Vite build tool
- **React Router** for navigation
- **Axios** for API calls
- **Bootstrap** for styling
- **Recharts** for data visualization
- **Framer Motion** for animations
- **React Icons** for icons

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd expense-tracker
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```
   - Create a `.env` file in the backend directory with:
     ```
     MONGO_URI=your_mongodb_connection_string
     JWT_SECRET=your_jwt_secret
     PORT=5000
     NODE_ENV=development
     ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```
   - Create a `.env` file in the frontend directory with:
     ```
     VITE_API_URL=http://localhost:5000/api
     ```

4. **Start the Application**
   - Backend: `npm run dev` (from backend directory)
   - Frontend: `npm run dev` (from frontend directory)
   - Open http://localhost:5173 in your browser

## Usage

1. Register a new account or login with existing credentials
2. Add your income sources in the Income Tracker
3. Set budgets for different categories in Budget Manager
4. Add expenses using the Add Expense Form
5. View summaries and charts on the Dashboard
6. Monitor alerts for budget overruns

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Expenses
- `GET /api/expenses` - Get user expenses
- `POST /api/expenses` - Add new expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Budgets
- `GET /api/budgets` - Get user budgets
- `POST /api/budgets` - Create budget
- `PUT /api/budgets/:id` - Update budget
- `DELETE /api/budgets/:id` - Delete budget

### Income
- `GET /api/income` - Get user income
- `POST /api/income` - Add income
- `PUT /api/income/:id` - Update income
- `DELETE /api/income/:id` - Delete income

## Project Structure

```
expense-tracker/
├── backend/
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API route handlers
│   ├── middleware/      # Authentication middleware
│   ├── server.js        # Main server file
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React context
│   │   └── App.jsx      # Main app component
│   ├── public/          # Static assets
│   └── package.json
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the ISC License.