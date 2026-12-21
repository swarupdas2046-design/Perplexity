import express from 'express'
import { registerValidator, loginValidator } from '../validators/auth.validator.js'
import validateRequest from '../middleware/validation.middleware.js'
import authMiddleware from '../middleware/auth.middleware.js'
import { registerController, verifyEmailController, loginController, getMeController } from '../controllers/auth.controller.js'


const authRouter = express.Router()

/**
 * Register a new user
 */
authRouter.post("/register", registerValidator, validateRequest, registerController)

authRouter.get("/verify-email", verifyEmailController)

/**
 * Login an existing user
 */
authRouter.post("/login", loginValidator, validateRequest, loginController)

/**
 * Get currently logged-in user (protected route)
 */
authRouter.get("/get-me", authMiddleware, getMeController)

export default authRouter