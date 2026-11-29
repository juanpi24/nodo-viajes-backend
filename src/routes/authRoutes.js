import { Router } from 'express';
import { register, login, me, updateProfile } from '../controllers/authController.js';
import { validate } from '../validations/validate.js';
import { registerSchema, loginSchema, updateProfileSchema } from '../schemas/authSchema.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/me', protect, me);
router.put('/profile', protect, validate(updateProfileSchema), updateProfile);

export default router;
