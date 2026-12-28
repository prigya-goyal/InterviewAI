const rateLimit = require('express-rate-limit');

const limiter = (max, minutes, message, keyGenerator) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
    ...(keyGenerator && { keyGenerator }),
  });
const byUser = (req) => String(req.user._id); // use after `protect`

module.exports = {
  authLimit: limiter(20, 15, 'Too many attempts. Please wait a few minutes and try again.'),
  demoLimit: limiter(5, 60, 'Too many demo accounts from this network. Please sign up instead, it is free.'),
  codeLimit: limiter(10, 1, 'You are running code too quickly. Please wait a minute.', byUser),
  aiLimit: limiter(15, 1, 'Too many AI requests. Please wait a minute.', byUser),
};
