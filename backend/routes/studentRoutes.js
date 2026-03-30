const express = require("express");
const router = express.Router();
const db = require("../config/db");
const auth = require("../middleware/authMiddleware");

// GET all internships
router.get("/internships", auth, (req, res) => {
  db.query("SELECT * FROM internships", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

// APPLY for internship
router.post("/apply", auth, (req, res) => {
  const { internship_id } = req.body;
  if (!internship_id)
    return res.status(400).json({ message: "Internship ID is required ❌" });

  db.query(
    "INSERT INTO applications (student_id, internship_id, status) VALUES (?, ?, ?)",
    [req.user.id, internship_id, "applied"],
    (err) => {
      if (err) {
        if (err.code === "ER_NO_REFERENCED_ROW_2")
          return res.status(400).json({ message: "Invalid internship or student ❌" });
        return res.status(500).json(err);
      }
      res.json({ message: "Applied successfully ✅" });
    }
  );
});

// GET my applications
router.get("/applications", auth, (req, res) => {
  db.query(
    `SELECT a.application_id, i.title, i.internship_id, a.status
     FROM applications a
     JOIN internships i ON a.internship_id = i.internship_id
     WHERE a.student_id = ?`,
    [req.user.id],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result);
    }
  );
});

// GET student profile (joins users + students tables)
router.get("/profile", auth, (req, res) => {
  db.query(
    `SELECT u.id, u.name, u.email, u.role, s.profile, s.resume
     FROM users u
     LEFT JOIN students s ON u.id = s.student_id
     WHERE u.id = ?`,
    [req.user.id],
    (err, result) => {
      if (err) return res.status(500).json(err);
      if (result.length === 0)
        return res.status(404).json({ message: "Profile not found ❌" });
      res.json(result[0]);
    }
  );
});

// PUT update student profile (updates users.name + students.profile + students.resume)
router.put("/profile", auth, (req, res) => {
  const { name, profile, resume } = req.body;

  if (!name)
    return res.status(400).json({ message: "Name is required ❌" });

  // Update name in users table
  db.query(
    "UPDATE users SET name = ? WHERE id = ?",
    [name, req.user.id],
    (err) => {
      if (err) return res.status(500).json(err);

      // Update profile + resume in students table
      db.query(
        "UPDATE students SET profile = ?, resume = ? WHERE student_id = ?",
        [profile || null, resume || null, req.user.id],
        (err2) => {
          if (err2) return res.status(500).json(err2);
          res.json({ message: "Profile updated ✅" });
        }
      );
    }
  );
});

module.exports = router;