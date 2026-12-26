import express from "express";
import {
  register,
  verifyOtp,
  resendOtp,
  login,
  getMe,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public auth routes (no JWT required)
router.post("/register", register);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resendOtp);
router.post("/login", login);

// Protected route: Express runs `protect` first; `getMe` only runs if `protect` calls next()
router.get("/me", protect, getMe);

export default router;