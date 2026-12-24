require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const clothingRoutes = require("./routes/clothingRoutes");

const app = express();
const allowedOrigins = (
  process.env.CLIENT_URL || "http://127.0.0.1:63595"
).split(",");
app.use(cors({ origin: allowedOrigins, credentials: false }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) =>
  res.json({ success: true, message: "WearCount API is running." }),
);
app.get("/api/health", (req, res) =>
  res.json({ success: true, message: "WearCount API is running." }),
);
app.use("/api/clothes", clothingRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  const status =
    err.name === "ValidationError" || err.name === "CastError" ? 400 : 500;
  res
    .status(err.status || status)
    .json({ success: false, message: err.message || "Server error." });
});

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() =>
    app.listen(PORT, () =>
      console.log(`WearCount API running on port ${PORT}`),
    ),
  )
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });
