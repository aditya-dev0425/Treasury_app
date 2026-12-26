import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";

// 1. Load environment variables from server/.env FIRST so process.env works everywhere
dotenv.config();

// 2. Connect to MongoDB Atlas using the function we wrote in config/db.js
connectDB();

// 3. Create the Express app instance
const app = express();

// 4. Middleware (runs on every incoming request before hitting your routes)
app.use(cors());          // Allows Dinesh's React app to talk to this server
app.use(express.json());  // Lets Express read JSON data sent in req.body (e.g., login forms)

// 5. Health check route — a simple test endpoint to confirm the server is alive
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "Treasury API is running" });
});

// 6. Auth routes — prefixes every route in authRoutes.js with /api/auth
app.use("/api/auth", authRoutes);

// 7. Start listening for requests
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});