import { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError.js';
declare global { namespace Express { interface Request { user?: { id: number; role: 'attendee' | 'organizer' } } } }
export const auth: RequestHandler = (req, _res, next) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  try {
    if (!token) throw new Error();
    const decoded = jwt.verify(token, process.env.JWT_SECRET!, { algorithms: ['HS256'] });
    if (typeof decoded === 'string' || !Number.isInteger(decoded.id) || !['attendee','organizer'].includes(decoded.role)) throw new Error();
    req.user = { id: decoded.id, role: decoded.role }; next();
  } catch { next(new AppError(401, 'Invalid or missing authentication token')); }
};
