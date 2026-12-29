import express from 'express'
import { registerValidator, loginValidator, resendEmailValidator } from '../validators/auth.validator.js'
import validateRequest from '../middleware/validation.middleware.js'
import authMiddleware from '../middleware/auth.middleware.js'
import { registerController, verifyEmailController, loginController, getMeController, resendEmailController } from '../controllers/auth.controller.js'


const authRouter = express.Router()

/**
 * Register a new user
 */
authRouter.post("/register", registerValidator, validateRequest, registerController)

authRouter.get("/verify-email", verifyEmailController)

authRouter.post("/resend-email", resendEmailValidator, validateRequest, resendEmailController)


/**
 * Login an existing user
 */
authRouter.post("/login", loginValidator, validateRequest, loginController)

/**
 * Get currently logged-in user (protected route)
 */
authRouter.get("/get-me", authMiddleware, getMeController)

export default authRouter