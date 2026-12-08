import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';
import { User } from '../modules/auth/user.model.js';

export const protect = catchAsync(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication required. Please provide a Bearer token.', 401));
  }

  const token = authHeader.split(' ')[1];
  const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);

  const user = await User.findById(payload.sub).select('-refreshTokens');
  if (!user) {
    return next(new AppError('User belonging to this token no longer exists.', 401));
  }

  req.user = user;
  next();
});
