import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Route Imports
import assetRoutes from './routes/assetRoutes.js';
import userRoutes from './routes/userRoutes.js';

// Setup environment variables
dotenv.config();

const app = express();

// ES Module fix for __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically so the frontend can access them via URL
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/assets', assetRoutes);
app.use('/api/users', userRoutes);

// MongoDB Connection
const connectDB = async () => {
  try {
    // Connects using the local MongoDB URI defined in your .env file
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Local MongoDB Connected successfully');
  } catch (err) {
    console.error('❌ MongoDB Connection Failed:', err.message);
    process.exit(1);
  }
};

connectDB();

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});