import userModel from "../model/user.model.js";
import ApiError from "../utils/spiError.js";
import sendEmail from "./email.service.js";
import jwt from "jsonwebtoken";

/**
 * Escapes HTML special characters to keep dynamic values safe inside email templates.
 */
const escapeHtml = (value = "") =>
    String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");

/**
 * Builds the onboarding welcome & email verification template
 * using an email-client-friendly table layout (works well in Gmail, Outlook, and mobile).
 */
const buildWelcomeEmailHtml = (username, verificationLink) => {
    const safeUsername = escapeHtml(username);
    const safeLink = escapeHtml(verificationLink);

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Verify Your Email — Perplexity</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f6f8; font-family:Arial, Helvetica, sans-serif; color:#1f2937;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f6f8; padding:32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px; background-color:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 16px rgba(15, 23, 42, 0.08);">
                    <!-- Header Banner -->
                    <tr>
                        <td style="background-color:#0f172a; padding:28px 32px; text-align:center; border-bottom:4px solid #0d9488;">
                            <h1 style="margin:0; font-size:24px; letter-spacing:0.4px; color:#ffffff;">
                                Perplexity
                            </h1>
                            <p style="margin:8px 0 0; font-size:13px; color:#94a3b8;">
                                AI-Powered Search &amp; Answer Engine
                            </p>
                        </td>
                    </tr>

                    <!-- Body Content -->
                    <tr>
                        <td style="padding:32px;">
                            <h2 style="margin:0 0 12px; font-size:20px; color:#0f172a;">
                                Welcome to Onboarding, ${safeUsername}!
                            </h2>
                            <p style="margin:0 0 16px; font-size:15px; line-height:1.6; color:#374151;">
                                Your account has been created successfully. We’re excited to have you on board with <strong>Team Perplexity</strong>!
                            </p>
                            <p style="margin:0 0 24px; font-size:15px; line-height:1.6; color:#374151;">
                                Please verify your email address by clicking the button below to activate your account:
                            </p>

                            <!-- Primary CTA Button (table-based for Gmail/Outlook compatibility) -->
                            <table role="presentation" cellspacing="0" cellpadding="0" align="center" style="margin:0 auto 20px;">
                                <tr>
                                    <td align="center" style="background-color:#0d9488; border-radius:8px;">
                                        <a href="${safeLink}" target="_blank" style="display:inline-block; padding:14px 32px; font-size:15px; font-weight:bold; color:#ffffff; text-decoration:none; border-radius:8px;">
                                            Verify Email Address
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <!-- Expiry Notice -->
                            <p style="margin:0 0 24px; font-size:13px; line-height:1.5; color:#64748b; text-align:center;">
                                This verification link will expire in <strong>24 hours</strong>.
                            </p>

                            <!-- Fallback Plain Link Box -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; margin-bottom:24px;">
                                <tr>
                                    <td style="padding:14px 16px; font-size:12px; line-height:1.6; color:#475569;">
                                        If the button above doesn’t work, copy and paste this link into your browser:<br />
                                        <a href="${safeLink}" target="_blank" style="color:#0d9488; text-decoration:underline; word-break:break-all;">
                                            ${safeLink}
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <!-- Feature Highlights -->
                            <p style="margin:0 0 12px; font-size:15px; line-height:1.6; color:#374151;">
                                Once verified, here’s what you can explore right away:
                            </p>
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; margin-bottom:24px;">
                                <tr>
                                    <td style="padding:16px 20px; font-size:14px; line-height:1.7; color:#334155;">
                                        • Ask questions in natural language<br />
                                        • Get clear, synthesized answers<br />
                                        • Continue with follow-up threads in one place
                                    </td>
                                </tr>
                            </table>

                            <!-- Security Note & Signature -->
                            <p style="margin:0 0 8px; font-size:13px; line-height:1.6; color:#6b7280;">
                                If you didn’t create this account, you can safely ignore this email.
                            </p>
                            <p style="margin:24px 0 0; font-size:15px; line-height:1.6; color:#0f172a;">
                                Warm regards,<br />
                                <strong>Team Perplexity</strong>
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color:#f8fafc; padding:16px 32px; text-align:center; border-top:1px solid #e2e8f0;">
                            <p style="margin:0; font-size:12px; color:#64748b;">
                                © ${new Date().getFullYear()} Team Perplexity. All rights reserved.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `.trim();
};

/**
 * Handles the business logic for registering a new user.
 *
 * Steps:
 * 1. Check whether the email is already registered.
 * 2. Create the user document in MongoDB (password is hashed automatically by user.model.js pre-save hook).
 * 3. Generate a signed JWT email verification token (expires in 24h) and build the verification link.
 * 4. Send the onboarding + verification email via Nodemailer SMTP.
 * 5. Return safe user fields (never expose the password hash) and email delivery status.
 */
export const registerUser = async ({ username, email, password }) => {
    // Step 1: Prevent duplicate registrations with the same email address
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
        throw new ApiError(409, "User with this email already exists");
    }

    // Step 2: Save the new user in MongoDB
    // Note: Do NOT hash `password` here — userSchema.pre('save') already hashes it with bcrypt.
    const newUser = await userModel.create({
        username,
        email,
        password,
    });

    // Step 3: Generate a signed email verification token and construct the verification URL
    if (!process.env.EMAIL_VERIFY_SECRET) {
        throw new ApiError(500, "EMAIL_VERIFY_SECRET is not configured");
    }

    const emailVerificationToken = jwt.sign(
        { userId: newUser._id, email: newUser.email },
        process.env.EMAIL_VERIFY_SECRET,
        { expiresIn: "24h" },
    );

    const baseUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3000}`;
    const verificationLink = `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(emailVerificationToken,)}`;

    // Step 4: Send the onboarding welcome email with verification link via SMTP (email.service.js)
    // Wrapped in try/catch so a temporary SMTP failure does not break an already-saved registration.
    let emailSent = true;
    try {
        await sendEmail(
            newUser.email,
            "Verify Your Email — Welcome to Perplexity",
            buildWelcomeEmailHtml(newUser.username, verificationLink),
        );
    } catch (emailError) {
        emailSent = false;
        console.error("Welcome email failed to send:", emailError.message);
    }

    // Step 5: Return sanitized user data without the password field
    const user = {
        _id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        verified: newUser.verified,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt,
    };

    return { user, emailSent };
};

