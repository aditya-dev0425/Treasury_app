import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Middleware that guards protected routes by verifying the JWT in the Authorization header
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // 1. Clients send JWTs as: "Authorization: Bearer <token>"
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized. No token provided." });
    }

    // 2. Strip off the "Bearer " prefix to get the raw token string
    const token = authHeader.split(" ")[1];

    // 3. Verify the token's signature using our secret key (throws if forged or expired)
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Fetch the user from MongoDB (excluding sensitive fields) to confirm they still exist
    const user = await User.findById(decoded.id).select("-passwordHash -otpHash -otpExpiresAt");

    if (!user || !user.isVerified) {
      return res.status(401).json({ message: "Not authorized. Account not found or unverified." });
    }

    // 5. Attach the verified user to req so the next controller (e.g., getMe) can read req.user
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized. Token is invalid or expired." });
  }
};