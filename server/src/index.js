import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import estimateRoutes from "./routes/estimateRoutes.js";
import configRoutes from "./routes/configRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();

console.log("JWT_SECRET loaded:", Boolean(process.env.JWT_SECRET));
console.log("JWT_EXPIRES_IN:", process.env.JWT_EXPIRES_IN);


const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Roof Estimator API is running",
  });
});

app.use("/api/estimate", estimateRoutes);
app.use("/api/config", configRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Server startup error: ${error.message}`);
    process.exit(1);
  }
};

startServer();