/**
 * Verifies a user's email using the JWT token sent in the query string.
 *
 * Steps:
 * 1. Validate that the verification token is present.
 * 2. Ensure EMAIL_VERIFY_SECRET is configured.
 * 3. Verify and decode the JWT token (handles expired/invalid tokens with 400).
 * 4. Find the user in MongoDB using the decoded email.
 * 5. Handle the case where the user is already verified.
 * 6. Set `user.verified = true` and save (password is NOT re-hashed because it wasn't modified).
 * 7. Return sanitized user fields and `alreadyVerified` flag.
 */
export const verifyEmail = async ({ token }) => {
    // Step 1: Ensure token is provided as a non-empty string
    if (!token || typeof token !== "string") {
        throw new ApiError(400, "Verification token is required");
    }

    // Step 2: Ensure signing secret is available
    if (!process.env.EMAIL_VERIFY_SECRET) {
        throw new ApiError(500, "EMAIL_VERIFY_SECRET is not configured");
    }

    // Step 3: Verify and decode the JWT verification token
    let decoded;
    try {
        decoded = jwt.verify(token, process.env.EMAIL_VERIFY_SECRET);
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            throw new ApiError(400, "Verification link has expired. Please register again or request a new link.");
        }
        throw new ApiError(400, "Invalid verification token");
    }

    if (!decoded?.email) {
        throw new ApiError(400, "Invalid verification token payload");
    }

    // Step 4: Find the user in MongoDB by email
    const user = await userModel.findOne({ email: decoded.email });
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    // Step 5: Avoid unnecessary DB write if the email was already verified
    if (user.verified) {
        return {
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                verified: user.verified,
            },
            alreadyVerified: true,
        };
    }

    // Step 6: Mark user as verified and save to MongoDB
    // Note: userSchema.pre('save') checks `isModified('password')`, so the hashed password stays unchanged.
    user.verified = true;
    await user.save();

    // Step 7: Return safe user data (without password)
    return {
        user: {
            _id: user._id,
            username: user.username,
            email: user.email,
            verified: user.verified,
        },
        alreadyVerified: false,
    };
};

export const resendEmail = async ({ email }) => {
    // Step 1: Find the user in MongoDB by email
    const user = await userModel.findOne({ email });
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    // Step 2: Prevent resending if the email is already verified
    if (user.verified) {
        throw new ApiError(400, "Email is already verified");
    }

    // Step 3: Generate a new signed email verification token and construct the verification URL
    if (!process.env.EMAIL_VERIFY_SECRET) {
        throw new ApiError(500, "EMAIL_VERIFY_SECRET is not configured");
    }

    const emailVerificationToken = jwt.sign(
        { userId: user._id, email: user.email },
        process.env.EMAIL_VERIFY_SECRET,
        { expiresIn: "24h" },
    );

    const baseUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3000}`;
    const verificationLink = `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(emailVerificationToken,)}`;

    // Step 4: Send the verification email via SMTP (email.service.js)
    try {
        await sendEmail(
            user.email,
            "Verify Your Email Address — Perplexity",
            buildWelcomeEmailHtml(user.username, verificationLink),
        );
    } catch (emailError) {
        console.error("Resend verification email failed:", emailError.message);
        throw new ApiError(500, "Failed to send verification email. Please try again later.");
    }

    // Step 5: Return confirmation (without exposing password)
    return {
        email: user.email,
        emailSent: true,
    };

}

/**
 * Handles the business logic for logging in an existing user.
 *
 * Steps:
 * 1. Check whether a user with the provided email exists.
 * 2. Compare the plain password with the hashed password using user.comparePassword().
 * 3. Ensure the user's email has been verified (`user.verified === true`).
 * 4. Generate a signed JWT authentication token (expires in 7 days).
 * 5. Return sanitized user data (never expose the password hash) and the token.
 */
export const loginUser = async ({ email, password }) => {
    // Step 1: Check if the email is registered in MongoDB
    const user = await userModel.findOne({ email });
    if (!user) {
        // Generic message avoids revealing whether an email is registered
        throw new ApiError(401, "Invalid email or password");
    }

    // Step 2: Compare incoming password with the stored bcrypt hash
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid email or password");
    }

    // Step 3: Allow login only after email verification
    if (!user.verified) {
        throw new ApiError(403, "Please verify your email before logging in");
    }

    // Step 4: Ensure JWT_SECRET is configured and sign an auth token
    if (!process.env.JWT_SECRET) {
        throw new ApiError(500, "JWT_SECRET is not configured");
    }

    const token = jwt.sign(
        { userId: user._id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" },
    );

    // Step 5: Return sanitized user data without the password field
    const sanitizedUser = {
        _id: user._id,
        username: user.username,
        email: user.email,
        verified: user.verified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    };

    return { user: sanitizedUser, token };
};