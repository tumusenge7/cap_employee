const express = require("express");
const router = express.Router();
const { db } = require("../db");
const { authenticateToken } = require("../middleware/auth");

router.use(authenticateToken);

router.get("/", (req, res) => {
    db.query("SELECT * FROM employees ORDER BY emp_id DESC", (err, data) => {
        if (err) return res.status(500).json({ status: "error", message: err.message });
        res.json({ status: "success", data });
    });
});

router.get("/:id", (req, res) => {
    db.query("SELECT * FROM employees WHERE emp_id = ?", [req.params.id], (err, data) => {
        if (err) return res.status(500).json({ status: "error", message: err.message });
        if (data.length === 0) return res.status(404).json({ status: "error", message: "Employee not found" });
        res.json({ status: "success", data: data[0] });
    });
});

router.post("/", (req, res) => {
    const { Emp_name, responsibilities } = req.body;
    if (!Emp_name || !responsibilities) {
        return res.status(400).json({ status: "error", message: "Name and responsibilities are required" });
    }
    db.query("INSERT INTO employees (Emp_name, responsibilities) VALUES (?, ?)",
        [Emp_name, responsibilities],
        (err, result) => {
            if (err) return res.status(500).json({ status: "error", message: err.message });
            res.json({ status: "success", message: "Employee added successfully", emp_id: result.insertId });
        }
    );
});

router.put("/:id", (req, res) => {
    const { Emp_name, responsibilities } = req.body;
    db.query("UPDATE employees SET Emp_name = ?, responsibilities = ? WHERE emp_id = ?",
        [Emp_name, responsibilities, req.params.id],
        (err, result) => {
            if (err) return res.status(500).json({ status: "error", message: err.message });
            if (result.affectedRows === 0) return res.status(404).json({ status: "error", message: "Employee not found" });
            res.json({ status: "success", message: "Employee updated successfully" });
        }
    );
});

router.delete("/:id", (req, res) => {
    db.query("DELETE FROM employees WHERE emp_id = ?", [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ status: "error", message: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ status: "error", message: "Employee not found" });
        res.json({ status: "success", message: "Employee deleted successfully" });
    });
});

module.exports = router;
