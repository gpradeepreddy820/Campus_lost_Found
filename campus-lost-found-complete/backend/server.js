
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");
const User = require("./models/User");
const bcrypt = require("bcryptjs");

const app = express();


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(express.static(path.join(__dirname, "..", "frontend")));


app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "CampusFind API is running."
  });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/items", require("./routes/itemRoutes"));
app.use("/api/claims", require("./routes/claimRoutes"));
app.use("/api/duplicates", require("./routes/duplicateRoutes"));


const { protect, adminOnly } = require("./middleware/authMiddleware");
const Item = require("./models/Item");
const Claim = require("./models/Claim");


app.get("/api/admin/stats", protect, adminOnly, async (req, res) => {
  try {
    const [
      users,
      items,
      lost,
      found,
      claims,
      pending,
      recovered
    ] = await Promise.all([
      User.countDocuments(),
      Item.countDocuments(),
      Item.countDocuments({ type: "Lost" }),
      Item.countDocuments({ type: "Found" }),
      Claim.countDocuments(),
      Claim.countDocuments({ status: "Pending" }),
      Item.countDocuments({ status: "Recovered" })
    ]);

    res.json({
      users,
      items,
      lost,
      found,
      claims,
      pendingClaims: pending,
      recovered
    });

  } catch (e) {
    res.status(500).json({
      message: "Could not load statistics."
    });
  }
});


const PORT = process.env.PORT || 5000;


connectDB()
  .then(async () => {

  
    if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {

      const email = process.env.ADMIN_EMAIL.toLowerCase();

      const existing = await User.findOne({ email });

      if (!existing) {
        const password = await bcrypt.hash(
          process.env.ADMIN_PASSWORD,
          12
        );

        await User.create({
          name: "CampusFind Administrator",
          studentId: "ADMIN-001",
          email,
          password,
          role: "admin"
        });

        console.log("Initial admin account created.");
      }
    }

    
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`CampusFind running on port ${PORT}`);
    });

  })
  .catch(err => {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  });
