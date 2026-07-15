const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const {
  processImage,
  getUserHistory,
  getUserAnalytics,
  deleteHistoryItem,
  clearUserHistory,
} = require('../controllers/imageController');

// Route for processing images
router.post('/process', upload.single('image'), processImage);

// Routes for history log tracker
router.route('/history')
  .get(getUserHistory)
  .delete(clearUserHistory);

router.delete('/history/:id', deleteHistoryItem);

router.get('/analytics', getUserAnalytics);

module.exports = router;
