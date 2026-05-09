const express = require('express');
const cors = require('cors');
const db = require('./database');
const authRoutes = require('./auth');
const { analyzeReceipt } = require('./geminiService');
const multer = require('multer');
require('dotenv').config({ path: '../.env' });

const app = express();
const port = process.env.PORT || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });

app.post('/api/analyze', upload.single('image'), async (req, res) => {
  try {
    const imageBuffer = req.file.buffer;
    const mimeType = req.file.mimetype;
    const result = await analyzeReceipt(imageBuffer, mimeType);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.use('/api/auth', authRoutes);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});