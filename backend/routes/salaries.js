const express = require("express");
const router = express.Router();
const { db } = require("../db");
const { authenticateToken } = require("../middleware/auth");

router.use(authenticateToken);

router.get("/", (req, res) => {
    db.query(
        `SELECT s.*, e.Emp_name
         FROM salaries s
         JOIN employees e ON s.emp_id = e.emp_id
         ORDER BY s.salary_id DESC`,
        (err, data) => {
            if (err) return res.status(500).json({ status: "error", message: err.message });
            res.json({ status: "success", data });
        }
    );
});

router.get("/:id", (req, res) => {
    db.query(
        `SELECT s.*, e.Emp_name
         FROM salaries s
         JOIN employees e ON s.emp_id = e.emp_id
         WHERE s.salary_id = ?`,
        [req.params.id],
        (err, data) => {
            if (err) return res.status(500).json({ status: "error", message: err.message });
            if (data.length === 0) return res.status(404).json({ status: "error", message: "Salary record not found" });
            res.json({ status: "success", data: data[0] });
        }
    );
});

router.post("/", (req, res) => {
    const { emp_id, payDate, amount } = req.body;
    if (!emp_id || !payDate || !amount) {
        return res.status(400).json({ status: "error", message: "Employee, pay date, and amount are required" });
    }
    db.query("INSERT INTO salaries (emp_id, payDate, amount) VALUES (?, ?, ?)",
        [emp_id, payDate, amount],
        (err, result) => {
            if (err) return res.status(500).json({ status: "error", message: err.message });
            res.json({ status: "success", message: "Salary recorded successfully", salary_id: result.insertId });
        }
    );
});

router.put("/:id", (req, res) => {
    const { emp_id, payDate, amount } = req.body;
    db.query("UPDATE salaries SET emp_id = ?, payDate = ?, amount = ? WHERE salary_id = ?",
        [emp_id, payDate, amount, req.params.id],
        (err, result) => {
            if (err) return res.status(500).json({ status: "error", message: err.message });
            if (result.affectedRows === 0) return res.status(404).json({ status: "error", message: "Salary record not found" });
            res.json({ status: "success", message: "Salary updated successfully" });
        }
    );
});

router.delete("/:id", (req, res) => {
    db.query("DELETE FROM salaries WHERE salary_id = ?", [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ status: "error", message: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ status: "error", message: "Salary record not found" });
        res.json({ status: "success", message: "Salary deleted successfully" });
    });
});

module.exports = router;
