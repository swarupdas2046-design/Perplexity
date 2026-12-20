import express from 'express'
import { registerValidator } from '../validators/auth.validator.js'
import validateRequest from '../middleware/validation.middleware.js'
import { registerController } from '../controllers/auth.controller.js'


const authRouter = express.Router()


authRouter.post("/register", registerValidator, validateRequest, registerController)


export default authRouter