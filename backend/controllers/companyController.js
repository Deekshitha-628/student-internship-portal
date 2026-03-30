const db = require("../config/db");

// POST internship
exports.postInternship = (req, res) => {
  const { title, description, requirements } = req.body;

  if (!title || !description || !requirements)
    return res.status(400).json({ message: "All fields are required ❌" });

  db.query(
    "INSERT INTO internships (title, description, requirements, company_id) VALUES (?, ?, ?, ?)",
    [title, description, requirements, req.user.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Internship posted ✅" });
    }
  );
};

// GET applicants
exports.getApplicants = (req, res) => {
  const companyId = req.user.id;

  const query = `
    SELECT a.application_id, u.name, u.email, i.title, a.status
    FROM applications a
    JOIN students s ON a.student_id = s.student_id
    JOIN users u ON s.student_id = u.id
    JOIN internships i ON a.internship_id = i.internship_id
    WHERE i.company_id = ?
  `;

  db.query(query, [companyId], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
};

// PUT update application status (accept / reject)
exports.updateStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!["accepted", "rejected"].includes(status))
    return res.status(400).json({ message: "Invalid status ❌" });

  db.query(
    "UPDATE applications SET status = ? WHERE application_id = ?",
    [status, id],
    (err, result) => {
      if (err) return res.status(500).json(err);
      if (result.affectedRows === 0)
        return res.status(404).json({ message: "Application not found ❌" });
      res.json({ message: `Application ${status} ✅` });
    }
  );
};