const express = require('express');
const { downloadMedia } = require('../controllers/downloadController');
const rateLimit = require('express-rate-limit');

const router = express.Router();
const limiter = rateLimit({ windowMs: 60 * 1000, max: 15, message: { error: 'Too many requests.', code: 'RATE_LIMIT_EXCEEDED' } });

router.post('/', limiter, downloadMedia);

module.exports = router;
