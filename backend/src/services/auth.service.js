import userModel from '../model/user.model.js';
import ApiError from '../utils/spiError.js';
import sendEmail from './email.service.js';

/**
 * Escapes HTML special characters to keep dynamic values safe inside email templates.
 */
const escapeHtml = (value = '') =>
    String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');

/**
 * Builds the onboarding welcome email in a clean, email-client-friendly HTML layout.
 */
const buildWelcomeEmailHtml = (username) => {
    const safeUsername = escapeHtml(username);

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Welcome to Perplexity</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f6f8; font-family:Arial, Helvetica, sans-serif; color:#1f2937;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f6f8; padding:32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px; background-color:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 16px rgba(15, 23, 42, 0.08);">
                    <!-- Header Banner -->
                    <tr>
                        <td style="background-color:#0f172a; padding:28px 32px; text-align:center;">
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
                            <p style="margin:0 0 20px; font-size:15px; line-height:1.6; color:#374151;">
                                Here’s what you can start exploring right away:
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

                            <p style="margin:0 0 8px; font-size:14px; line-height:1.6; color:#4b5563;">
                                If you didn’t create this account, please ignore this email or reach out to our team.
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
 * 3. Send an onboarding welcome email via Nodemailer SMTP.
 * 4. Return safe user fields (never expose the password hash) and email delivery status.
 */
export const registerUser = async ({ username, email, password }) => {
    // Step 1: Prevent duplicate registrations with the same email address
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
        throw new ApiError(409, 'User with this email already exists');
    }

    // Step 2: Save the new user in MongoDB
    // Note: Do NOT hash `password` here — userSchema.pre('save') already hashes it with bcrypt.
    const newUser = await userModel.create({
        username,
        email,
        password,
    });

    // Step 3: Send the onboarding welcome email via SMTP (email.service.js)
    // Wrapped in try/catch so a temporary SMTP failure does not break an already-saved registration.
    let emailSent = true;
    try {
        await sendEmail(
            newUser.email,
            'Welcome to Onboarding — Team Perplexity',
            buildWelcomeEmailHtml(newUser.username)
        );
    } catch (emailError) {
        emailSent = false;
        console.error('Welcome email failed to send:', emailError.message);
    }

    // Step 4: Return sanitized user data without the password field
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
