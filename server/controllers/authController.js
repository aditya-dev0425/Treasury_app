import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import sendOtpEmail from "../utils/sendEmail.js";

const akgecEmailRegex = /^[a-zA-Z]+[0-9]+@akgec\.ac\.in$/i;

// --- Small reusable helpers ---

// Signs a JWT containing only the user's MongoDB _id, valid for 7 days
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// Generates a cryptographically secure 6-digit OTP (100000 to 999999)
const generateOtp = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

// Strips sensitive fields (passwordHash, otpHash, otpExpiresAt) before sending user data to /client
const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  isVerified: user.isVerified,
  createdAt: user.createdAt,
});

// 1. POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Basic input checks
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!akgecEmailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please use a valid AKGEC email (e.g., name123456@akgec.ac.in).",
      });
    }

    // Check if an account already exists for this email
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser && existingUser.isVerified) {
      return res.status(409).json({
        message: "An account with this AKGEC email already exists. Please log in.",
      });
    }

    // Scramble both the password and the 6-digit OTP before saving to MongoDB
    const passwordHash = await bcrypt.hash(password, 10);
    const otp = generateOtp();
    const otpHash = await bcrypt.hash(otp, 10);
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

    // Anti-squatting: if someone previously started signing up with this email but never verified,
    // overwrite that unverified record so the real student isn't locked out
    if (existingUser && !existingUser.isVerified) {
      existingUser.name = name.trim();
      existingUser.passwordHash = passwordHash;
      existingUser.otpHash = otpHash;
      existingUser.otpExpiresAt = otpExpiresAt;
      await existingUser.save();
    } else {
      await User.create({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        isVerified: false,
        otpHash,
        otpExpiresAt,
      });
    }

    // Email the plain 6-digit OTP to the student's AKGEC inbox via Brevo
    await sendOtpEmail({ to: normalizedEmail, name: name.trim(), otp });

    // No JWT yet — the student must verify the OTP first
    return res.status(201).json({
      message: "OTP sent to your AKGEC email. Please verify to complete registration.",
      email: normalizedEmail,
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ message: "Registration failed. Please try again." });
  }
};

// 2. POST /api/auth/verify-otp
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({ message: "Account not found. Please register first." });
    }
    if (user.isVerified) {
      return res.status(400).json({ message: "Email is already verified. Please log in." });
    }

    // Reject if OTP is missing or past its 10-minute deadline
    if (!user.otpHash || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }

    // Compare the typed 6-digit code against the hashed OTP in MongoDB
    const isOtpValid = await bcrypt.compare(String(otp).trim(), user.otpHash);
    if (!isOtpValid) {
      return res.status(400).json({ message: "Invalid OTP. Please check the code and try again." });
    }

    // Mark verified and wipe OTP fields so the same code can never be reused
    user.isVerified = true;
    user.otpHash = null;
    user.otpExpiresAt = null;
    await user.save();

    const token = generateToken(user._id);
    return res.status(200).json({ token, user: formatUser(user) });
  } catch (error) {
    console.error("Verify OTP error:", error);
    return res.status(500).json({ message: "OTP verification failed. Please try again." });
  }
};

// 3. POST /api/auth/resend-otp
export const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({ message: "No account found with this email." });
    }
    if (user.isVerified) {
      return res.status(400).json({ message: "Email is already verified. Please log in." });
    }

    const otp = generateOtp();
    user.otpHash = await bcrypt.hash(otp, 10);
    user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendOtpEmail({ to: normalizedEmail, name: user.name, otp });

    return res.status(200).json({
      message: "A new OTP has been sent to your AKGEC email.",
    });
  } catch (error) {
    console.error("Resend OTP error:", error);
    return res.status(500).json({ message: "Could not resend OTP. Please try again." });
  }
};

// 4. POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    // Return the same vague error whether email or password is wrong so attackers can't probe accounts
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // Credentials are right, but inbox isn't verified yet — tell /client to show the OTP screen
    if (!user.isVerified) {
      return res.status(403).json({
        message: "Please verify your AKGEC email before logging in.",
        requiresVerification: true,
        email: user.email,
      });
    }

    const token = generateToken(user._id);
    return res.status(200).json({ token, user: formatUser(user) });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Login failed. Please try again." });
  }
};

// 5. GET /api/auth/me (Protected — authMiddleware attaches req.user before this runs)
export const getMe = async (req, res) => {
  return res.status(200).json({ user: formatUser(req.user) });
};