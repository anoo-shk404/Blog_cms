const express = require('express');
const cors = require('cors');
require('dotenv').config();

const filesRouter = require('./routes/files');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', filesRouter);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Portfolio Backend API is running!' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}`);
  console.log(`Files API: http://localhost:${PORT}/api/files`);
});