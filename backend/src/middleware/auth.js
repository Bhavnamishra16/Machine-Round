import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export function authenticate(req, res, next) {
  const token = req.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return res.status(401).json({ message: 'Authentication required.' });
  try {
    req.auth = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: 'Session expired. Please sign in again.' });
  }
}

export async function requireAdmin(req, res, next) {
  try {
    const user = await User.findById(req.auth?.sub).select('role');
    if (!user) return res.status(401).json({ message: 'This account is no longer available.' });
    if (user.role !== 'Admin') return res.status(403).json({ message: 'Admin access required.' });
    next();
  } catch (error) { next(error); }
}
