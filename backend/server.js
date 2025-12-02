const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/expenses', require('./routes/expenses'));
app.use('/api/budgets', require('./routes/budgets'));
app.use('/api/income', require('./routes/income'));

// Serve frontend in production
if (process.env.NODE_ENV === 'production') {
    const staticPath = path.join(__dirname, '../frontend/dist');

    // Serve static files
    app.use(express.static(staticPath));

    // SPA fallback using regex - matches any path that doesn't start with /api
    app.get(/^(?!\/api).*$/, (req, res) => {
        res.sendFile(path.join(staticPath, 'index.html'));
    });
} else {
    app.get(/^\/$/, (req, res) => res.send('API is running. Set NODE_ENV=production to serve frontend.'));
}

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
