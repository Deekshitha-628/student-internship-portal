const express = require("express");
const cors = require("cors");
const app = express();

// DB connection
const db = require("./config/db");

// Middleware
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));
app.use(express.json());

// Routes
app.use("/auth", require("./routes/authRoutes"));
app.use("/students", require("./routes/studentRoutes"));
app.use("/companies", require("./routes/companyRoutes"));
app.use("/admin", require("./routes/adminRoutes"));

// Test route
app.get("/", (req, res) => {
  res.send("Backend + DB working 🚀");
});

// Server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});