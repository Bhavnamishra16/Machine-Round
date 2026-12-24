import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
router.use(authenticate, requireAdmin);

router.get('/', async (_req, res, next) => {
  try { res.json({ users: (await User.find().sort({ createdAt: -1 })).map((user) => user.toSafeObject()) }); }
  catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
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
    if (await User.exists({ email })) return res.status(409).json({ message: 'Email is already in use.', errors: { email: 'This email is already registered.' } });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role });
    res.status(201).json({ user: user.toSafeObject() });
  } catch (error) { next(error); }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const { password, role } = req.body;
    const errors = {};
    if (!name) errors.name = 'Full name is required.';
    else if (name.length < 2 || name.length > 80) errors.name = 'Name must be 2–80 characters.';
    if (!email) errors.email = 'Email is required.';
    else if (!emailPattern.test(email)) errors.email = 'Enter a valid email address.';
    if (password && (typeof password !== 'string' || password.length < 6)) errors.password = 'Password must be at least 6 characters.';
    if (!['Admin', 'User'].includes(role)) errors.role = 'Choose a valid role.';
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please correct the highlighted fields.', errors });
    const duplicate = await User.exists({ email, _id: { $ne: req.params.id } });
    if (duplicate) return res.status(409).json({ message: 'Email is already in use.', errors: { email: 'This email is already registered.' } });
    const changes = { name, email, role };
    if (password) changes.password = await bcrypt.hash(password, 12);
    const user = await User.findByIdAndUpdate(req.params.id, changes, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user: user.toSafeObject() });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (req.params.id === req.auth.sub) return res.status(400).json({ message: 'You cannot delete your own account.' });
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ message: 'User deleted.' });
  } catch (error) { next(error); }
});

export default router;
