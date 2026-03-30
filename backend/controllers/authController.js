const db = require("../config/db");

// GET all users
exports.getUsers = (req, res) => {
  db.query("SELECT id, name, email, role FROM users", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
};

// DELETE user
exports.deleteUser = (req, res) => {
  const userId = req.params.id;

  db.query("DELETE FROM users WHERE id = ?", [userId], (err) => {
    if (err) {
      if (err.code === "ER_ROW_IS_REFERENCED_2") {
        return res.status(400).json({ message: "Cannot delete user due to foreign key ❌" });
      }
      return res.status(500).json(err);
    }
    res.json({ message: "User deleted ✅" });
  });
};

// GET all internships
exports.getInternships = (req, res) => {
  db.query("SELECT * FROM internships", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
};