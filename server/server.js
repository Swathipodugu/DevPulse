
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import connectDB from "./config/db.js";

// Route imports
import authRoutes from "./routes/authRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import incidentRoutes from "./routes/incidentRoutes.js";
import userRoutes from "./routes/userRoutes.js";

// Error middleware
import {
  notFound,
  errorHandler
} from "./middleware/errorHandler.js";

// Load environment variables
dotenv.config();

const app = express();

// ==============================
// MIDDLEWARE
// ==============================

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

// ==============================
// HEALTH CHECK API
// ==============================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      message: "DevPulse API is running"
    }
  });
});
// USER ROUTES
app.use("/api/users", userRoutes);

// ==============================
// API ROUTES
// ==============================

app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/incidents", incidentRoutes);

// ==============================
// ERROR HANDLING
// ==============================

app.use(notFound);
app.use(errorHandler);

// ==============================
// START SERVER
// ==============================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log("----------------------------------");
      console.log("DevPulse Backend Started");
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`Health: http://localhost:${PORT}/api/health`);
      console.log("----------------------------------");
    });

  } catch (error) {
    console.error("Startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
