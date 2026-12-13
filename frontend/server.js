const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("❌ MONGO_URI is missing in backend/.env. Configure your MongoDB Atlas URI.");
}

const corsOptions =
  process.env.CORS_ORIGIN && process.env.CORS_ORIGIN !== "*"
    ? { origin: process.env.CORS_ORIGIN.split(",").map((s) => s.trim()) }
    : {};

// ====== Middleware ======
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ====== Cloud Media Endpoint (MongoDB Atlas Media collection, cached for 7 days) ======
app.get("/uploads/:filename", async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).send("Database connecting");
    }
    const media = await Media.findOne({ filename: req.params.filename }).lean();
    if (!media || !media.data) {
      return res.status(404).send("Image not found");
    }
    const buf = Buffer.isBuffer(media.data)
      ? media.data
      : Buffer.from(media.data.buffer || media.data);
    res.set({
      "Content-Type": media.contentType || "image/jpeg",
      "Cache-Control": "public, max-age=604800",
    });
    return res.send(buf);
  } catch (err) {
    console.error("Media fetch error:", err.message);
    return res.status(500).send("Error loading image");
  }
});

// ====== MongoDB Connection (auto-retries if MongoDB starts after backend) ======
let isConnecting = false;
const connectWithRetry = () => {
  if (!MONGO_URI || isConnecting || mongoose.connection.readyState === 1) return;
  isConnecting = true;
  mongoose
    .connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 })
    .then(() => {
      console.log("✅ MongoDB connected to Fixzydnb");
    })
    .catch((err) => {
      console.error("❌ MongoDB connection error (retrying in 5s):", err.message);
      setTimeout(connectWithRetry, 5000);
    })
    .finally(() => {
      isConnecting = false;
    });
};
connectWithRetry();

mongoose.connection.on("disconnected", () => {
  console.warn("⚠️ MongoDB disconnected. Reconnecting...");
  setTimeout(connectWithRetry, 5000);
});

// ====== Models (used by dashboard stats & media) ======
const Customer = require("./models/Customer");
const Staff = require("./models/Staff");
const Service = require("./models/Service");
const Booking = require("./models/Booking");
const Media = require("./models/Media");

// ====== Health Check & Root Routes (always respond even if DB is connecting) ======
app.get("/api/health", (_req, res) => {
  res.json({
    ok: mongoose.connection.readyState === 1,
    dbState: mongoose.connection.readyState,
  });
});

app.get("/", (_req, res) => {
  res.send("✅ Fixzydnb API running successfully...");
});

// ====== Fail fast with 503 if MongoDB is offline ======
app.use("/api", (req, res, next) => {
  if (req.path === "/health" || req.path === "/admin/login") return next();
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: "MongoDB Atlas is offline or connecting. Please try again in a moment.",
    });
  }
  next();
});

// ====== Routes ======
app.use("/api/service", require("./routes/services"));
app.use("/api/staff", require("./routes/staff")); // staff + staff job routes
app.use("/api/booking", require("./routes/booking")); // booking routes (create/add, assign, delete)
app.use("/api/customers", require("./routes/customer"));
app.use("/api/admin", require("./routes/admin"));

// ====== Dashboard Stats Route ======
app.get("/api/dashboard-stats", async (_req, res) => {
  try {
    const [totalCustomers, totalStaff, totalServices, totalBookings] = await Promise.all([
      Customer.countDocuments(),
      Staff.countDocuments(),
      Service.countDocuments(),
      Booking.countDocuments(),
    ]);

    res.json({ totalCustomers, totalStaff, totalServices, totalBookings });
  } catch (err) {
    console.error("Dashboard stats error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ====== 404 & Global JSON Error Handlers ======
app.use("/api", (_req, res) => {
  res.status(404).json({ message: "API route not found" });
});

app.use((err, _req, res, _next) => {
  console.error("Unhandled server error:", err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
});

// ====== Start Server ======
app.listen(PORT, (err) => {
  if (err) {
    console.error(`❌ Failed to start server on port ${PORT}:`, err.message);
    process.exit(1);
  }
  console.log(`🚀 Server running on port ${PORT}`);
});
