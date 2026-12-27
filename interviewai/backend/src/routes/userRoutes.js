const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const { protect } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const {
  getProfile,
  updateProfile,
  getDashboard,
  getAnalytics,
  toggleBookmark,
  upsertNote,
  uploadResume,
} = require('../controllers/userController');

const { aiLimit } = require('../middleware/limits');
const ApiError = require('../utils/ApiError');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// Extracts text from the uploaded PDF before it reaches the controller,
// so uploadResume only ever deals with plain text.
const extractResumeText = asyncHandler(async (req, res, next) => {
  if (req.file) {
    try {
      req.resumeText = (await pdfParse(req.file.buffer)).text.trim().slice(0, 30000);
    } catch (err) {
      throw new ApiError(400, 'We could not read that file. Please upload a PDF.');
    }
    if (req.resumeText.length < 50) {
      throw new ApiError(400, 'No text was found in that PDF. Scanned resumes are not supported.');
    }
  }
  next();
});

router.get('/me/dashboard', protect, getDashboard);
router.get('/me/analytics', protect, getAnalytics);
router.patch('/me', protect, updateProfile);
router.post('/me/resume', protect, aiLimit, upload.single('resume'), extractResumeText, uploadResume);
router.post('/me/bookmarks/:problemId', protect, toggleBookmark);
router.put('/me/notes/:problemId', protect, upsertNote);

router.get('/:id/profile', getProfile);

module.exports = router;
