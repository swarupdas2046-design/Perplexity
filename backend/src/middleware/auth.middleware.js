import jwt from 'jsonwebtoken';
import userModel from '../model/user.model.js';
import ApiError from '../utils/spiError.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Auth Middleware (cookie-based JWT verification)
 *
 * Steps:
 * 1. Read JWT `token` from cookies.
 * 2. Ensure JWT_SECRET is configured.
 * 3. Verify and decode the JWT token.
 * 4. Find the user in MongoDB (excluding the password field).
 * 5. Attach the authenticated user to `req.user` and call `next()`.
 */
const authMiddleware = asyncHandler(async (req, res, next) => {
    // Step 1: Extract token from HTTP-only cookie
    const token = req.cookies?.token;
    if (!token) {
        throw new ApiError(401, 'Unauthorized: Please login first');
    }

    // Step 2: Ensure JWT_SECRET is available
    if (!process.env.JWT_SECRET) {
        throw new ApiError(500, 'JWT_SECRET is not configured');
    }

    // Step 3: Verify and decode the token
    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw new ApiError(401, 'Session expired, please login again');
        }
        throw new ApiError(401, 'Invalid authentication token');
    }

    // Step 4: Find the user by ID from decoded payload (never expose password)
    const user = await userModel.findById(decoded.userId).select('-password');
    if (!user) {
        throw new ApiError(401, 'Unauthorized: User not found');
    }

    // Step 5: Attach user to request object so protected controllers can access `req.user`
    req.user = user;
    next();
});

export default authMiddleware;
