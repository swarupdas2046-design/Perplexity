import {
  registerUser,
  verifyEmail,
  loginUser,
  resendEmail,
} from "../services/auth.service.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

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
    ? "User registered successfully. Welcome email sent!"
    : "User registered successfully, but welcome email could not be sent.";

  return res.status(201).json(new ApiResponse(message, user));
});

/**
 * Escapes HTML special characters for safe rendering inside HTML responses.
 */
const escapeHtml = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

/**
 * Builds the HTML confirmation page returned after email verification.
 */
const buildVerificationHtml = ({ username, alreadyVerified }) => {
  const safeUsername = escapeHtml(username);
  const title = alreadyVerified
    ? "Email Already Verified"
    : "Email Verified Successfully";
  const message = alreadyVerified
    ? "Your email is already verified, now you can login."
    : "Email verified successfully, now you can login.";

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title} — Perplexity</title>
</head>
<body style="margin:0; padding:0; min-height:100vh; display:flex; align-items:center; justify-content:center; background-color:#f4f6f8; font-family:Arial, Helvetica, sans-serif; color:#1f2937;">
    <div style="max-width:460px; width:90%; background-color:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 20px rgba(15, 23, 42, 0.08); text-align:center;">
        <div style="background-color:#0f172a; padding:24px 32px; border-bottom:4px solid #0d9488;">
            <h1 style="margin:0; font-size:22px; color:#ffffff;">Perplexity</h1>
        </div>
        <div style="padding:32px;">
            <div style="width:56px; height:56px; margin:0 auto 16px; border-radius:50%; background-color:#ccfbf1; color:#0d9488; font-size:28px; line-height:56px; font-weight:bold;">
                &#10003;
            </div>
            <h2 style="margin:0 0 12px; font-size:20px; color:#0f172a;">
                ${title}
            </h2>
            <p style="margin:0 0 12px; font-size:15px; line-height:1.6; color:#374151;">
                Hi <strong>${safeUsername}</strong>,
            </p>
            <p style="margin:0; font-size:15px; line-height:1.6; color:#374151;">
                ${message}
            </p>
        </div>
        <div style="background-color:#f8fafc; padding:14px 24px; border-top:1px solid #e2e8f0; font-size:12px; color:#64748b;">
            &copy; ${new Date().getFullYear()} Team Perplexity
        </div>
    </div>
</body>
</html>
    `.trim();
};

/**
 * GET /api/auth/verify-email?token=<jwt>
 *
 * Steps:
 *   1. Extract `token` from req.query
 *   2. Verify token and mark user as verified in MongoDB via auth.service.js
 *   3. Return a clean HTML confirmation page using res.send()
 */
export const verifyEmailController = asyncHandler(async (req, res) => {
  // Step 1: Destructure the token string from query parameters
  const { token } = req.query;

  // Step 2: Verify the JWT token and update `verified` in the database
  const { user, alreadyVerified } = await verifyEmail({ token });

  // Step 3: Respond with an HTML page confirming verification
  const html = buildVerificationHtml({
    username: user.username,
    alreadyVerified,
  });

  return res.status(200).send(html);
});

export const resendEmailController = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const { emailSent } = await resendEmail({ email });

  if (!emailSent) {
    return res
      .status(500)
      .json(new ApiResponse("Failed to send verification email", null));
  }

  return res
    .status(200)
    .json(new ApiResponse("Verification email sent successfully"));
});

/**
 * POST /api/auth/login
 *
 * Route middlewares run before this controller (see auth.route.js):
 *   1. loginValidator   -> validates & normalizes email and checks password is present
 *   2. validateRequest  -> returns 400 if any validation error exists
 *   3. loginController  -> verifies credentials, sets auth cookie, returns success response
 */
export const loginController = asyncHandler(async (req, res) => {
  // Step 1: Read validated fields from the request body
  const { email, password } = req.body;

  // Step 2: Execute login flow (check user, compare password, check verified, sign JWT)
  const { user, token } = await loginUser({ email, password });

  // Step 3: Store the JWT in an HTTP-only cookie
  res.cookie("token", token, {
    httpOnly: true,
    // secure: process.env.NODE_ENV === 'production',
    // sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  // Step 4: Return standardized success response (success: true) without password
  return res.status(200).json(new ApiResponse("Login successful", user));
});

/**
 * GET /api/auth/get-me
 *
 * Protected route — authMiddleware runs before this controller:
 *   1. authMiddleware  -> verifies JWT from cookie and attaches user to `req.user`
 *   2. getMeController -> returns the currently logged-in user profile
 */
export const getMeController = asyncHandler(async (req, res) => {
  // Return the authenticated user attached by authMiddleware (password already excluded)
  return res
    .status(200)
    .json(new ApiResponse("User fetched successfully", req.user));
});
