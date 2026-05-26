const bcrypt = require("bcrypt");
const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    multipleStatements: true
});

function initializeDatabase(callback) {
    db.connect((err) => {
        if (err) {
            console.error("Database connection failed:", err);
            callback(err);
            return;
        }
        console.log("Connected to MySQL server");
        db.query("CREATE DATABASE IF NOT EXISTS rugoma_global_technologies_ltd", (err) => {
            if (err) {
                console.error("Error creating database:", err);
                callback(err);
                return;
            }
            db.query("USE rugoma_global_technologies_ltd", (err) => {
                if (err) {
                    console.error("Error selecting database:", err);
                    callback(err);
                    return;
                }
                const sql = `
                    CREATE TABLE IF NOT EXISTS users (
                        userId INT PRIMARY KEY AUTO_INCREMENT,
                        username VARCHAR(50) UNIQUE NOT NULL,
                        password VARCHAR(255) NOT NULL
                    );
                    CREATE TABLE IF NOT EXISTS employees (
                        emp_id INT PRIMARY KEY AUTO_INCREMENT,
                        Emp_name VARCHAR(100) NOT NULL,
                        responsibilities VARCHAR(255) NOT NULL
                    );
                    CREATE TABLE IF NOT EXISTS salaries (
                        salary_id INT PRIMARY KEY AUTO_INCREMENT,
                        emp_id INT NOT NULL,
                        payDate DATE NOT NULL,
                        amount DECIMAL(10,2) NOT NULL,
                        FOREIGN KEY (emp_id) REFERENCES employees(emp_id) ON DELETE CASCADE
                    );
                `;
                db.query(sql, (err) => {
                    if (err) {
                        console.error("Error creating tables:", err);
                        callback(err);
                        return;
                    }
                    console.log("Database tables initialized");
                    seedAdminUser(callback);
                });
            });
        });
    });
}

function seedAdminUser(callback) {
    db.query("DELETE FROM users WHERE username = ?", ["admin"], (err) => {
        if (err) console.error("Error clearing admin:", err);
        const hash = bcrypt.hashSync("admin123", 10);
        db.query("INSERT INTO users (username, password) VALUES (?, ?)", ["admin", hash], (err) => {
            if (err) {
                console.log("Error seeding user:", err);
                callback(err);
                return;
            }
            console.log("Default admin user ready (admin/admin123)");
            callback(null);
        });
    });
}

module.exports = { db, initializeDatabase };
