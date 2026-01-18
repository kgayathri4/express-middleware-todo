let requests = [];
const LIMIT = 15;
const WINDOW = 60 * 1000; // 1 minute

const rateLimiter = (req, res, next) => {
  const now = Date.now();

  // Remove old requests
  requests = requests.filter(time => now - time < WINDOW);

  if (requests.length >= LIMIT) {
    return res.status(429).json({
      error: "Too many requests, please try again later"
    });
  }

  requests.push(now);
  next();
};

module.exports = rateLimiter;
