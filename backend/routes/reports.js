const express = require("express");
const router = express.Router();
const { db } = require("../db");
const { authenticateToken } = require("../middleware/auth");

router.use(authenticateToken);

router.get("/employees", (req, res) => {
    const sql = `
        SELECT
            e.emp_id,
            e.Emp_name,
            e.responsibilities,
            COALESCE(SUM(s.amount), 0) AS total_salary,
            COUNT(s.salary_id) AS payment_count,
            COALESCE(ROUND(AVG(s.amount), 2), 0) AS avg_salary,
            MAX(s.payDate) AS last_payment_date
        FROM employees e
        LEFT JOIN salaries s ON e.emp_id = s.emp_id
        GROUP BY e.emp_id, e.Emp_name, e.responsibilities
        ORDER BY e.Emp_name
    `;
    db.query(sql, (err, data) => {
        if (err) return res.status(500).json({ status: "error", message: err.message });
        res.json({ status: "success", data });
    });
});

module.exports = router;
