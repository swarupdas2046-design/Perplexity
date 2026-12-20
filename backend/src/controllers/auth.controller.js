import { registerUser } from '../services/auth.service.js';
import ApiResponse from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * POST /api/auth/register
 *
 * Route middlewares run before this controller (see auth.route.js):
 *   1. registerValidator  -> validates & sanitizes username, email, password
 *   2. validateRequest    -> returns 400 if any validation error exists
 *   3. registerController -> delegates registration logic to auth.service.js
 */
export const registerController = asyncHandler(async (req, res) => {
    // Step 1: Read validated & sanitized fields from the request body
    const { username, email, password } = req.body;

    // Step 2: Execute registration flow (duplicate check, save user, send welcome email)
    const { user, emailSent } = await registerUser({
        username,
        email,
        password,
    });

    // Step 3: Return a standardized 201 Created response using ApiResponse(message, data)
    const message = emailSent
        ? 'User registered successfully. Welcome email sent!'
        : 'User registered successfully, but welcome email could not be sent.';

    return res.status(201).json(new ApiResponse(message, user));
});
