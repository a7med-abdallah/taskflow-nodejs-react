import { AppError } from "../errors/AppError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { User } from "../modules/auth/user.model.js";
import { verifyAccessToken } from "../modules/auth/token.utils.js";

// Checks "Authorization: Bearer <accessToken>" and saves the user in req.user.
// Node converts header names to lowercase, so this works for
// "Authorization", "authorization", "AUTHORIZATION"...
export const verifyToken = catchAsync(async (req, _res, next) => {
  const [scheme, token] = req.get("authorization")?.split(" ") ?? [];

  if (scheme?.toLowerCase() !== "bearer" || !token) {
    throw new AppError("AUTH_REQUIRED");
  }

  const payload = verifyAccessToken(token);
  const user = await User.findById(payload.sub);
  if (!user) {
    throw new AppError("AUTH_USER_NOT_FOUND");
  }

  req.user = user;
  next();
});
