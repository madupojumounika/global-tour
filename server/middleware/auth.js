import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'globaltour-dev-secret-change-in-production';

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      name: user.name
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function resolveOwner(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      req.userId = payload.sub;
      req.ownerId = `user:${payload.sub}`;
      return next();
    } catch {
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }
  }

  const guestId = req.headers['x-guest-id'];
  if (guestId && typeof guestId === 'string' && guestId.trim().length >= 4) {
    req.ownerId = `guest:${guestId.trim()}`;
    return next();
  }

  return res.status(401).json({ error: 'Authentication or guest session header required.' });
}

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization token required.' });
  }

  try {
    const payload = jwt.verify(authHeader.slice(7), JWT_SECRET);
    req.userId = payload.sub;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}
