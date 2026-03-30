const db = require("../config/db");

// GET all internships
exports.getInternships = (req, res) => {
  db.query("SELECT * FROM internships", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
};

// APPLY internship
exports.applyInternship = (req, res) => {
  const { internship_id } = req.body;

  db.query(
    "INSERT INTO applications (student_id, internship_id, status) VALUES (?, ?, ?)",
    [req.user.id, internship_id, "applied"],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Applied successfully ✅" });
    }
  );
};

// GET student's applications
exports.getApplications = (req, res) => {
  db.query(
    `SELECT a.application_id, i.title, a.status 
     FROM applications a
     JOIN internships i ON a.internship_id = i.internship_id
     WHERE a.student_id = ?`,
    [req.user.id],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result);
    }
  );
};