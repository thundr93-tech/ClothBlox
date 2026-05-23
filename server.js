const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Initialize database
const { initDatabase } = require('./backend/db/database');
initDatabase();

// Routes
app.use('/api/auth', require('./backend/routes/auth'));
app.use('/api/generator', require('./backend/routes/generator'));
app.use('/api/roblox', require('./backend/routes/roblox'));
app.use('/api/user', require('./backend/routes/user'));

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!', message: err.message });
});

app.listen(PORT, () => {
  console.log(`🚀 ClothBlox server running on http://localhost:${PORT}`);
});
