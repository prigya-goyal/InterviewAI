const express = require('express');
const { protect } = require('../middleware/auth');
const {
  startInterview,
  postMessage,
  endInterview,
  listMyInterviews,
  getInterview,
} = require('../controllers/interviewController');

const { aiLimit } = require('../middleware/limits');

const router = express.Router();

router.use(protect);
router.get('/', listMyInterviews);
router.post('/start', aiLimit, startInterview);
router.get('/:id', getInterview);
router.post('/:id/message', aiLimit, postMessage);
router.post('/:id/end', aiLimit, endInterview);

module.exports = router;
