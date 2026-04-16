const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'password123';

const authenticateAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Authorization header missing' });
  }

  // Extract Basic Auth credentials
  const credentials = Buffer.from(authHeader.replace('Bearer ', ''), 'base64').toString('utf-8');
  const [username, password] = credentials.split(':');

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    next();
  } else {
    return res.status(403).json({ error: 'Invalid credentials' });
  }
};

module.exports = authenticateAdmin;
