const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const adminController = require("../controllers/adminController");

// 🔹 GET all users (admin only)
router.get("/users", auth, role("admin"), adminController.getUsers);

// 🔹 DELETE user (admin only)
router.delete("/users/:id", auth, role("admin"), adminController.deleteUser);

// 🔹 GET all internships (admin only)
router.get("/internships", auth, role("admin"), adminController.getInternships);

module.exports = router;