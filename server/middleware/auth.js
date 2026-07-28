import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const signAccessToken = user => jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
export const signRefreshToken = user => jwt.sign({ sub: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
export async function protect(req, res, next) { try { const token = req.headers.authorization?.replace('Bearer ', ''); if (!token) return res.status(401).json({ message: 'Authentication required.' }); const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET); const user = await User.findById(payload.sub); if (!user || user.isBanned) return res.status(401).json({ message: 'Account is unavailable.' }); req.user = user; next(); } catch { res.status(401).json({ message: 'Invalid or expired access token.' }); } }
export const allow = (...roles) => (req, res, next) => roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'Insufficient permissions.' });
