// index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('./generated/prisma');

const prisma = new PrismaClient();
const app = express();

// --- Middlewares ---
app.use(cors());
app.use(express.json()); // To parse JSON bodies

// --- Routes ---
app.get('/', (req, res) => {
  res.send('Welcome to the Auth API!');
});

// Import and use route files
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/posts', require('./routes/posts'));

// --- Start Server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Graceful shutdown for Prisma
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});