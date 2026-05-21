import express from 'express';
import multer from 'multer';
import Asset from '../models/Asset.js';
import path from 'path';

const router = express.Router();

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// POST: /api/assets
router.post('/', upload.single('file'), async (req, res) => {
  try {
    const { projectName, description } = req.body;
    
    const newAsset = new Asset({
      projectName,
      description,
      fileUrl: req.file ? `/uploads/${req.file.filename}` : null
    });

    await newAsset.save();
    res.status(201).json({ message: 'Project saved successfully!', data: newAsset });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
});

export default router;