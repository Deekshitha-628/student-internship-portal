const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const companyController = require("../controllers/companyController");

// POST internship (company only)
router.post("/post", auth, role("company"), companyController.postInternship);

// GET applicants for my internships (company only)
router.get("/applicants", auth, role("company"), companyController.getApplicants);

// PUT update application status (accept/reject)
router.put("/applicants/:id/status", auth, role("company"), companyController.updateStatus);

module.exports = router;