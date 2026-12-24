import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const cleanName = (name) => typeof name === 'string' ? name.trim() : '';

router.post('/signup', async (req, res, next) => {
  try {
    const name = cleanName(req.body.name);
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const { password, role } = req.body;
    const errors = {};
    if (!name) errors.name = 'Full name is required.';
    else if (name.length < 2 || name.length > 80) errors.name = 'Name must be 2–80 characters.';
    if (!email) errors.email = 'Email is required.';
    else if (!emailPattern.test(email)) errors.email = 'Enter a valid email address.';
    if (!password) errors.password = 'Password is required.';
    else if (typeof password !== 'string' || password.length < 6) errors.password = 'Password must be at least 6 characters.';
    if (!['Admin', 'User'].includes(role)) errors.role = 'Choose a valid role.';
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please correct the highlighted fields.', errors });
    if (role === 'Admin') {
      const allowedAdmins = (process.env.ADMIN_SIGNUP_EMAILS || '').split(',').map((value) => value.trim().toLowerCase()).filter(Boolean);
      if (!allowedAdmins.includes(email)) return res.status(403).json({ message: 'Admin signup is restricted. Choose User or contact your workspace administrator.', errors: { role: 'Admin signup is restricted for this email.' } });
    }
    if (await User.exists({ email })) return res.status(409).json({ message: 'An account with this email already exists.', errors: { email: 'This email is already registered.' } });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role });
    return res.status(201).json({ user: user.toSafeObject(), message: 'Account created. You can now sign in.' });
  } catch (error) { next(error); }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const { password } = req.body;
    const errors = {};
    if (!email) errors.email = 'Email is required.';
    else if (!emailPattern.test(email)) errors.email = 'Enter a valid email address.';
    if (!password) errors.password = 'Password is required.';
    else if (typeof password !== 'string' || password.length < 6) errors.password = 'Password must be at least 6 characters.';
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please correct the highlighted fields.', errors });
    const user = await User.findOne({ email }).select('+password');
    if (!user || !await bcrypt.compare(password, user.password)) return res.status(401).json({ message: 'Email or password is incorrect.' });
    const token = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '8h' });
    return res.json({ token, user: user.toSafeObject() });
  } catch (error) { next(error); }
});

router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await User.findById(req.auth.sub);
    if (!user) return res.status(401).json({ message: 'This account is no longer available.' });
    res.json({ user: user.toSafeObject() });
  } catch (error) { next(error); }
});

export default router;
