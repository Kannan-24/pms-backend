const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
require("dotenv").config();

// POST /login
router.post("/", (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
console.log("JWT_SECRET:", process.env.JWT_SECRET);

    // Simple example: hardcoded admin
    if (email === "admin@example.com" && password === "admin123") {
      const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: "1d" });
      return res.json({ token, email });
    } else {
      return res.status(400).json({ message: "Invalid credentials" });
    }
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
