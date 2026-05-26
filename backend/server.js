const express = require("express");
const app = express();
const cors = require("cors");
const bcrypt = require("bcrypt");
const { db, initializeDatabase } = require("./db");
const { generateToken } = require("./middleware/auth");

app.use(express.json());
app.use(cors());

app.post("/login", (req, res) => {
    console.log("Login request received:", req.body);
    const { username, password } = req.body || {};

    if (!username || !password) {
        console.log("Missing credentials");
        return res.status(400).json({ status: "error", message: "Username and password are required" });
    }

    const sql = "SELECT * FROM users WHERE username = ?";
    db.query(sql, [username], async (err, data) => {
        if (err) {
            console.log("Database error:", err);
            return res.status(500).json({ status: "error", message: err.message });
        }
        console.log("Query result rows:", data ? data.length : 0);
        if (data.length === 0) {
            return res.status(401).json({ status: "error", message: "Invalid username or password" });
        }

        const user = data[0];
        console.log("Found user:", user.username);
        const match = await bcrypt.compare(password, user.password);
        console.log("Password match:", match);

        if (match) {
            const token = generateToken(user);
            return res.json({
                status: "success",
                message: "Login successful",
                token,
                user: { userId: user.userId, username: user.username }
            });
        } else {
            return res.status(401).json({ status: "error", message: "Invalid username or password" });
        }
    });
});

app.use("/api/employees", require("./routes/employees"));
app.use("/api/salaries", require("./routes/salaries"));
app.use("/api/reports", require("./routes/reports"));

initializeDatabase((err) => {
    if (err) {
        console.error("Failed to initialize database, exiting.");
        process.exit(1);
    }
    app.listen(8000, () => {
        console.log("Server running on port 8000");
    });
});
