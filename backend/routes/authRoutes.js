const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

// ======================
// REGISTER
// ======================
router.post("/register", async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: "All fields are required ❌" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, role],
      (err, result) => {
        if (err) {
          if (err.code === "ER_DUP_ENTRY") {
            return res.status(400).json({ message: "Email already exists ❌" });
          }
          return res.status(500).json(err);
        }

        const userId = result.insertId;

        // Auto-create role-specific table row
        if (role === "student") {
          db.query("INSERT INTO students (student_id) VALUES (?)", [userId]);
        } else if (role === "company") {
          db.query("INSERT INTO companies (company_id) VALUES (?)", [userId]);
        }

        res.json({ message: "User Registered ✅" });
      }
    );
  } catch (err) {
    res.status(500).json(err);
  }
});

// ======================
// LOGIN
// ======================
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: "Email & password required ❌" });

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, result) => {
    if (err) return res.status(500).json(err);
    if (result.length === 0) return res.status(400).json({ message: "User not found ❌" });

    const user = result[0];
    const valid = await bcrypt.compare(password, user.password);

    if (!valid) return res.status(400).json({ message: "Invalid password ❌" });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      "secretkey",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful ✅",
      token,
      role: user.role
    });
  });
});

module.exports = router;